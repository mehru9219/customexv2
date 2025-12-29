import { mutation, query, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { assertAuthenticated, assertAdmin } from "./auth";
import { internal } from "./_generated/api";

// Generate order number (e.g., BT-2024-001234)
function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 1000000)
    .toString()
    .padStart(6, "0");
  return `BT-${year}-${random}`;
}

// Order item validator
const orderItemValidator = v.object({
  productId: v.id("products"),
  productName: v.string(),
  productType: v.union(v.literal("box"), v.literal("tote_bag")),
  quantity: v.number(),
  unitPrice: v.number(),
  selectedFields: v.array(
    v.object({
      fieldName: v.string(),
      selectedValue: v.union(v.string(), v.array(v.string()), v.number()),
      priceModifier: v.number(),
    })
  ),
  customization: v.optional(
    v.object({
      toteSide: v.optional(v.string()),
      images: v.array(
        v.object({
          fileId: v.string(),
          position: v.object({ x: v.number(), y: v.number() }),
          scale: v.number(),
          rotation: v.number(),
        })
      ),
    })
  ),
  itemTotal: v.number(),
});

// Shipping address validator
const shippingAddressValidator = v.object({
  fullName: v.string(),
  addressLine1: v.string(),
  addressLine2: v.optional(v.string()),
  city: v.string(),
  state: v.string(),
  zipCode: v.string(),
  country: v.literal("US"),
  phone: v.string(),
});

// Status entry validator
const statusEntryValidator = v.object({
  status: v.string(),
  timestamp: v.number(),
  adminId: v.optional(v.string()),
  note: v.optional(v.string()),
});

// Get user's orders with pagination
export const getMyOrders = query({
  args: {
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await assertAuthenticated(ctx);
    const limit = Math.min(args.limit ?? 10, 20);

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(limit + 1);

    const hasMore = orders.length > limit;
    const items = hasMore ? orders.slice(0, -1) : orders;
    const nextCursor = hasMore ? items[items.length - 1]._id : undefined;

    return {
      orders: items,
      nextCursor,
    };
  },
});

// Get order by ID
export const getById = query({
  args: {
    orderId: v.id("orders"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    const order = await ctx.db.get(args.orderId);
    if (!order) {
      return null;
    }

    // Check if user owns the order or is admin
    if (order.userId !== identity.subject) {
      const admin = await ctx.db
        .query("admins")
        .withIndex("by_user", (q) => q.eq("userId", identity.subject))
        .first();
      if (!admin) {
        return null;
      }
    }

    return order;
  },
});

// Create order from Stripe webhook (internal mutation)
export const createFromStripe = internalMutation({
  args: {
    stripeSessionId: v.string(),
    stripePaymentIntentId: v.string(),
    userId: v.string(),
    shippingAddress: shippingAddressValidator,
    items: v.array(orderItemValidator),
    subtotal: v.number(),
    taxAmount: v.number(),
    discountAmount: v.number(),
    discountCode: v.optional(v.string()),
    total: v.number(),
  },
  handler: async (ctx, args) => {
    const orderNumber = generateOrderNumber();
    const now = Date.now();

    const orderId = await ctx.db.insert("orders", {
      userId: args.userId,
      orderNumber,
      stripeCheckoutSessionId: args.stripeSessionId,
      stripePaymentIntentId: args.stripePaymentIntentId,
      items: args.items,
      subtotal: args.subtotal,
      taxAmount: args.taxAmount,
      discountAmount: args.discountAmount,
      discountCode: args.discountCode,
      total: args.total,
      shippingAddress: args.shippingAddress,
      status: "pending",
      statusHistory: [
        {
          status: "pending",
          timestamp: now,
          note: "Order placed",
        },
      ],
      createdAt: now,
      updatedAt: now,
    });

    // Schedule order confirmation email
    await ctx.scheduler.runAfter(0, internal.emails.sendOrderConfirmation, {
      orderId,
    });

    return { orderId, orderNumber };
  },
});

// Update order with refund info (internal mutation)
export const updateRefund = internalMutation({
  args: {
    paymentIntentId: v.string(),
    refundId: v.string(),
    refundAmount: v.number(),
    refundReason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Find order by payment intent ID
    const orders = await ctx.db
      .query("orders")
      .filter((q) =>
        q.eq(q.field("stripePaymentIntentId"), args.paymentIntentId)
      )
      .collect();

    const order = orders[0];
    if (!order) {
      console.log(`Order not found for payment intent: ${args.paymentIntentId}`);
      return;
    }

    await ctx.db.patch(order._id, {
      refundId: args.refundId,
      refundAmount: args.refundAmount,
      refundReason: args.refundReason,
      updatedAt: Date.now(),
    });
  },
});

// Check if event has been processed (for idempotency)
export const isEventProcessed = query({
  args: {
    eventId: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("processedEvents")
      .filter((q) => q.eq(q.field("eventId"), args.eventId))
      .first();

    return existing !== null;
  },
});

// Mark event as processed
export const markEventProcessed = internalMutation({
  args: {
    eventId: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("processedEvents", {
      eventId: args.eventId,
      processedAt: Date.now(),
    });
  },
});

// Clear cart for user (internal mutation)
export const clearUserCart = internalMutation({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    for (const item of cartItems) {
      await ctx.db.delete(item._id);
    }

    return { itemsRemoved: cartItems.length };
  },
});

