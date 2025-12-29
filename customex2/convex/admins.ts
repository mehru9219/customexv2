import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { assertAdmin } from "./auth";

// Check if current user is an admin
export const isAdmin = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return false;

    const admin = await ctx.db
      .query("admins")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first();

    return admin !== null;
  },
});

// Get current user info including admin status
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const admin = await ctx.db
      .query("admins")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first();

    return {
      userId: identity.subject,
      email: identity.email ?? "",
      isAdmin: admin !== null,
    };
  },
});

// Add a new admin (can only be done by existing admin)
export const addAdmin = mutation({
  args: {
    userId: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);

    // Check if already an admin
    const existing = await ctx.db
      .query("admins")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (existing) {
      throw new Error("User is already an admin");
    }

    return await ctx.db.insert("admins", {
      userId: args.userId,
      email: args.email,
      createdAt: Date.now(),
    });
  },
});

// Remove an admin (can only be done by existing admin)
export const removeAdmin = mutation({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const currentUserId = await assertAdmin(ctx);

    // Cannot remove yourself
    if (currentUserId === args.userId) {
      throw new Error("Cannot remove yourself as admin");
    }

    const admin = await ctx.db
      .query("admins")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (!admin) {
      throw new Error("User is not an admin");
    }

    await ctx.db.delete(admin._id);
  },
});

// List all admins
export const listAdmins = query({
  args: {},
  handler: async (ctx) => {
    await assertAdmin(ctx);
    return await ctx.db.query("admins").collect();
  },
});
