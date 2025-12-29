import { action, internalAction } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { Resend } from "resend";

// Initialize Resend client - only when needed
function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY environment variable is not set");
  }
  return new Resend(apiKey);
}

// Get from email address from env or use default
function getFromEmail(): string {
  return process.env.FROM_EMAIL ?? "BoxTote <orders@boxtote.com>";
}

// Get manufacturer email from settings or env
function getManufacturerEmail(): string {
  return process.env.MANUFACTURER_EMAIL ?? "";
}

// Format price from cents to dollars
function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

// Send order confirmation email when order is placed
export const sendOrderConfirmation = internalAction({
  args: {
    orderId: v.id("orders"),
  },
  handler: async (ctx, args): Promise<{ success: boolean; error?: string }> => {
    const order = await ctx.runQuery(internal.emails.getOrderForEmail, {
      orderId: args.orderId,
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    try {
      const resend = getResend();

      // Build plain text email (we'd use React Email templates in production)
      const itemsList = order.items
        .map(
          (item) =>
            `- ${item.productName} (${item.productType === "box" ? "Box" : "Tote Bag"}) x${item.quantity}: ${formatPrice(item.itemTotal)}`
        )
        .join("\n");

      await resend.emails.send({
        from: getFromEmail(),
        to: order.customerEmail,
        subject: `Order Confirmed - ${order.orderNumber}`,
        text: `
Hi ${order.shippingAddress.fullName},

Thank you for your order! We've received your payment and are preparing your items.

Order #${order.orderNumber}

Items:
${itemsList}

Subtotal: ${formatPrice(order.subtotal)}
${order.discountAmount > 0 ? `Discount${order.discountCode ? ` (${order.discountCode})` : ""}: -${formatPrice(order.discountAmount)}\n` : ""}Tax: ${formatPrice(order.taxAmount)}
Total: ${formatPrice(order.total)}

Shipping to:
${order.shippingAddress.fullName}
${order.shippingAddress.addressLine1}
${order.shippingAddress.addressLine2 ? order.shippingAddress.addressLine2 + "\n" : ""}${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}
${order.shippingAddress.country}

We'll send you another email when your order ships.

Thank you for choosing BoxTote!
        `.trim(),
      });

      return { success: true };
    } catch (error) {
      console.error("Failed to send order confirmation email:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

// Send email when order is accepted
export const sendOrderAccepted = internalAction({
  args: {
    orderId: v.id("orders"),
  },
  handler: async (ctx, args): Promise<{ success: boolean; error?: string }> => {
    const order = await ctx.runQuery(internal.emails.getOrderForEmail, {
      orderId: args.orderId,
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    try {
      const resend = getResend();

      await resend.emails.send({
        from: getFromEmail(),
        to: order.customerEmail,
        subject: `Order Accepted - ${order.orderNumber}`,
        text: `
Hi ${order.shippingAddress.fullName},

Great news! Your order has been accepted and is now being prepared for production.

Order #${order.orderNumber}
${order.items.length} item${order.items.length !== 1 ? "s" : ""}

Status: Accepted

We'll send you another email when your order is sent to production.

Thank you for choosing BoxTote!
        `.trim(),
      });

      return { success: true };
    } catch (error) {
      console.error("Failed to send order accepted email:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

// Send email when order is sent to manufacturer
export const sendOrderSentToManufacturer = internalAction({
  args: {
    orderId: v.id("orders"),
  },
  handler: async (ctx, args): Promise<{ success: boolean; error?: string }> => {
    const order = await ctx.runQuery(internal.emails.getOrderForEmail, {
      orderId: args.orderId,
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    try {
      const resend = getResend();

      await resend.emails.send({
        from: getFromEmail(),
        to: order.customerEmail,
        subject: `Order in Production - ${order.orderNumber}`,
        text: `
Hi ${order.shippingAddress.fullName},

Your order has been sent to our manufacturing partner and is now being produced!

Order #${order.orderNumber}
${order.items.length} item${order.items.length !== 1 ? "s" : ""}

Status: In Production

Production typically takes 3-5 business days. We'll send you a confirmation when your order has been shipped.

Thank you for your patience!
        `.trim(),
      });

      return { success: true };
    } catch (error) {
      console.error("Failed to send order sent email:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

// Send email when order is delivered
export const sendOrderDelivered = internalAction({
  args: {
    orderId: v.id("orders"),
  },
  handler: async (ctx, args): Promise<{ success: boolean; error?: string }> => {
    const order = await ctx.runQuery(internal.emails.getOrderForEmail, {
      orderId: args.orderId,
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    try {
      const resend = getResend();

      await resend.emails.send({
        from: getFromEmail(),
        to: order.customerEmail,
        subject: `Order Delivered - ${order.orderNumber}`,
        text: `
Hi ${order.shippingAddress.fullName},

Great news! Your order has been delivered. We hope you love your new custom products!

Order #${order.orderNumber}
${order.items.length} item${order.items.length !== 1 ? "s" : ""} delivered

We'd love to hear what you think! If you have any feedback or questions, please don't hesitate to reach out.

Thank you for choosing BoxTote. We look forward to serving you again!
        `.trim(),
      });

      return { success: true };
    } catch (error) {
      console.error("Failed to send order delivered email:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

// Send email when order is cancelled
export const sendOrderCancelled = internalAction({
  args: {
    orderId: v.id("orders"),
  },
  handler: async (ctx, args): Promise<{ success: boolean; error?: string }> => {
    const order = await ctx.runQuery(internal.emails.getOrderForEmail, {
      orderId: args.orderId,
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    try {
      const resend = getResend();

      await resend.emails.send({
        from: getFromEmail(),
        to: order.customerEmail,
        subject: `Order Cancelled - ${order.orderNumber}`,
        text: `
Hi ${order.shippingAddress.fullName},

Your order has been cancelled and a refund has been initiated.

Order #${order.orderNumber}

Refund Amount: ${formatPrice(order.refundAmount ?? order.total)}
${order.refundReason ? `\nReason: ${order.refundReason}` : ""}

The refund will be credited to your original payment method within 5-10 business days.

If you have any questions about this cancellation, please reply to this email.

Thank you for your understanding.
        `.trim(),
      });

      return { success: true };
    } catch (error) {
      console.error("Failed to send order cancelled email:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

// Send notification to manufacturer with order details and image download links
export const sendManufacturerNotification = internalAction({
  args: {
    orderId: v.id("orders"),
  },
  handler: async (ctx, args): Promise<{ success: boolean; error?: string }> => {
    const manufacturerEmail = getManufacturerEmail();
    if (!manufacturerEmail) {
      console.log("No manufacturer email configured, skipping notification");
      return { success: true };
    }

    const order = await ctx.runQuery(internal.emails.getOrderForEmail, {
      orderId: args.orderId,
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    try {
      const resend = getResend();

      // Build item details with configuration
      const itemDetails = order.items
        .map((item, index) => {
          const fields = item.selectedFields
            .map(
              (f) =>
                `    ${f.fieldName}: ${Array.isArray(f.selectedValue) ? f.selectedValue.join(", ") : f.selectedValue}`
            )
            .join("\n");

          let customizationInfo = "";
          if (item.customization && item.customization.images.length > 0) {
            customizationInfo = `\n    Custom Images: ${item.customization.images.length} file(s)`;
            if (item.customization.toteSide) {
              customizationInfo += `\n    Print Side: ${item.customization.toteSide === "front_back" ? "Front & Back" : "Front Only"}`;
            }
            // Note: In production, you would generate signed download URLs for each image
            customizationInfo += `\n    (Image download links would be included here)`;
          }

          return `
Item ${index + 1}: ${item.productName}
    Type: ${item.productType === "box" ? "Box" : "Tote Bag"}
    Quantity: ${item.quantity}
${fields}${customizationInfo}
          `.trim();
        })
        .join("\n\n");

      await resend.emails.send({
        from: getFromEmail(),
        to: manufacturerEmail,
        subject: `New Manufacturing Order - ${order.orderNumber}`,
        text: `
NEW MANUFACTURING ORDER

Order #${order.orderNumber}
Total Items: ${order.items.reduce((sum, item) => sum + item.quantity, 0)}

================================================================================
ITEMS TO PRODUCE
================================================================================

${itemDetails}

================================================================================
SHIPPING ADDRESS
================================================================================

${order.shippingAddress.fullName}
${order.shippingAddress.addressLine1}
${order.shippingAddress.addressLine2 ? order.shippingAddress.addressLine2 + "\n" : ""}${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}
${order.shippingAddress.country}
Phone: ${order.shippingAddress.phone}

================================================================================

This is an automated notification from BoxTote.
        `.trim(),
      });

      return { success: true };
    } catch (error) {
      console.error("Failed to send manufacturer notification:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

// Internal query to get order data for emails
import { internalQuery } from "./_generated/server";

export const getOrderForEmail = internalQuery({
  args: {
    orderId: v.id("orders"),
  },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.orderId);
    if (!order) {
      return null;
    }

    // Get customer email from Clerk (we'd need to store this or fetch from Clerk)
    // For now, we'll use a placeholder approach
    // In production, you'd store the email in the order or fetch from Clerk
    const customerEmail = process.env.DEFAULT_CUSTOMER_EMAIL ?? "";

    return {
      ...order,
      customerEmail,
    };
  },
});
