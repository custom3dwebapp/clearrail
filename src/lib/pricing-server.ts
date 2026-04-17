import { unstable_noStore as noStore } from "next/cache";
import { supabaseServer } from "./supabaseServer";
import type { Pricing } from "./pricing";

const ROW_IDS = {
  spigotSatin: 1,
  glassPanel: 2,
  fastenerWood: 3,
  spigotMatt: 4,
  fastenerConcrete: 5,
};

interface PricingRow {
  id: number;
  cost: number;
}

export async function fetchPricing(): Promise<Pricing> {
  noStore();
  const { data, error } = await supabaseServer
    .from("clearrailpricing")
    .select("id, cost");

  if (error) throw new Error(`Pricing fetch failed: ${error.message}`);
  if (!data || data.length === 0) throw new Error("No pricing rows found");

  const rows = data as PricingRow[];
  const byId = (id: number) => {
    const row = rows.find((r) => r.id === id);
    if (!row) throw new Error(`Pricing row ${id} missing`);
    return row.cost;
  };

  return {
    glassPanelCost: byId(ROW_IDS.glassPanel),
    spigotSatin: byId(ROW_IDS.spigotSatin),
    spigotMatt: byId(ROW_IDS.spigotMatt),
    fastenerWood: byId(ROW_IDS.fastenerWood),
    fastenerConcrete: byId(ROW_IDS.fastenerConcrete),
  };
}
