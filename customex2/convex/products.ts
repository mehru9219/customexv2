import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { assertAdmin } from "./auth";

// List products with optional type filter
export const list = query({
  args: {
    type: v.optional(v.union(v.literal("box"), v.literal("tote_bag"))),
    activeOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const activeOnly = args.activeOnly ?? true;

    let products;
    if (activeOnly) {
      products = await ctx.db
        .query("products")
        .withIndex("by_active", (q) => q.eq("isActive", true))
        .collect();
    } else {
      products = await ctx.db.query("products").collect();
    }

    // Filter by type if specified
    if (args.type) {
      products = products.filter((p) => p.type === args.type);
    }

    // Sort by creation date (newest first)
    products.sort((a, b) => b.createdAt - a.createdAt);

    return products;
  },
});

// Get a single product with its fields
export const get = query({
  args: {
    id: v.id("products"),
  },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.id);
    if (!product) {
      return null;
    }

    // Get fields for this product
    const fields = await ctx.db
      .query("productFields")
      .withIndex("by_product", (q) => q.eq("productId", args.id))
      .collect();

    // Sort by display order
    fields.sort((a, b) => a.displayOrder - b.displayOrder);

    return {
      product,
      fields,
    };
  },
});

// Get featured products (max 4 active products)
export const getFeatured = query({
  args: {},
  handler: async (ctx) => {
    const products = await ctx.db
      .query("products")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    // Sort by creation date and take first 4
    products.sort((a, b) => b.createdAt - a.createdAt);
    return products.slice(0, 4);
  },
});

// ============ ADMIN MUTATIONS ============

// Create a new product (admin only)
export const create = mutation({
  args: {
    name: v.string(),
    nameEs: v.string(),
    description: v.string(),
    descriptionEs: v.string(),
    type: v.union(v.literal("box"), v.literal("tote_bag")),
    basePrice: v.number(),
    images: v.array(v.string()),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);

    // Validate price
    if (args.basePrice < 0) {
      throw new Error("Base price cannot be negative");
    }

    const now = Date.now();
    const productId = await ctx.db.insert("products", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });

    return { productId };
  },
});

// Update a product (admin only)
export const update = mutation({
  args: {
    productId: v.id("products"),
    name: v.optional(v.string()),
    nameEs: v.optional(v.string()),
    description: v.optional(v.string()),
    descriptionEs: v.optional(v.string()),
    type: v.optional(v.union(v.literal("box"), v.literal("tote_bag"))),
    basePrice: v.optional(v.number()),
    images: v.optional(v.array(v.string())),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);

    const { productId, ...updates } = args;

    const product = await ctx.db.get(productId);
    if (!product) {
      throw new Error("Product not found");
    }

    // Validate price if provided
    if (updates.basePrice !== undefined && updates.basePrice < 0) {
      throw new Error("Base price cannot be negative");
    }

    // Build update object with only defined values
    const validUpdates: Record<string, unknown> = { updatedAt: Date.now() };
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        validUpdates[key] = value;
      }
    }

    await ctx.db.patch(productId, validUpdates);

    return { success: true };
  },
});

// Toggle product active status (admin only)
export const toggleActive = mutation({
  args: {
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);

    const product = await ctx.db.get(args.productId);
    if (!product) {
      throw new Error("Product not found");
    }

    await ctx.db.patch(args.productId, {
      isActive: !product.isActive,
      updatedAt: Date.now(),
    });

    return { isActive: !product.isActive };
  },
});

// Delete a product (admin only)
export const remove = mutation({
  args: {
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);

    const product = await ctx.db.get(args.productId);
    if (!product) {
      throw new Error("Product not found");
    }

    // Check if product has any orders
    const ordersWithProduct = await ctx.db
      .query("orders")
      .collect();

    const hasOrders = ordersWithProduct.some((order) =>
      order.items.some((item) => item.productId === args.productId)
    );

    if (hasOrders) {
      throw new Error("Cannot delete product with existing orders. Deactivate it instead.");
    }

    // Delete associated fields first
    const fields = await ctx.db
      .query("productFields")
      .withIndex("by_product", (q) => q.eq("productId", args.productId))
      .collect();

    for (const field of fields) {
      await ctx.db.delete(field._id);
    }

    // Delete the product
    await ctx.db.delete(args.productId);

    return { success: true };
  },
});

// ============ PRODUCT FIELDS ADMIN MUTATIONS ============

// Add a field to a product (admin only)
export const addField = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);

    const product = await ctx.db.get(args.productId);
    if (!product) {
      throw new Error("Product not found");
    }

    // Get current max display order
    const existingFields = await ctx.db
      .query("productFields")
      .withIndex("by_product", (q) => q.eq("productId", args.productId))
      .collect();

    const maxOrder = existingFields.reduce(
      (max, f) => Math.max(max, f.displayOrder),
      -1
    );

    const fieldId = await ctx.db.insert("productFields", {
      productId: args.productId,
      name: args.name,
      nameEs: args.nameEs,
      fieldType: args.fieldType,
      options: args.options,
      min: args.min,
      max: args.max,
      step: args.step,
      isRequired: args.isRequired,
      displayOrder: maxOrder + 1,
      createdAt: Date.now(),
    });

    return { fieldId };
  },
});

// Update a product field (admin only)
export const updateField = mutation({
  args: {
    fieldId: v.id("productFields"),
    name: v.optional(v.string()),
    nameEs: v.optional(v.string()),
    fieldType: v.optional(
      v.union(
        v.literal("select"),
        v.literal("button_group"),
        v.literal("multiselect"),
        v.literal("collapsible"),
        v.literal("checkbox"),
        v.literal("number")
      )
    ),
    options: v.optional(
      v.array(
        v.object({
          label: v.string(),
          labelEs: v.string(),
          priceModifier: v.number(),
        })
      )
    ),
    min: v.optional(v.number()),
    max: v.optional(v.number()),
    step: v.optional(v.number()),
    isRequired: v.optional(v.boolean()),
    displayOrder: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);

    const { fieldId, ...updates } = args;

    const field = await ctx.db.get(fieldId);
    if (!field) {
      throw new Error("Field not found");
    }

    // Build update object with only defined values
    const validUpdates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        validUpdates[key] = value;
      }
    }

    await ctx.db.patch(fieldId, validUpdates);

    return { success: true };
  },
});

// Delete a product field (admin only)
export const removeField = mutation({
  args: {
    fieldId: v.id("productFields"),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);

    const field = await ctx.db.get(args.fieldId);
    if (!field) {
      throw new Error("Field not found");
    }

    await ctx.db.delete(args.fieldId);

    return { success: true };
  },
});

// Reorder product fields (admin only)
export const reorderFields = mutation({
  args: {
    productId: v.id("products"),
    fieldIds: v.array(v.id("productFields")),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);

    // Update display order for each field
    for (let i = 0; i < args.fieldIds.length; i++) {
      await ctx.db.patch(args.fieldIds[i], {
        displayOrder: i,
      });
    }

    return { success: true };
  },
});
