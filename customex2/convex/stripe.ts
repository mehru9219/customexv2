import { action, internalAction } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import type Stripe from "stripe";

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

// Create a Stripe checkout session
export const createCheckoutSession = action({
  args: {
    shippingAddress: shippingAddressValidator,
    discountCode: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{ sessionId: string; url: string }> => {
    // Check authentication
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized: Please sign in");
    }

    // Get cart items for this user
    const cartItems = await ctx.runQuery(internal.cart.getItemsInternal, {
      userId: identity.subject,
    });

    if (!cartItems || cartItems.length === 0) {
      throw new Error("Cart is empty");
    }

    // Initialize Stripe
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2025-12-15.clover",
    });

    // Build line items from cart
    const lineItems: Array<{
      price_data: {
        currency: string;
        product_data: {
          name: string;
          description?: string;
        };
        unit_amount: number;
      };
      quantity: number;
    }> = cartItems.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.product.name,
          description:
            item.selectedFields.length > 0
              ? item.selectedFields
                  .map(
                    (f) => `${f.fieldName}: ${String(f.selectedValue)}`
                  )
                  .join(", ")
              : undefined,
        },
        unit_amount: Math.round(item.itemTotal / item.quantity), // Unit price in cents
      },
      quantity: item.quantity,
    }));

    // Create checkout session options
    const sessionOptions: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout`,
      customer_email: identity.email || undefined,
      automatic_tax: {
        enabled: true,
      },
      shipping_address_collection: {
        allowed_countries: ["US"],
      },
      metadata: {
        userId: identity.subject,
        shippingAddress: JSON.stringify(args.shippingAddress),
      },
    };

    // Apply discount code if provided
    if (args.discountCode) {
      try {
        // Try to find a coupon with this code
        const promotionCodes = await stripe.promotionCodes.list({
          code: args.discountCode,
          active: true,
          limit: 1,
        });

        if (promotionCodes.data.length > 0) {
          sessionOptions.discounts = [
            { promotion_code: promotionCodes.data[0].id },
          ];
        } else {
          // Try as a direct coupon code
          try {
            const coupon = await stripe.coupons.retrieve(args.discountCode);
            if (coupon.valid) {
              sessionOptions.discounts = [{ coupon: coupon.id }];
            }
          } catch {
            // Invalid coupon, continue without discount
            console.log(`Invalid discount code: ${args.discountCode}`);
          }
        }
      } catch (error) {
        // Invalid code, continue without discount
        console.log(`Error validating discount code: ${args.discountCode}`, error);
      }
    }

    // Create the checkout session
    const session = await stripe.checkout.sessions.create(sessionOptions);

    if (!session.url) {
      throw new Error("Failed to create checkout session");
    }

    return {
      sessionId: session.id,
      url: session.url,
    };
  },
});

// Issue a refund for an order
export const issueRefund = internalAction({
  args: {
    paymentIntentId: v.string(),
    amount: v.optional(v.number()), // In cents, optional for full refund
  },
  handler: async (_, args): Promise<{ refundId: string }> => {
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2025-12-15.clover",
    });

    const refundOptions: Stripe.RefundCreateParams = {
      payment_intent: args.paymentIntentId,
      ...(args.amount !== undefined && { amount: args.amount }),
    };

    const refund = await stripe.refunds.create(refundOptions);

    return { refundId: refund.id };
  },
});

// Retrieve checkout session details (for success page)
export const getCheckoutSession = action({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized");
    }

    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2025-12-15.clover",
    });

    const session = await stripe.checkout.sessions.retrieve(args.sessionId);

    // Verify this session belongs to the current user
    if (session.metadata?.userId !== identity.subject) {
      throw new Error("Session not found");
    }

    return {
      customerEmail: session.customer_email,
      amountTotal: session.amount_total,
      paymentStatus: session.payment_status,
    };
  },
});
