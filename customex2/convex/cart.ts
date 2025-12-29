import { mutation, query, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { assertAuthenticated } from "./auth";

// Reusable schema validators matching schema.ts
const selectedFieldValidator = v.object({
  fieldId: v.id("productFields"),
  fieldName: v.string(),
  selectedValue: v.union(v.string(), v.array(v.string()), v.number()),
  priceModifier: v.number(),
});

const imagePositionValidator = v.object({
  fileId: v.string(),
  position: v.object({ x: v.number(), y: v.number() }),
  scale: v.number(),
  rotation: v.number(),
  zIndex: v.number(),
});

const customizationValidator = v.object({
  type: v.union(v.literal("box"), v.literal("tote_bag")),
  toteSide: v.optional(v.union(v.literal("front"), v.literal("front_back"))),
  images: v.array(imagePositionValidator),
});

// Get all cart items for the current user
export const getItems = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return [];
    }

    const userId = identity.subject;
    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    // Enrich cart items with product data and calculate totals
    const enrichedItems = await Promise.all(
      cartItems.map(async (item) => {
        const product = await ctx.db.get(item.productId);

        // If product doesn't exist or is inactive, skip it
        if (!product) {
          return null;
        }

        // Calculate item total: (basePrice + modifiers) * quantity
        const modifiersTotal = item.selectedFields.reduce(
          (sum, field) => sum + field.priceModifier,
          0
        );
        const itemTotal = (product.basePrice + modifiersTotal) * item.quantity;

        return {
          _id: item._id,
          product,
          quantity: item.quantity,
          selectedFields: item.selectedFields,
          customization: item.customization,
          itemTotal,
          createdAt: item.createdAt,
        };
      })
    );

    // Filter out null items (deleted/inactive products)
    return enrichedItems.filter((item) => item !== null);
  },
});

// Get cart item count for badge display
export const getItemCount = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return 0;
    }

    const userId = identity.subject;
    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    // Sum up quantities
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  },
});

// Add item to cart
export const addItem = mutation({
  args: {
    productId: v.id("products"),
    quantity: v.number(),
    selectedFields: v.array(selectedFieldValidator),
    customization: v.optional(customizationValidator),
  },
  handler: async (ctx, args) => {
    const userId = await assertAuthenticated(ctx);

    // Validate quantity
    if (args.quantity < 1 || args.quantity > 100) {
      throw new Error("Quantity must be between 1 and 100");
    }

    // Validate product exists and is active
    const product = await ctx.db.get(args.productId);
    if (!product) {
      throw new Error("Product not found");
    }
    if (!product.isActive) {
      throw new Error("Product is no longer available");
    }

    // Validate required fields
    const productFields = await ctx.db
      .query("productFields")
      .withIndex("by_product", (q) => q.eq("productId", args.productId))
      .collect();

    const requiredFieldIds = new Set(
      productFields.filter((f) => f.isRequired).map((f) => f._id.toString())
    );
    const providedFieldIds = new Set(
      args.selectedFields.map((f) => f.fieldId.toString())
    );

    for (const requiredId of requiredFieldIds) {
      if (!providedFieldIds.has(requiredId)) {
        const field = productFields.find((f) => f._id.toString() === requiredId);
        throw new Error(`Required field "${field?.name}" is missing`);
      }
    }

    // Create cart item
    const cartItemId = await ctx.db.insert("cartItems", {
      userId,
      productId: args.productId,
      quantity: args.quantity,
      selectedFields: args.selectedFields,
      customization: args.customization,
      createdAt: Date.now(),
    });

    return { cartItemId };
  },
});

// Update cart item quantity
export const updateQuantity = mutation({
  args: {
    cartItemId: v.id("cartItems"),
    quantity: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await assertAuthenticated(ctx);

    // Validate quantity
    if (args.quantity < 1 || args.quantity > 100) {
      throw new Error("Quantity must be between 1 and 100");
    }

    // Get cart item and verify ownership
    const cartItem = await ctx.db.get(args.cartItemId);
    if (!cartItem) {
      throw new Error("Cart item not found");
    }
    if (cartItem.userId !== userId) {
      throw new Error("Unauthorized: You don't own this cart item");
    }

    // Update quantity
    await ctx.db.patch(args.cartItemId, {
      quantity: args.quantity,
    });

    return { success: true };
  },
});

// Remove item from cart
export const removeItem = mutation({
  args: {
    cartItemId: v.id("cartItems"),
  },
  handler: async (ctx, args) => {
    const userId = await assertAuthenticated(ctx);

    // Get cart item and verify ownership
    const cartItem = await ctx.db.get(args.cartItemId);
    if (!cartItem) {
      throw new Error("Cart item not found");
    }
    if (cartItem.userId !== userId) {
      throw new Error("Unauthorized: You don't own this cart item");
    }

    // Delete the cart item
    await ctx.db.delete(args.cartItemId);

    return { success: true };
  },
});

// Clear all items from cart
export const clear = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await assertAuthenticated(ctx);

    // Get all cart items for this user
    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    // Delete each cart item
    for (const item of cartItems) {
      await ctx.db.delete(item._id);
    }

    return { itemsRemoved: cartItems.length };
  },
});

// Internal query to get cart items for a specific user (used by Stripe action)
export const getItemsInternal = internalQuery({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Enrich cart items with product data and calculate totals
    const enrichedItems = await Promise.all(
      cartItems.map(async (item) => {
        const product = await ctx.db.get(item.productId);

        if (!product) {
          return null;
        }

        const modifiersTotal = item.selectedFields.reduce(
          (sum, field) => sum + field.priceModifier,
          0
        );
        const itemTotal = (product.basePrice + modifiersTotal) * item.quantity;

        return {
          _id: item._id,
          product,
          quantity: item.quantity,
          selectedFields: item.selectedFields,
          customization: item.customization,
          itemTotal,
          createdAt: item.createdAt,
        };
      })
    );

    return enrichedItems.filter((item) => item !== null);
  },
});

// Internal mutation to clear cart for a specific user (used after order creation)
export const clearForUser = internalQuery({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    return cartItems.map((item) => item._id);
  },
});
