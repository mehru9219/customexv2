import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Reusable schemas for nested objects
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
  // Products - purchasable items (boxes or tote bags)
  products: defineTable({
    name: v.string(),
    nameEs: v.string(),
    description: v.string(),
    descriptionEs: v.string(),
    type: v.union(v.literal("box"), v.literal("tote_bag")),
    basePrice: v.number(), // Price in cents
    images: v.array(v.string()), // Convex storage IDs
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_active", ["isActive"]),

  // ProductFields - admin-defined configuration options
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
    options: v.array(
      v.object({
        label: v.string(),
        labelEs: v.string(),
        priceModifier: v.number(),
      })
    ),
    min: v.optional(v.number()),
    max: v.optional(v.number()),
    step: v.optional(v.number()),
    isRequired: v.boolean(),
    displayOrder: v.number(),
    createdAt: v.number(),
  }).index("by_product", ["productId"]),

  // CartItems - items in user's shopping cart
  cartItems: defineTable({
    userId: v.string(),
    productId: v.id("products"),
    quantity: v.number(),
    selectedFields: v.array(selectedFieldSchema),
    customization: v.optional(customizationSchema),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  // Orders - completed purchases with full data snapshot
  orders: defineTable({
    userId: v.string(),
    orderNumber: v.string(),
    stripePaymentIntentId: v.string(),
    stripeCheckoutSessionId: v.string(),
    items: v.array(
      v.object({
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
      })
    ),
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
    statusHistory: v.array(
      v.object({
        status: v.string(),
        timestamp: v.number(),
        adminId: v.optional(v.string()),
        note: v.optional(v.string()),
      })
    ),
    refundId: v.optional(v.string()),
    refundAmount: v.optional(v.number()),
    refundReason: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_order_number", ["orderNumber"]),

  // SavedDesigns - user-saved product configurations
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

  // Admins - admin user permissions
  admins: defineTable({
    userId: v.string(),
    email: v.string(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  // AdminSettings - key-value store for configuration
  adminSettings: defineTable({
    key: v.string(),
    value: v.string(),
  }).index("by_key", ["key"]),

  // ProcessedEvents - for webhook idempotency
  processedEvents: defineTable({
    eventId: v.string(),
    processedAt: v.number(),
  }).index("by_event", ["eventId"]),
});
