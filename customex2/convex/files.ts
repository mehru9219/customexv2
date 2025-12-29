import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { assertAuthenticated } from "./auth";

// Generate an upload URL for file uploads
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await assertAuthenticated(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

// Get a URL for a stored file
export const getUrl = query({
  args: {
    storageId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});

// Delete a file from storage (for cleanup)
export const deleteFile = mutation({
  args: {
    storageId: v.string(),
  },
  handler: async (ctx, args) => {
    await assertAuthenticated(ctx);
    await ctx.storage.delete(args.storageId);
  },
});
