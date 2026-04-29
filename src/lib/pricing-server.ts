import { fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import type { Pricing } from "./pricing";

const PRICING_LEGACY_IDS = {
  spigotSatin: 1,
  glassPanel: 2,
  fastenerWood: 3,
  spigotMatt: 4,
  fastenerConcrete: 5,
};

export async function fetchPricing(): Promise<Pricing> {
  const rows = await fetchQuery(api.pricing.byLegacyIds, {
    ids: Object.values(PRICING_LEGACY_IDS),
  });
  const byLegacy = (id: number) => {
    const row = rows.find((r) => r.legacyId === id);
    if (!row) throw new Error(`Pricing row legacyId=${id} missing`);
    return row.cost;
  };
  return {
    glassPanelCost: byLegacy(PRICING_LEGACY_IDS.glassPanel),
    spigotSatin: byLegacy(PRICING_LEGACY_IDS.spigotSatin),
    spigotMatt: byLegacy(PRICING_LEGACY_IDS.spigotMatt),
    fastenerWood: byLegacy(PRICING_LEGACY_IDS.fastenerWood),
    fastenerConcrete: byLegacy(PRICING_LEGACY_IDS.fastenerConcrete),
  };
}
