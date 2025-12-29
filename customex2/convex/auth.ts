import { query, QueryCtx, MutationCtx } from "./_generated/server";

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
// Get current user info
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

// Helper function to assert user is authenticated
export async function assertAuthenticated(ctx: QueryCtx | MutationCtx): Promise<string> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Unauthorized: Please sign in");
  }
  return identity.subject;
}

// Helper function to assert user is admin
export async function assertAdmin(ctx: QueryCtx | MutationCtx): Promise<string> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Unauthorized: Please sign in");
  }

  const admin = await ctx.db
    .query("admins")
    .withIndex("by_user", (q) => q.eq("userId", identity.subject))
    .first();

  if (!admin) {
    throw new Error("Forbidden: Admin access required");
  }

  return identity.subject;
}
