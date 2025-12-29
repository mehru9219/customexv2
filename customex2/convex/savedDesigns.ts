import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { assertAuthenticated } from "./auth";

const MAX_DESIGNS_PER_USER = 50;

// Validators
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

// List all saved designs for the current user
export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return [];
    }

    const designs = await ctx.db
      .query("savedDesigns")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect();

    // Enrich with product data
    const enrichedDesigns = await Promise.all(
      designs.map(async (design) => {
        const product = await ctx.db.get(design.productId);
        return {
          ...design,
          product: product
            ? {
                _id: product._id,
                name: product.name,
                nameEs: product.nameEs,
                type: product.type,
                basePrice: product.basePrice,
                images: product.images,
                isActive: product.isActive,
              }
            : null,
        };
      })
    );

    // Sort by creation date (newest first)
    return enrichedDesigns.sort((a, b) => b.createdAt - a.createdAt);
  },
});

// Create a new saved design
export const create = mutation({
  args: {
    productId: v.id("products"),
    name: v.string(),
    selectedFields: v.array(selectedFieldValidator),
    customization: v.optional(customizationValidator),
  },
  handler: async (ctx, args) => {
    const userId = await assertAuthenticated(ctx);

    // Validate name length
    if (args.name.length > 100) {
      throw new Error("Design name must be less than 100 characters");
    }

    // Check user hasn't exceeded design limit
    const existingDesigns = await ctx.db
      .query("savedDesigns")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (existingDesigns.length >= MAX_DESIGNS_PER_USER) {
      throw new Error(
        `You can save up to ${MAX_DESIGNS_PER_USER} designs. Please delete some to save more.`
      );
    }

    // Verify product exists
    const product = await ctx.db.get(args.productId);
    if (!product) {
      throw new Error("Product not found");
    }

    // Calculate total price
    const modifiersTotal = args.selectedFields.reduce(
      (sum, field) => sum + field.priceModifier,
      0
    );
    const totalPrice = product.basePrice + modifiersTotal;

    const now = Date.now();
    const designId = await ctx.db.insert("savedDesigns", {
      userId,
      productId: args.productId,
      name: args.name,
      selectedFields: args.selectedFields,
      customization: args.customization,
      totalPrice,
      createdAt: now,
      updatedAt: now,
    });

    return { designId };
  },
});

// Rename a saved design
export const rename = mutation({
  args: {
    designId: v.id("savedDesigns"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await assertAuthenticated(ctx);

    // Validate name length
    if (args.name.length > 100) {
      throw new Error("Design name must be less than 100 characters");
    }

    const design = await ctx.db.get(args.designId);
    if (!design) {
      throw new Error("Design not found");
    }
    if (design.userId !== userId) {
      throw new Error("Unauthorized: You don't own this design");
    }

    await ctx.db.patch(args.designId, {
      name: args.name,
      updatedAt: Date.now(),
    });

    return { success: true };
  },
});

// Duplicate a saved design
export const duplicate = mutation({
  args: {
    designId: v.id("savedDesigns"),
  },
  handler: async (ctx, args) => {
    const userId = await assertAuthenticated(ctx);

    const design = await ctx.db.get(args.designId);
    if (!design) {
      throw new Error("Design not found");
    }
    if (design.userId !== userId) {
      throw new Error("Unauthorized: You don't own this design");
    }

    // Check user hasn't exceeded design limit
    const existingDesigns = await ctx.db
      .query("savedDesigns")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (existingDesigns.length >= MAX_DESIGNS_PER_USER) {
      throw new Error(
        `You can save up to ${MAX_DESIGNS_PER_USER} designs. Please delete some to duplicate.`
      );
    }

    const now = Date.now();
    const newDesignId = await ctx.db.insert("savedDesigns", {
      userId,
      productId: design.productId,
      name: `${design.name} (Copy)`,
      selectedFields: design.selectedFields,
      customization: design.customization,
      totalPrice: design.totalPrice,
      createdAt: now,
      updatedAt: now,
    });

    return { newDesignId };
  },
});

// Delete a saved design
export const remove = mutation({
  args: {
    designId: v.id("savedDesigns"),
  },
  handler: async (ctx, args) => {
    const userId = await assertAuthenticated(ctx);

    const design = await ctx.db.get(args.designId);
    if (!design) {
      throw new Error("Design not found");
    }
    if (design.userId !== userId) {
      throw new Error("Unauthorized: You don't own this design");
    }

    await ctx.db.delete(args.designId);

    return { success: true };
  },
});

// Get a single design by ID
export const getById = query({
  args: {
    designId: v.id("savedDesigns"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    const design = await ctx.db.get(args.designId);
    if (!design || design.userId !== identity.subject) {
      return null;
    }

    const product = await ctx.db.get(design.productId);

    return {
      ...design,
      product: product
        ? {
            _id: product._id,
            name: product.name,
            nameEs: product.nameEs,
            type: product.type,
            basePrice: product.basePrice,
            images: product.images,
            isActive: product.isActive,
          }
        : null,
    };
  },
});

// Add saved design to cart
export const addToCart = mutation({
  args: {
    designId: v.id("savedDesigns"),
    quantity: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await assertAuthenticated(ctx);

    const design = await ctx.db.get(args.designId);
    if (!design) {
      throw new Error("Design not found");
    }
    if (design.userId !== userId) {
      throw new Error("Unauthorized: You don't own this design");
    }

    // Validate product still exists and is active
    const product = await ctx.db.get(design.productId);
    if (!product) {
      throw new Error("Product no longer exists");
    }
    if (!product.isActive) {
      throw new Error("Product is no longer available");
    }

    const quantity = args.quantity ?? 1;
    if (quantity < 1 || quantity > 100) {
      throw new Error("Quantity must be between 1 and 100");
    }

    // Create cart item from saved design
    const cartItemId = await ctx.db.insert("cartItems", {
      userId,
      productId: design.productId,
      quantity,
      selectedFields: design.selectedFields,
      customization: design.customization,
      createdAt: Date.now(),
    });

    return { cartItemId };
  },
});
