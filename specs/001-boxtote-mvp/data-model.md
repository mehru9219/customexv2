# Data Model: BoxTote E-Commerce Platform

**Feature**: 001-boxtote-mvp
**Date**: 2025-12-21

## Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────────┐       ┌─────────────┐
│   Product   │──1:N──│  ProductField   │       │    User     │
│             │       │                 │       │  (Clerk)    │
└─────────────┘       └─────────────────┘       └─────────────┘
       │                                               │
       │                                               │
       └────────────────────┬──────────────────────────┤
                            │                          │
                     ┌──────┴──────┐            ┌──────┴──────┐
                     │             │            │             │
               ┌─────┴─────┐ ┌─────┴─────┐ ┌────┴────┐ ┌──────┴──────┐
               │ CartItem  │ │SavedDesign│ │  Order  │ │   Admin     │
               │           │ │           │ │         │ │             │
               └───────────┘ └───────────┘ └─────────┘ └─────────────┘
```

## Entities

### Product

Represents a purchasable item (box or tote bag).

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | `Id<"products">` | Auto | Convex document ID |
| `name` | `string` | Yes | Product name (English) |
| `nameEs` | `string` | Yes | Product name (Spanish) |
| `description` | `string` | Yes | Product description (English) |
| `descriptionEs` | `string` | Yes | Product description (Spanish) |
| `type` | `"box" \| "tote_bag"` | Yes | Product type |
| `basePrice` | `number` | Yes | Base price in cents (USD) |
| `images` | `string[]` | Yes | Array of Convex storage IDs |
| `isActive` | `boolean` | Yes | Whether product is visible to customers |
| `createdAt` | `number` | Yes | Unix timestamp (ms) |
| `updatedAt` | `number` | Yes | Unix timestamp (ms) |

**Indexes**:
- `by_active`: `["isActive"]` - Filter active products

**Validation Rules**:
- `basePrice` must be positive integer
- `type` must be exactly "box" or "tote_bag"
- `images` array can be empty (product may have no images initially)

---

### ProductField

Admin-defined configuration option for a product.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | `Id<"productFields">` | Auto | Convex document ID |
| `productId` | `Id<"products">` | Yes | Parent product reference |
| `name` | `string` | Yes | Field name (English) |
| `nameEs` | `string` | Yes | Field name (Spanish) |
| `fieldType` | `FieldType` | Yes | Type of input control |
| `options` | `FieldOption[]` | Yes | Available options (for select types) |
| `min` | `number` | No | Minimum value (for number type) |
| `max` | `number` | No | Maximum value (for number type) |
| `step` | `number` | No | Step increment (for number type) |
| `isRequired` | `boolean` | Yes | Whether field must have value |
| `displayOrder` | `number` | Yes | Order in which field appears |
| `createdAt` | `number` | Yes | Unix timestamp (ms) |

**Field Types** (`FieldType`):
- `"select"` - Dropdown select
- `"button_group"` - Radio button group
- `"multiselect"` - Multiple selection
- `"collapsible"` - Expandable option group
- `"checkbox"` - Single checkbox
- `"number"` - Numeric input with min/max

**Option Schema** (`FieldOption`):
```typescript
{
  label: string;      // English label
  labelEs: string;    // Spanish label
  priceModifier: number;  // Price change in cents (positive/negative/zero)
}
```

**Indexes**:
- `by_product`: `["productId"]` - Get fields for a product

**Validation Rules**:
- `displayOrder` must be non-negative
- `options` required for select/button_group/multiselect/collapsible
- `min`, `max`, `step` only valid for number type

---

### CartItem

Represents a product in a user's shopping cart.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | `Id<"cartItems">` | Auto | Convex document ID |
| `userId` | `string` | Yes | Clerk user ID |
| `productId` | `Id<"products">` | Yes | Product reference |
| `quantity` | `number` | Yes | Quantity (1-100) |
| `selectedFields` | `SelectedField[]` | Yes | Configured options |
| `customization` | `Customization` | No | Image customization data |
| `createdAt` | `number` | Yes | Unix timestamp (ms) |

**Selected Field Schema**:
```typescript
{
  fieldId: Id<"productFields">;
  fieldName: string;          // Denormalized for display
  selectedValue: string | string[] | number;
  priceModifier: number;      // Total modifier for this field
}
```

**Customization Schema**:
```typescript
{
  type: "box" | "tote_bag";
  toteSide?: "front" | "front_back";  // Only for tote bags
  images: Array<{
    fileId: string;           // Convex storage ID
    position: { x: number; y: number };  // Percentage (0-100)
    scale: number;            // Scale factor (0.1-2.0)
    rotation: number;         // Degrees (0-359)
    zIndex: number;           // Layer order
  }>;
}
```

**Indexes**:
- `by_user`: `["userId"]` - Get user's cart items

**Validation Rules**:
- `quantity` must be 1-100
- `customization.images` max 5 items
- Position x/y must be 0-100
- Scale must be 0.1-2.0
- Rotation must be 0-359

---

### Order

Represents a completed purchase with full data snapshot.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | `Id<"orders">` | Auto | Convex document ID |
| `userId` | `string` | Yes | Clerk user ID |
| `orderNumber` | `string` | Yes | Human-readable order number |
| `stripePaymentIntentId` | `string` | Yes | Stripe payment reference |
| `stripeCheckoutSessionId` | `string` | Yes | Stripe session reference |
| `items` | `OrderItem[]` | Yes | Snapshot of ordered items |
| `subtotal` | `number` | Yes | Subtotal in cents |
| `taxAmount` | `number` | Yes | Tax amount in cents |
| `discountAmount` | `number` | Yes | Discount in cents |
| `discountCode` | `string` | No | Applied discount code |
| `total` | `number` | Yes | Total in cents |
| `shippingAddress` | `ShippingAddress` | Yes | Delivery address |
| `status` | `OrderStatus` | Yes | Current order status |
| `statusHistory` | `StatusEntry[]` | Yes | Audit trail |
| `refundId` | `string` | No | Stripe refund ID |
| `refundAmount` | `number` | No | Refund amount in cents |
| `refundReason` | `string` | No | Cancellation reason |
| `createdAt` | `number` | Yes | Unix timestamp (ms) |
| `updatedAt` | `number` | Yes | Unix timestamp (ms) |

**Order Item Schema** (snapshot - no references):
```typescript
{
  productId: Id<"products">;    // For reference only
  productName: string;          // Snapshot at order time
  productType: "box" | "tote_bag";
  quantity: number;
  unitPrice: number;            // Price per unit in cents
  selectedFields: Array<{
    fieldName: string;
    selectedValue: string | string[] | number;
    priceModifier: number;
  }>;
  customization?: {
    toteSide?: string;
    images: Array<{
      fileId: string;
      position: { x: number; y: number };
      scale: number;
      rotation: number;
    }>;
  };
  itemTotal: number;            // Calculated total for this item
}
```

**Shipping Address Schema**:
```typescript
{
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: "US";                // Only US supported
  phone: string;
}
```

**Order Status** (`OrderStatus`):
- `"pending"` - Payment received, awaiting admin action
- `"accepted"` - Admin accepted, preparing for production
- `"sent_to_manufacturer"` - Sent to manufacturer for fulfillment
- `"delivered"` - Order delivered to customer
- `"cancelled"` - Order cancelled, refund issued

**Status Entry Schema**:
```typescript
{
  status: string;
  timestamp: number;            // Unix timestamp (ms)
  adminId?: string;             // Admin who made the change
  note?: string;                // Optional note (e.g., cancellation reason)
}
```

**Indexes**:
- `by_user`: `["userId"]` - Get user's orders
- `by_status`: `["status"]` - Filter by status (admin)
- `by_order_number`: `["orderNumber"]` - Lookup by order number

**Validation Rules**:
- All monetary values must be non-negative
- `orderNumber` format: 8-character alphanumeric

---

### SavedDesign

User-saved product configuration for reordering.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | `Id<"savedDesigns">` | Auto | Convex document ID |
| `userId` | `string` | Yes | Clerk user ID |
| `productId` | `Id<"products">` | Yes | Product reference |
| `name` | `string` | Yes | User-provided design name |
| `selectedFields` | `SelectedField[]` | Yes | Configured options |
| `customization` | `Customization` | No | Image customization data |
| `totalPrice` | `number` | Yes | Calculated price in cents |
| `createdAt` | `number` | Yes | Unix timestamp (ms) |
| `updatedAt` | `number` | Yes | Unix timestamp (ms) |

**Indexes**:
- `by_user`: `["userId"]` - Get user's saved designs

**Validation Rules**:
- Max 50 designs per user
- Same schema as CartItem for `selectedFields` and `customization`

---

### Admin

Stores admin user permissions.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | `Id<"admins">` | Auto | Convex document ID |
| `userId` | `string` | Yes | Clerk user ID |
| `email` | `string` | Yes | Admin email (for reference) |
| `createdAt` | `number` | Yes | Unix timestamp (ms) |

**Indexes**:
- `by_user`: `["userId"]` - Check if user is admin

---

### AdminSettings

Key-value store for admin configuration.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | `Id<"adminSettings">` | Auto | Convex document ID |
| `key` | `string` | Yes | Setting key |
| `value` | `string` | Yes | Setting value (JSON if complex) |

**Indexes**:
- `by_key`: `["key"]` - Lookup setting by key

---

## State Machines

### Order Status Transitions

```
                    ┌─────────────────────────────────────┐
                    │                                     │
                    ▼                                     │
