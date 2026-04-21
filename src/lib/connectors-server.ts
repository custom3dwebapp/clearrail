import { unstable_noStore as noStore } from "next/cache";
import { supabaseServer } from "./supabaseServer";
import type { ConnectorData } from "./connectors";

const FINISH_TABLE = "connector-type-finish";
const OPTION_TABLE = "connector-type-option";
const PRICING_TABLE = "connector-type-pricing";
const FINISH_COL = "connector-type-finish";
const OPTION_COL = "connector-type-option";

export async function fetchConnectorData(): Promise<ConnectorData> {
  noStore();
  const [finishesRes, optionsRes, pricesRes] = await Promise.all([
    supabaseServer
      .from(FINISH_TABLE)
      .select("id, display_name")
      .order("created_at"),
    supabaseServer
      .from(OPTION_TABLE)
      .select("id, display_name")
      .order("created_at"),
    supabaseServer.from(PRICING_TABLE).select("*"),
  ]);

  if (finishesRes.error) throw new Error(finishesRes.error.message);
  if (optionsRes.error) throw new Error(optionsRes.error.message);
  if (pricesRes.error) throw new Error(pricesRes.error.message);

  return {
    finishes: finishesRes.data ?? [],
    options: optionsRes.data ?? [],
    prices: (pricesRes.data ?? []).map((row: Record<string, unknown>) => ({
      finishId: row[FINISH_COL] as string,
      optionId: row[OPTION_COL] as string,
      price: row.price as number,
    })),
  };
}
