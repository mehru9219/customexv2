import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { ConvexHttpClient } from "convex/browser";
import { api, internal } from "../../../../convex/_generated/api";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-12-15.clover",
});

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    console.error("Missing Stripe signature");
    return NextResponse.json(
      { error: "Missing signature" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Webhook signature verification failed:", message);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  // Check idempotency - skip if already processed
  try {
    const isProcessed = await convex.query(api.orders.isEventProcessed, {
      eventId: event.id,
    });
    if (isProcessed) {
      console.log(`Event ${event.id} already processed, skipping`);
      return NextResponse.json({ received: true });
    }
  } catch (error) {
    console.error("Error checking event idempotency:", error);
    // Continue processing - we'll handle duplicate processing in the handler
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutSessionCompleted(session, event.id);
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        await handleChargeRefunded(charge, event.id);
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await handlePaymentFailed(paymentIntent, event.id);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    // Mark event as processed
    await convex.mutation(internal.orders.markEventProcessed, {
      eventId: event.id,
    });

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

async function handleCheckoutSessionCompleted(
  session: Stripe.Checkout.Session,
  eventId: string
) {
  console.log("Processing checkout.session.completed:", session.id);

  const userId = session.metadata?.userId;
  const shippingAddressJson = session.metadata?.shippingAddress;

  if (!userId) {
    console.error("No userId in session metadata");
    return;
  }

  if (!shippingAddressJson) {
    console.error("No shipping address in session metadata");
    return;
  }

  let shippingAddress;
  try {
    shippingAddress = JSON.parse(shippingAddressJson);
  } catch {
    console.error("Failed to parse shipping address");
    return;
  }

  // Get cart items for this user
  const cartItems = await convex.query(internal.cart.getItemsInternal, {
    userId,
  });

  if (!cartItems || cartItems.length === 0) {
    console.error("No cart items found for user:", userId);
    return;
  }

  // Convert cart items to order items
  const orderItems = cartItems.map((item) => ({
    productId: item.product._id,
    productName: item.product.name,
    productType: item.product.type,
    quantity: item.quantity,
    unitPrice: Math.round(item.itemTotal / item.quantity),
    selectedFields: item.selectedFields.map((f) => ({
      fieldName: f.fieldName,
      selectedValue: f.selectedValue,
      priceModifier: f.priceModifier,
    })),
    customization: item.customization
      ? {
          toteSide: item.customization.toteSide,
          images: item.customization.images.map((img) => ({
            fileId: img.fileId,
            position: img.position,
            scale: img.scale,
            rotation: img.rotation,
          })),
        }
      : undefined,
    itemTotal: item.itemTotal,
  }));

  // Calculate totals from Stripe session
  const subtotal = cartItems.reduce((sum, item) => sum + item.itemTotal, 0);
  const taxAmount = session.total_details?.amount_tax ?? 0;
  const discountAmount = session.total_details?.amount_discount ?? 0;
  const total = session.amount_total ?? subtotal + taxAmount - discountAmount;

  // Create order
  const result = await convex.mutation(internal.orders.createFromStripe, {
    stripeSessionId: session.id,
    stripePaymentIntentId: session.payment_intent as string,
    userId,
    shippingAddress,
    items: orderItems,
    subtotal,
    taxAmount,
    discountAmount,
    discountCode: undefined, // Could parse from session if needed
    total,
  });

  console.log("Order created:", result.orderNumber);

  // Clear the user's cart
  await convex.mutation(internal.orders.clearUserCart, { userId });
  console.log("Cart cleared for user:", userId);

  // TODO: Schedule order confirmation email
  // await convex.action(api.emails.sendOrderConfirmation, { orderId: result.orderId });
}

async function handleChargeRefunded(charge: Stripe.Charge, eventId: string) {
  console.log("Processing charge.refunded:", charge.id);

  const paymentIntentId = charge.payment_intent as string;
  const refundAmount = charge.amount_refunded;

  // Get the latest refund
  const refunds = await stripe.refunds.list({
    charge: charge.id,
    limit: 1,
  });
  const latestRefund = refunds.data[0];

  if (latestRefund) {
    await convex.mutation(internal.orders.updateRefund, {
      paymentIntentId,
      refundId: latestRefund.id,
      refundAmount,
      refundReason: latestRefund.reason || undefined,
    });

    console.log("Order updated with refund:", latestRefund.id);
  }
}

async function handlePaymentFailed(
  paymentIntent: Stripe.PaymentIntent,
  eventId: string
) {
  console.log("Payment failed:", paymentIntent.id);
  console.log(
    "Last payment error:",
    paymentIntent.last_payment_error?.message
  );

  // Log the failure - could also send admin notification here
  // For now, just log it
}
