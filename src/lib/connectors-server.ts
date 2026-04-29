import { fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import type { ConnectorData } from "./connectors";

export async function fetchConnectorData(): Promise<ConnectorData> {
  const data = await fetchQuery(api.connectors.listAll, {});
  return {
    finishes: data.finishes.map((f) => ({
      id: f.id,
      display_name: f.displayName,
    })),
    options: data.options.map((o) => ({
      id: o.id,
      display_name: o.displayName,
    })),
    prices: data.prices.map((p) => ({
      finishId: p.finishId,
      optionId: p.optionId,
      price: p.price,
    })),
  };
}
