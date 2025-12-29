# Convex API Contracts

**Feature**: BoxTote E-Commerce Platform MVP
**Date**: 2025-12-21

This document defines the Convex queries, mutations, and actions for the BoxTote platform.

---

## Products

### `products.list`
**Type**: Query

**Args**:
```typescript
{
  type?: "box" | "tote_bag";  // Filter by product type
  activeOnly?: boolean;       // Default: true
}
```

**Returns**:
```typescript
Array<{
  _id: Id<"products">;
  name: string;
  nameEs: string;
  description: string;
  descriptionEs: string;
  type: "box" | "tote_bag";
  basePrice: number;
  images: string[];
  isActive: boolean;
}>
```

**Auth**: None (public)

---

### `products.get`
**Type**: Query

**Args**:
```typescript
{
  id: Id<"products">;
}
```

**Returns**:
```typescript
{
  product: Product;
  fields: ProductField[];
} | null
```

**Auth**: None (public)

---

### `products.getFeatured`
**Type**: Query

**Args**: None

**Returns**:
```typescript
Array<Product>  // Max 4 items
```

**Auth**: None (public)

---

## Product Fields

### `productFields.listByProduct`
**Type**: Query

**Args**:
```typescript
{
  productId: Id<"products">;
}
```

**Returns**:
```typescript
Array<ProductField>  // Ordered by displayOrder
```

**Auth**: None (public)

---

## Cart

### `cart.getItems`
**Type**: Query

**Args**: None

**Returns**:
```typescript
Array<{
  _id: Id<"cartItems">;
  product: Product;
  quantity: number;
  selectedFields: SelectedField[];
  customization?: Customization;
  itemTotal: number;  // Calculated
}>
```

**Auth**: Required (uses identity.subject as userId)

---

### `cart.addItem`
**Type**: Mutation

**Args**:
```typescript
{
  productId: Id<"products">;
  quantity: number;
  selectedFields: SelectedField[];
  customization?: Customization;
}
```

**Returns**:
```typescript
{
  cartItemId: Id<"cartItems">;
}
```

**Auth**: Required

**Validation**:
- Quantity: 1-100
- All required fields must be present
- Product must be active

---

### `cart.updateQuantity`
**Type**: Mutation

