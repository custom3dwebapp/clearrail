import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { requireRole } from "./users";

const supabaseRowsValidator = v.object({
  clearrailpricing: v.array(
    v.object({
      id: v.number(),
      created_at: v.string(),
      itemName: v.string(),
      cost: v.number(),
      perGlassPanel: v.number(),
      tag: v.string(),
    }),
  ),
  connectorTypeFinish: v.array(
    v.object({
      id: v.string(),
      created_at: v.string(),
      display_name: v.string(),
    }),
  ),
  connectorTypeOption: v.array(
    v.object({
      id: v.string(),
      created_at: v.string(),
      display_name: v.string(),
    }),
  ),
  connectorTypePricing: v.array(
    v.object({
      id: v.string(),
      created_at: v.string(),
      finishLegacyId: v.string(),
      optionLegacyId: v.string(),
      price: v.number(),
    }),
  ),
  customerInformation: v.array(
    v.object({
      id: v.number(),
      created_at: v.string(),
      email: v.string(),
      sizes: v.array(v.number()),
      matt_option: v.union(v.boolean(), v.null()),
      screw_option: v.union(v.boolean(), v.null()),
    }),
  ),
});

export const importFromSupabase = mutation({
  args: {
    data: supabaseRowsValidator,
    wipeFirst: v.optional(v.boolean()),
  },
  handler: async (ctx, { data, wipeFirst }) => {
    await requireRole(ctx, ["admin"]);
    if (wipeFirst) {
      for (const table of [
        "connectorTypePricing",
        "connectorTypeFinish",
        "connectorTypeOption",
        "clearrailpricing",
        "customerInformation",
      ] as const) {
        const rows = await ctx.db.query(table).collect();
        await Promise.all(rows.map((r) => ctx.db.delete(r._id)));
      }
    }

    for (const r of data.clearrailpricing) {
      await ctx.db.insert("clearrailpricing", {
        legacyId: r.id,
        itemName: r.itemName,
        cost: r.cost,
        perGlassPanel: r.perGlassPanel,
        tag: r.tag,
        createdAt: new Date(r.created_at).getTime(),
      });
    }

    const finishMap = new Map<string, Id<"connectorTypeFinish">>();
    for (const r of data.connectorTypeFinish) {
      const id = await ctx.db.insert("connectorTypeFinish", {
        legacyId: r.id,
        displayName: r.display_name,
        createdAt: new Date(r.created_at).getTime(),
      });
      finishMap.set(r.id, id);
    }

    const optionMap = new Map<string, Id<"connectorTypeOption">>();
    for (const r of data.connectorTypeOption) {
      const id = await ctx.db.insert("connectorTypeOption", {
        legacyId: r.id,
        displayName: r.display_name,
        createdAt: new Date(r.created_at).getTime(),
      });
      optionMap.set(r.id, id);
    }

    for (const r of data.connectorTypePricing) {
      const finishId = finishMap.get(r.finishLegacyId);
      const optionId = optionMap.get(r.optionLegacyId);
      if (!finishId || !optionId) {
        throw new Error(
          `Missing FK for pricing row ${r.id}: finish=${r.finishLegacyId}, option=${r.optionLegacyId}`,
        );
      }
      await ctx.db.insert("connectorTypePricing", {
        legacyId: r.id,
        finishId,
        optionId,
        price: r.price,
        createdAt: new Date(r.created_at).getTime(),
      });
    }

    for (const r of data.customerInformation) {
      await ctx.db.insert("customerInformation", {
        legacyId: r.id,
        email: r.email,
        sizes: r.sizes,
        matt_option: r.matt_option,
        screw_option: r.screw_option,
        createdAt: new Date(r.created_at).getTime(),
      });
    }

    return {
      pricing: data.clearrailpricing.length,
      finishes: data.connectorTypeFinish.length,
      options: data.connectorTypeOption.length,
      connectorPricing: data.connectorTypePricing.length,
      customers: data.customerInformation.length,
    };
  },
});
