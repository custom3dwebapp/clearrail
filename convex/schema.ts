import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const roleValidator = v.union(
  v.literal("admin"),
  v.literal("developer"),
  v.literal("member"),
);

export default defineSchema({
  ...authTables,

  userProfiles: defineTable({
    userId: v.id("users"),
    role: roleValidator,
  }).index("by_userId", ["userId"]),

  clearrailpricing: defineTable({
    legacyId: v.number(),
    itemName: v.string(),
    cost: v.number(),
    perGlassPanel: v.number(),
    tag: v.string(),
    createdAt: v.number(),
  }).index("by_legacyId", ["legacyId"]),

  connectorTypeFinish: defineTable({
    legacyId: v.string(),
    displayName: v.string(),
    createdAt: v.number(),
  }).index("by_legacyId", ["legacyId"]),

  connectorTypeOption: defineTable({
    legacyId: v.string(),
    displayName: v.string(),
    createdAt: v.number(),
  }).index("by_legacyId", ["legacyId"]),

  connectorTypePricing: defineTable({
    legacyId: v.string(),
    finishId: v.id("connectorTypeFinish"),
    optionId: v.id("connectorTypeOption"),
    price: v.number(),
    createdAt: v.number(),
  })
    .index("by_finish_option", ["finishId", "optionId"])
    .index("by_legacyId", ["legacyId"]),

  customerInformation: defineTable({
    legacyId: v.number(),
    email: v.string(),
    sizes: v.array(v.number()),
    matt_option: v.union(v.boolean(), v.null()),
    screw_option: v.union(v.boolean(), v.null()),
    createdAt: v.number(),
  })
    .index("by_createdAt", ["createdAt"])
    .index("by_email", ["email"])
    .searchIndex("search_email", { searchField: "email" }),

  employeeCalculatorEntries: defineTable({
    ownerId: v.id("users"),
    createdByEmail: v.optional(v.string()),
    title: v.optional(v.string()),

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
    customerAddress: v.optional(
      v.object({
        street: v.optional(v.string()),
        apartment: v.optional(v.string()),
        city: v.optional(v.string()),
        province: v.optional(v.string()),
        postalCode: v.optional(v.string()),
      }),
    ),

    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_owner_updated", ["ownerId", "updatedAt"]),
});