┌─────────┐    ┌─────────┐    ┌──────────────────┐    ┌───┴─────┐
│ pending │───▶│accepted │───▶│sent_to_manufacturer│───▶│delivered│
└────┬────┘    └────┬────┘    └────────┬─────────┘    └─────────┘
     │              │                  │
     │              │                  │
     ▼              ▼                  ▼
┌─────────────────────────────────────────┐
│              cancelled                   │
│         (refund issued)                  │
└─────────────────────────────────────────┘
```

**Valid Transitions**:
```typescript
const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["accepted", "cancelled"],
  accepted: ["sent_to_manufacturer", "cancelled"],
  sent_to_manufacturer: ["delivered", "cancelled"],
  delivered: [],           // Terminal state
  cancelled: [],           // Terminal state
};
```

**Transition Side Effects**:
| Transition | Side Effects |
|------------|--------------|
| → accepted | Send email to customer |
| → sent_to_manufacturer | Send email to manufacturer + customer |
| → delivered | Send email to customer |
| → cancelled | Issue Stripe refund, send email to customer |

---

## Convex Schema Definition

```typescript
// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const selectedFieldSchema = v.object({
  fieldId: v.id("productFields"),
  fieldName: v.string(),
  selectedValue: v.union(v.string(), v.array(v.string()), v.number()),
  priceModifier: v.number(),
});

