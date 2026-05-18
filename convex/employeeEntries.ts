import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireRole, getCurrentUserWithProfile } from "./users";

const ALLOWED_ROLES = ["admin", "developer", "member"] as const;

const customerAddressValidator = v.object({
  street: v.optional(v.string()),
  apartment: v.optional(v.string()),
  city: v.optional(v.string()),
  province: v.optional(v.string()),
  postalCode: v.optional(v.string()),
});

export const create = mutation({
  args: {
    numberOfSides: v.number(),
    sidesLength: v.array(v.number()),
    northAngles: v.array(v.number()),
    isUnitFt: v.boolean(),
    isglassHeight42: v.boolean(),
    distanceFromGP: v.number(),
    email: v.string(),
    blackMattOption: v.boolean(),
    screwType: v.boolean(),
    connectorSelection: v.any(),
    annotations: v.any(),
    drawingGenerated: v.boolean(),
    drawingData: v.optional(v.any()),
    quoteGenerated: v.optional(v.boolean()),
    quoteTotal: v.optional(v.number()),
    customerName: v.optional(v.string()),
    customerPhone: v.optional(v.string()),
    customerEmail: v.optional(v.string()),
    customerAddress: v.optional(customerAddressValidator),
  },
  handler: async (ctx, args) => {
    const { user } = await requireRole(ctx, [...ALLOWED_ROLES]);
    const now = Date.now();
    return await ctx.db.insert("employeeCalculatorEntries", {
      ownerId: user._id,
      createdByEmail: user.email,
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const getById = query({
  args: { id: v.id("employeeCalculatorEntries") },
  handler: async (ctx, { id }) => {
    const auth = await getCurrentUserWithProfile(ctx);
    if (!auth) return null;
    const entry = await ctx.db.get(id);
    if (!entry) return null;
    if (entry.ownerId !== auth.user._id && auth.profile?.role !== "admin") {
      return null;
    }
    return entry;
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const auth = await getCurrentUserWithProfile(ctx);
    if (!auth) return [];
    return await ctx.db
      .query("employeeCalculatorEntries")
      .withIndex("by_owner_updated", (q) => q.eq("ownerId", auth.user._id))
      .order("desc")
      .collect();
  },
});

export const update = mutation({
  args: {
    id: v.id("employeeCalculatorEntries"),
    patch: v.object({
      title: v.optional(v.string()),
      numberOfSides: v.optional(v.number()),
      sidesLength: v.optional(v.array(v.number())),
      northAngles: v.optional(v.array(v.number())),
      isUnitFt: v.optional(v.boolean()),
      isglassHeight42: v.optional(v.boolean()),
      distanceFromGP: v.optional(v.number()),
      email: v.optional(v.string()),
      blackMattOption: v.optional(v.boolean()),
      screwType: v.optional(v.boolean()),
      connectorSelection: v.optional(v.any()),
      annotations: v.optional(v.any()),
      drawingGenerated: v.optional(v.boolean()),
      drawingData: v.optional(v.any()),
      quoteGenerated: v.optional(v.boolean()),
      quoteTotal: v.optional(v.number()),
      customerName: v.optional(v.string()),
      customerPhone: v.optional(v.string()),
      customerEmail: v.optional(v.string()),
      customerAddress: v.optional(customerAddressValidator),
    }),
  },
  handler: async (ctx, { id, patch }) => {
    const { user, profile } = await requireRole(ctx, [...ALLOWED_ROLES]);
    const entry = await ctx.db.get(id);
    if (!entry) throw new Error("Entry not found");
    if (entry.ownerId !== user._id && profile.role !== "admin") {
      throw new Error("Forbidden");
    }
    await ctx.db.patch(id, { ...patch, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { id: v.id("employeeCalculatorEntries") },
  handler: async (ctx, { id }) => {
    const { user, profile } = await requireRole(ctx, [...ALLOWED_ROLES]);
    const entry = await ctx.db.get(id);
    if (!entry) return;
    if (entry.ownerId !== user._id && profile.role !== "admin") {
      throw new Error("Forbidden");
    }
    await ctx.db.delete(id);
  },
});
