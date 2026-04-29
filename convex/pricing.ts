import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireRole } from "./users";

export const list = query({
  args: { tag: v.optional(v.string()) },
  handler: async (ctx, { tag }) => {
    const all = await ctx.db.query("clearrailpricing").collect();
    const filtered = tag ? all.filter((r) => r.tag === tag) : all;
    return filtered.sort((a, b) => a.itemName.localeCompare(b.itemName));
  },
});

export const byLegacyIds = query({
  args: { ids: v.array(v.number()) },
  handler: async (ctx, { ids }) => {
    const rows = await Promise.all(
      ids.map((id) =>
        ctx.db
          .query("clearrailpricing")
          .withIndex("by_legacyId", (q) => q.eq("legacyId", id))
          .unique(),
      ),
    );
    return rows.filter((r) => r !== null);
  },
});

export const upsert = mutation({
  args: {
    legacyId: v.optional(v.number()),
    itemName: v.string(),
    cost: v.number(),
    perGlassPanel: v.number(),
    tag: v.string(),
  },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["admin", "developer"]);
    const { legacyId, ...fields } = args;
    if (legacyId !== undefined) {
      const existing = await ctx.db
        .query("clearrailpricing")
        .withIndex("by_legacyId", (q) => q.eq("legacyId", legacyId))
        .unique();
      if (existing) {
        await ctx.db.patch(existing._id, fields);
        return existing._id;
      }
    }
    const nextLegacyId = legacyId ?? (await nextNumericLegacyId(ctx));
    return await ctx.db.insert("clearrailpricing", {
      ...fields,
      legacyId: nextLegacyId,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("clearrailpricing") },
  handler: async (ctx, { id }) => {
    await requireRole(ctx, ["admin", "developer"]);
    await ctx.db.delete(id);
  },
});

async function nextNumericLegacyId(ctx: {
  db: { query: (t: "clearrailpricing") => { collect: () => Promise<{ legacyId: number }[]> } };
}): Promise<number> {
  const all = await ctx.db.query("clearrailpricing").collect();
  return all.reduce((max, r) => Math.max(max, r.legacyId), 0) + 1;
}
