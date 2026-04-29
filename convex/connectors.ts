import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireRole } from "./users";

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    const [finishes, options, prices] = await Promise.all([
      ctx.db.query("connectorTypeFinish").collect(),
      ctx.db.query("connectorTypeOption").collect(),
      ctx.db.query("connectorTypePricing").collect(),
    ]);
    finishes.sort((a, b) => a.createdAt - b.createdAt);
    options.sort((a, b) => a.createdAt - b.createdAt);
    return {
      finishes: finishes.map((f) => ({ id: f._id, displayName: f.displayName })),
      options: options.map((o) => ({ id: o._id, displayName: o.displayName })),
      prices: prices.map((p) => ({
        id: p._id,
        finishId: p.finishId,
        optionId: p.optionId,
        price: p.price,
      })),
    };
  },
});

export const createFinish = mutation({
  args: { displayName: v.string() },
  handler: async (ctx, { displayName }) => {
    await requireRole(ctx, ["admin", "developer"]);
    const id = await ctx.db.insert("connectorTypeFinish", {
      legacyId: crypto.randomUUID(),
      displayName,
      createdAt: Date.now(),
    });
    return id;
  },
});

export const deleteFinish = mutation({
  args: { id: v.id("connectorTypeFinish") },
  handler: async (ctx, { id }) => {
    await requireRole(ctx, ["admin", "developer"]);
    const prices = await ctx.db
      .query("connectorTypePricing")
      .filter((q) => q.eq(q.field("finishId"), id))
      .collect();
    await Promise.all(prices.map((p) => ctx.db.delete(p._id)));
    await ctx.db.delete(id);
  },
});

export const createOption = mutation({
  args: { displayName: v.string() },
  handler: async (ctx, { displayName }) => {
    await requireRole(ctx, ["admin", "developer"]);
    const id = await ctx.db.insert("connectorTypeOption", {
      legacyId: crypto.randomUUID(),
      displayName,
      createdAt: Date.now(),
    });
    return id;
  },
});

export const deleteOption = mutation({
  args: { id: v.id("connectorTypeOption") },
  handler: async (ctx, { id }) => {
    await requireRole(ctx, ["admin", "developer"]);
    const prices = await ctx.db
      .query("connectorTypePricing")
      .filter((q) => q.eq(q.field("optionId"), id))
      .collect();
    await Promise.all(prices.map((p) => ctx.db.delete(p._id)));
    await ctx.db.delete(id);
  },
});

export const upsertPrice = mutation({
  args: {
    id: v.optional(v.id("connectorTypePricing")),
    finishId: v.id("connectorTypeFinish"),
    optionId: v.id("connectorTypeOption"),
    price: v.number(),
  },
  handler: async (ctx, { id, finishId, optionId, price }) => {
    await requireRole(ctx, ["admin", "developer"]);
    if (id) {
      await ctx.db.patch(id, { finishId, optionId, price });
      return id;
    }
    return await ctx.db.insert("connectorTypePricing", {
      legacyId: crypto.randomUUID(),
      finishId,
      optionId,
      price,
      createdAt: Date.now(),
    });
  },
});

export const deletePrice = mutation({
  args: { id: v.id("connectorTypePricing") },
  handler: async (ctx, { id }) => {
    await requireRole(ctx, ["admin", "developer"]);
    await ctx.db.delete(id);
  },
});