// Get order by session ID (for success page)
export const getBySessionId = query({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    const orders = await ctx.db
      .query("orders")
      .filter((q) =>
        q.eq(q.field("stripeCheckoutSessionId"), args.sessionId)
      )
      .collect();

    const order = orders[0];
    if (!order) {
      return null;
    }

    // Verify ownership
    if (order.userId !== identity.subject) {
      return null;
    }

    return order;
  },
});

// ============ ADMIN QUERIES ============

// Get admin dashboard stats
export const getAdminStats = query({
  args: {},
  handler: async (ctx) => {
    await assertAdmin(ctx);

    const allOrders = await ctx.db.query("orders").collect();

    // Calculate today's start timestamp
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStart = today.getTime();

    // This week's start (Sunday)
    const thisWeek = new Date();
    thisWeek.setDate(thisWeek.getDate() - thisWeek.getDay());
    thisWeek.setHours(0, 0, 0, 0);
    const weekStart = thisWeek.getTime();

    // This month's start
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    const monthStart = thisMonth.getTime();

    // Calculate stats
    const pendingOrders = allOrders.filter((o) => o.status === "pending");
    const todayOrders = allOrders.filter((o) => o.createdAt >= todayStart);
    const weekOrders = allOrders.filter((o) => o.createdAt >= weekStart);
    const monthOrders = allOrders.filter((o) => o.createdAt >= monthStart);

    const weekRevenue = weekOrders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.total, 0);

    const monthRevenue = monthOrders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.total, 0);

    return {
      pendingCount: pendingOrders.length,
      todayCount: todayOrders.length,
      weekRevenue,
      monthRevenue,
      totalOrders: allOrders.length,
    };
  },
});

// Get all orders for admin with pagination and filtering
export const getAdminOrders = query({
  args: {
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("accepted"),
        v.literal("sent_to_manufacturer"),
        v.literal("delivered"),
        v.literal("cancelled")
      )
    ),
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);

    const limit = Math.min(args.limit ?? 20, 50);

    const orders = args.status
      ? await ctx.db
          .query("orders")
          .withIndex("by_status", (q) => q.eq("status", args.status!))
          .order("desc")
          .take(limit + 1)
      : await ctx.db.query("orders").order("desc").take(limit + 1);

    const hasMore = orders.length > limit;
    const items = hasMore ? orders.slice(0, -1) : orders;
    const nextCursor = hasMore ? items[items.length - 1]._id : undefined;

    return {
      orders: items,
      nextCursor,
    };
  },
});

// Get order by ID for admin
export const getAdminOrderById = query({
  args: {
    orderId: v.id("orders"),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);

    const order = await ctx.db.get(args.orderId);
    return order;
  },
});

// ============ ADMIN MUTATIONS ============

// Update order status (admin only)
export const updateStatus = mutation({
  args: {
    orderId: v.id("orders"),
    status: v.union(
      v.literal("pending"),
      v.literal("accepted"),
      v.literal("sent_to_manufacturer"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const adminId = await assertAdmin(ctx);

    const order = await ctx.db.get(args.orderId);
    if (!order) {
      throw new Error("Order not found");
    }

    // Validate state transitions
    const validTransitions: Record<string, string[]> = {
      pending: ["accepted", "cancelled"],
      accepted: ["sent_to_manufacturer", "cancelled"],
      sent_to_manufacturer: ["delivered", "cancelled"],
      delivered: [],
      cancelled: [],
    };

    if (!validTransitions[order.status]?.includes(args.status)) {
      throw new Error(
        `Invalid status transition from ${order.status} to ${args.status}`
      );
    }

    // Add to status history
    const newStatusEntry = {
      status: args.status,
      timestamp: Date.now(),
      adminId,
      note: args.note,
    };

    await ctx.db.patch(args.orderId, {
      status: args.status,
      statusHistory: [...order.statusHistory, newStatusEntry],
      updatedAt: Date.now(),
    });

    // Schedule email notifications based on new status
    switch (args.status) {
      case "accepted":
        await ctx.scheduler.runAfter(0, internal.emails.sendOrderAccepted, {
          orderId: args.orderId,
        });
        break;
      case "sent_to_manufacturer":
        await ctx.scheduler.runAfter(
          0,
          internal.emails.sendOrderSentToManufacturer,
          { orderId: args.orderId }
        );
        await ctx.scheduler.runAfter(
          0,
          internal.emails.sendManufacturerNotification,
          { orderId: args.orderId }
        );
        break;
      case "delivered":
        await ctx.scheduler.runAfter(0, internal.emails.sendOrderDelivered, {
          orderId: args.orderId,
        });
        break;
      case "cancelled":
        await ctx.scheduler.runAfter(0, internal.emails.sendOrderCancelled, {
          orderId: args.orderId,
        });
        break;
    }

    return { success: true };
  },
});