const imagePositionSchema = v.object({
  fileId: v.string(),
  position: v.object({ x: v.number(), y: v.number() }),
  scale: v.number(),
  rotation: v.number(),
  zIndex: v.number(),
});

const customizationSchema = v.object({
  type: v.union(v.literal("box"), v.literal("tote_bag")),
  toteSide: v.optional(v.union(v.literal("front"), v.literal("front_back"))),
  images: v.array(imagePositionSchema),
});

const shippingAddressSchema = v.object({
  fullName: v.string(),
  addressLine1: v.string(),
  addressLine2: v.optional(v.string()),
  city: v.string(),
  state: v.string(),
  zipCode: v.string(),
  country: v.literal("US"),
  phone: v.string(),
});

export default defineSchema({
  products: defineTable({
    name: v.string(),
    nameEs: v.string(),
    description: v.string(),
    descriptionEs: v.string(),
    type: v.union(v.literal("box"), v.literal("tote_bag")),
    basePrice: v.number(),
    images: v.array(v.string()),
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_active", ["isActive"]),

  productFields: defineTable({
    productId: v.id("products"),
    name: v.string(),
    nameEs: v.string(),
    fieldType: v.union(
      v.literal("select"),
      v.literal("button_group"),
      v.literal("multiselect"),
      v.literal("collapsible"),
      v.literal("checkbox"),
      v.literal("number")
    ),
    options: v.array(v.object({
      label: v.string(),
      labelEs: v.string(),
      priceModifier: v.number(),
    })),
    min: v.optional(v.number()),
    max: v.optional(v.number()),
    step: v.optional(v.number()),
    isRequired: v.boolean(),
    displayOrder: v.number(),
    createdAt: v.number(),
  }).index("by_product", ["productId"]),

  cartItems: defineTable({
    userId: v.string(),
    productId: v.id("products"),
    quantity: v.number(),
    selectedFields: v.array(selectedFieldSchema),
    customization: v.optional(customizationSchema),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  orders: defineTable({
    userId: v.string(),
    orderNumber: v.string(),
    stripePaymentIntentId: v.string(),
    stripeCheckoutSessionId: v.string(),
    items: v.array(v.object({
      productId: v.id("products"),
      productName: v.string(),
      productType: v.union(v.literal("box"), v.literal("tote_bag")),
      quantity: v.number(),
      unitPrice: v.number(),
      selectedFields: v.array(v.object({
        fieldName: v.string(),
        selectedValue: v.union(v.string(), v.array(v.string()), v.number()),
        priceModifier: v.number(),
      })),
      customization: v.optional(v.object({
        toteSide: v.optional(v.string()),
        images: v.array(v.object({
          fileId: v.string(),
          position: v.object({ x: v.number(), y: v.number() }),
          scale: v.number(),
          rotation: v.number(),
        })),
      })),
      itemTotal: v.number(),
    })),
    subtotal: v.number(),
    taxAmount: v.number(),
    discountAmount: v.number(),
    discountCode: v.optional(v.string()),
    total: v.number(),
    shippingAddress: shippingAddressSchema,
    status: v.union(
      v.literal("pending"),
      v.literal("accepted"),
      v.literal("sent_to_manufacturer"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    statusHistory: v.array(v.object({
      status: v.string(),
      timestamp: v.number(),
      adminId: v.optional(v.string()),
      note: v.optional(v.string()),
    })),
    refundId: v.optional(v.string()),
    refundAmount: v.optional(v.number()),
    refundReason: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_order_number", ["orderNumber"]),

  savedDesigns: defineTable({
    userId: v.string(),
    productId: v.id("products"),
    name: v.string(),
    selectedFields: v.array(selectedFieldSchema),
    customization: v.optional(customizationSchema),
    totalPrice: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  admins: defineTable({
    userId: v.string(),
    email: v.string(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  adminSettings: defineTable({
    key: v.string(),
    value: v.string(),
  }).index("by_key", ["key"]),
});
```
