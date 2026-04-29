import { v } from "convex/values";
import { query, mutation, QueryCtx, MutationCtx } from "./_generated/server";
import { auth } from "./auth";
import { Doc, Id } from "./_generated/dataModel";

type Role = "admin" | "developer" | "member";

export async function getCurrentUserWithProfile(
  ctx: QueryCtx | MutationCtx,
): Promise<{ user: Doc<"users">; profile: Doc<"userProfiles"> | null } | null> {
  const userId = await auth.getUserId(ctx);
  if (!userId) return null;
  const user = await ctx.db.get(userId);
  if (!user) return null;
  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .unique();
  return { user, profile };
}

export async function requireRole(
  ctx: QueryCtx | MutationCtx,
  allowed: Role[],
): Promise<{ user: Doc<"users">; profile: Doc<"userProfiles"> }> {
  const result = await getCurrentUserWithProfile(ctx);
  if (!result) throw new Error("Not authenticated");
  if (!result.profile) throw new Error("No role assigned");
  if (!allowed.includes(result.profile.role)) {
    throw new Error(`Forbidden: requires one of ${allowed.join(", ")}`);
  }
  return { user: result.user, profile: result.profile };
}

export const me = query({
  args: {},
  handler: async (ctx) => {
    const result = await getCurrentUserWithProfile(ctx);
    if (!result) return null;
    return {
      _id: result.user._id,
      email: result.user.email,
      role: result.profile?.role ?? null,
    };
  },
});

export const setRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(
      v.literal("admin"),
      v.literal("developer"),
      v.literal("member"),
    ),
  },
  handler: async (ctx, { userId, role }) => {
    await requireRole(ctx, ["admin"]);
    const existing = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { role });
    } else {
      await ctx.db.insert("userProfiles", { userId, role });
    }
  },
});
