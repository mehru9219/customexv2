import { query } from "./_generated/server";
import { v } from "convex/values";

// Get all fields for a product, ordered by displayOrder
export const listByProduct = query({
  args: {
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    const fields = await ctx.db
      .query("productFields")
      .withIndex("by_product", (q) => q.eq("productId", args.productId))
      .collect();

    // Sort by display order
    fields.sort((a, b) => a.displayOrder - b.displayOrder);

    return fields;
  },
});
