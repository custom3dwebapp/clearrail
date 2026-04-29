import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireRole } from "./users";

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["admin", "developer", "member"]);
    return await ctx.db
      .query("customerInformation")
      .withIndex("by_createdAt")
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    email: v.string(),
    sizes: v.array(v.number()),
    matt_option: v.boolean(),
    screw_option: v.optional(v.union(v.boolean(), v.null())),
  },
  handler: async (ctx, args) => {
    const all = await ctx.db.query("customerInformation").collect();
    const nextLegacyId = all.reduce((m, r) => Math.max(m, r.legacyId), 0) + 1;
    return await ctx.db.insert("customerInformation", {
      legacyId: nextLegacyId,
      email: args.email,
      sizes: args.sizes,
      matt_option: args.matt_option,
      screw_option: args.screw_option ?? null,
      createdAt: Date.now(),
    });
  },
});
