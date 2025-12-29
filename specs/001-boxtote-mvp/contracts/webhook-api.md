# Webhook API Contracts

**Feature**: BoxTote E-Commerce Platform MVP
**Date**: 2025-12-21

This document defines the webhook endpoints for external service integrations.

---

## Stripe Webhooks

### `POST /api/stripe-webhook`

Handles Stripe webhook events for payment processing.

**Headers**:
```
Content-Type: application/json
Stripe-Signature: t=...,v1=...,v0=...
```

**Signature Verification**:
```typescript
const event = stripe.webhooks.constructEvent(
  rawBody,
  request.headers.get("stripe-signature"),
  process.env.STRIPE_WEBHOOK_SECRET
);
```

**Handled Events**:

#### `checkout.session.completed`

Triggered when a customer successfully completes checkout.

**Payload Fields Used**:
```typescript
{
  id: string;                    // Session ID
  payment_intent: string;        // Payment intent ID
  customer_email: string;
  amount_total: number;          // Total in cents
  total_details: {
    amount_tax: number;          // Tax in cents
    amount_discount: number;     // Discount in cents
  };
  metadata: {
    userId: string;
    shippingAddress: string;     // JSON-encoded ShippingAddress
  };
}
```

**Actions**:
1. Verify signature
2. Parse metadata
3. Get cart items from Convex (by userId)
4. Create order with snapshotted items
5. Clear user's cart
6. Schedule order confirmation email

**Response**:
- `200 OK` with `{ received: true }` on success
- `400 Bad Request` on signature verification failure
- `500 Internal Server Error` on processing failure

---

#### `charge.refunded`

Triggered when a refund is processed.

**Payload Fields Used**:
```typescript
{
  id: string;                    // Refund ID
  payment_intent: string;        // Payment intent ID
  amount: number;                // Refunded amount in cents
  status: "succeeded" | "pending" | "failed";
}
```

**Actions**:
1. Find order by payment intent ID
2. Update order with refund details
3. Log refund event

**Response**:
- `200 OK` with `{ received: true }`

---

#### `payment_intent.payment_failed`

Triggered when a payment attempt fails.

**Payload Fields Used**:
```typescript
{
  id: string;                    // Payment intent ID
  last_payment_error: {
    message: string;
    code: string;
  };
}
```

**Actions**:
1. Log payment failure event
2. (Optional) Send notification to admin

**Response**:
- `200 OK` with `{ received: true }`

---

## Webhook Security

### Request Validation

```typescript
// Verify Stripe signature
try {
  const event = stripe.webhooks.constructEvent(
    body,
    signature,
    STRIPE_WEBHOOK_SECRET
  );
} catch (err) {
  console.error("Webhook signature verification failed:", err);
  return new Response("Invalid signature", { status: 400 });
}
```

### Idempotency

Stripe may send the same event multiple times. Handle idempotency:

```typescript
// Check if event already processed
const existing = await ctx.db
  .query("processedEvents")
  .filter(q => q.eq(q.field("eventId"), event.id))
  .first();

if (existing) {
  return new Response("Already processed", { status: 200 });
}

// Process event...

// Mark as processed
await ctx.db.insert("processedEvents", {
  eventId: event.id,
  processedAt: Date.now(),
});
```

### Timeout Handling

Stripe expects a response within 20 seconds. For long operations:

```typescript
// Acknowledge immediately
// Schedule processing for later
await ctx.scheduler.runAfter(0, api.orders.processWebhook, {
  eventId: event.id,
  eventType: event.type,
  data: event.data.object,
});

return new Response("Acknowledged", { status: 200 });
```

---

## Error Responses

| Status | Meaning |
|--------|---------|
| 200 | Event received and processed |
| 400 | Invalid request (bad signature, malformed) |
| 500 | Internal processing error (Stripe will retry) |

**Note**: Return 200 for events you don't handle to prevent retries.

---

## Testing Webhooks Locally

Use Stripe CLI to forward webhooks:

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:3000/api/stripe-webhook

# Trigger test events
stripe trigger checkout.session.completed
stripe trigger charge.refunded
```

The CLI provides a temporary webhook secret for local testing.