**Args**:
```typescript
{
  cartItemId: Id<"cartItems">;
  quantity: number;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Required (must own cart item)

---

### `cart.removeItem`
**Type**: Mutation

**Args**:
```typescript
{
  cartItemId: Id<"cartItems">;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Required (must own cart item)

---

### `cart.clear`
**Type**: Mutation

**Args**: None

**Returns**:
```typescript
{ itemsRemoved: number }
```

**Auth**: Required

---

## Orders

### `orders.getMyOrders`
**Type**: Query

**Args**:
```typescript
{
  limit?: number;   // Default: 10, max: 20
  cursor?: string;  // Pagination cursor
}
```

**Returns**:
```typescript
{
  orders: Array<Order>;
  nextCursor?: string;
}
```

**Auth**: Required

---

### `orders.getById`
**Type**: Query

**Args**:
```typescript
{
  orderId: Id<"orders">;
}
```

**Returns**:
```typescript
Order | null
```

**Auth**: Required (must own order or be admin)

---

### `orders.createFromStripe`
**Type**: Mutation

**Args**:
```typescript
{
  stripeSessionId: string;
  stripePaymentIntentId: string;
  userId: string;
  shippingAddress: ShippingAddress;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  discountCode?: string;
  total: number;
}
```

**Returns**:
```typescript
{
  orderId: Id<"orders">;
  orderNumber: string;
}
```

**Auth**: Internal (called from webhook)

**Side Effects**:
- Clears user's cart
- Schedules order confirmation email

---

## Saved Designs

### `savedDesigns.list`
**Type**: Query

**Args**: None

**Returns**:
```typescript
Array<{
  _id: Id<"savedDesigns">;
  name: string;
  product: Product;
  selectedFields: SelectedField[];
  customization?: Customization;
  totalPrice: number;
  createdAt: number;
}>
```

**Auth**: Required

---

### `savedDesigns.create`
**Type**: Mutation

**Args**:
```typescript
{
  productId: Id<"products">;
  name: string;
  selectedFields: SelectedField[];
  customization?: Customization;
}
```

**Returns**:
```typescript
{
  designId: Id<"savedDesigns">;
}
```

**Auth**: Required

**Validation**:
- Max 50 designs per user
- Name max 100 characters

---

### `savedDesigns.rename`
**Type**: Mutation

**Args**:
```typescript
{
  designId: Id<"savedDesigns">;
  name: string;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Required (must own design)

---

### `savedDesigns.duplicate`
**Type**: Mutation

**Args**:
```typescript
{
  designId: Id<"savedDesigns">;
}
```

**Returns**:
```typescript
{
  newDesignId: Id<"savedDesigns">;
}
```

**Auth**: Required (must own design)

**Side Effects**:
- Creates copy with " (Copy)" suffix

---

### `savedDesigns.delete`
**Type**: Mutation

**Args**:
```typescript
{
  designId: Id<"savedDesigns">;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Required (must own design)

---

## Admin - Orders

### `admin.getPendingOrders`
**Type**: Query

**Args**: None

**Returns**:
```typescript
Array<Order>  // Status = "pending"
```

**Auth**: Admin only

---

### `admin.getAllOrders`
**Type**: Query

**Args**:
```typescript
{
  status?: OrderStatus;
  limit?: number;
  cursor?: string;
}
```

**Returns**:
```typescript
{
  orders: Array<Order>;
  nextCursor?: string;
}
```

**Auth**: Admin only

---

### `admin.acceptOrder`
**Type**: Mutation

**Args**:
```typescript
{
  orderId: Id<"orders">;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Admin only

**Validation**:
- Order status must be "pending"

**Side Effects**:
- Updates status history
- Schedules customer email

---

### `admin.sendToManufacturer`
**Type**: Mutation

**Args**:
```typescript
{
  orderId: Id<"orders">;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Admin only

**Validation**:
- Order status must be "accepted"

**Side Effects**:
- Updates status history
- Schedules manufacturer email
- Schedules customer email

---

### `admin.markDelivered`
**Type**: Mutation

**Args**:
```typescript
{
  orderId: Id<"orders">;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Admin only

**Validation**:
- Order status must be "sent_to_manufacturer"

**Side Effects**:
- Updates status history
- Schedules customer email

---

### `admin.cancelOrder`
**Type**: Mutation

**Args**:
```typescript
{
  orderId: Id<"orders">;
  reason: string;
}
```

**Returns**:
```typescript
{
  success: boolean;
  refundId: string;
}
```

**Auth**: Admin only

**Validation**:
- Order status must NOT be "delivered" or "cancelled"

**Side Effects**:
- Issues Stripe refund
- Updates status history
- Schedules customer email

---

## Admin - Products

### `admin.createProduct`
**Type**: Mutation

**Args**:
```typescript
{
  name: string;
  nameEs: string;
  description: string;
  descriptionEs: string;
  type: "box" | "tote_bag";
  basePrice: number;
  images: string[];
  isActive: boolean;
}
```

**Returns**:
```typescript
{
  productId: Id<"products">;
}
```

**Auth**: Admin only

---

### `admin.updateProduct`
**Type**: Mutation

**Args**:
```typescript
{
  productId: Id<"products">;
  updates: Partial<ProductInput>;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Admin only

---

### `admin.addProductField`
**Type**: Mutation

**Args**:
```typescript
{
  productId: Id<"products">;
  field: ProductFieldInput;
}
```

**Returns**:
```typescript
{
  fieldId: Id<"productFields">;
}
```

**Auth**: Admin only

---

### `admin.updateProductField`
**Type**: Mutation

**Args**:
```typescript
{
  fieldId: Id<"productFields">;
  updates: Partial<ProductFieldInput>;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Admin only

---

### `admin.deleteProductField`
**Type**: Mutation

**Args**:
```typescript
{
  fieldId: Id<"productFields">;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Admin only

---

### `admin.reorderFields`
**Type**: Mutation

**Args**:
```typescript
{
  productId: Id<"products">;
  fieldOrder: Id<"productFields">[];  // Ordered array of field IDs
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Admin only

---

## Stripe

### `stripe.createCheckoutSession`
**Type**: Action

**Args**:
```typescript
{
  shippingAddress: ShippingAddress;
  discountCode?: string;
}
```

**Returns**:
```typescript
{
  sessionId: string;
  url: string;
}
```

**Auth**: Required

**Side Effects**:
- Creates Stripe Checkout Session
- Stores cart items in session metadata

---

### `stripe.issueRefund`
**Type**: Action

**Args**:
```typescript
{
  paymentIntentId: string;
  amount: number;  // In cents
}
```

**Returns**:
```typescript
{
  refundId: string;
}
```

**Auth**: Internal (called from admin mutations)

---

## Files

### `files.generateUploadUrl`
**Type**: Mutation

**Args**: None

**Returns**:
```typescript
{
  uploadUrl: string;
}
```

**Auth**: Required

**Rate Limit**: 20 uploads per user per hour

---

### `files.getUrl`
**Type**: Query

**Args**:
```typescript
{
  storageId: string;
}
```

**Returns**:
```typescript
string | null  // Temporary URL
```

**Auth**: None (URLs are temporary)

---

## Emails

### `emails.sendOrderConfirmation`
**Type**: Action

**Args**:
```typescript
{
  orderId: Id<"orders">;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Internal

---

### `emails.sendOrderAccepted`
**Type**: Action

**Args**:
```typescript
{
  orderId: Id<"orders">;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Internal

---

### `emails.sendOrderCancelled`
**Type**: Action

**Args**:
```typescript
{
  orderId: Id<"orders">;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Internal

---

### `emails.sendOrderDelivered`
**Type**: Action

**Args**:
```typescript
{
  orderId: Id<"orders">;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Internal

---

### `emails.sendManufacturerNotification`
**Type**: Action

**Args**:
```typescript
{
  orderId: Id<"orders">;
}
```

**Returns**:
```typescript
{ success: boolean }
```

**Auth**: Internal

**Note**: Includes image download links

---

## Auth Helpers

### `auth.isAdmin`
**Type**: Query

**Args**: None

**Returns**:
```typescript
boolean
```

**Auth**: Required

---

### `auth.getCurrentUser`
**Type**: Query

**Args**: None

**Returns**:
```typescript
{
  userId: string;
  email: string;
  isAdmin: boolean;
} | null
```

**Auth**: None (returns null if not authenticated)
