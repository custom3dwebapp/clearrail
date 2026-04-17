import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { PRICING, PRICING_ROW_IDS } from "./constants";

export interface PricingValues {
  glassPanelCost: number;
  spigotsCost: number;
  fastnerCost: number;
}

export interface PricingOptions {
  blackMatt: boolean;
  concreteScrew: boolean;
  heightFactor?: number;
}

export function initialPricing({
  blackMatt,
  concreteScrew,
  heightFactor = 1,
}: PricingOptions): PricingValues {
  return {
    glassPanelCost: (42 * PRICING.glassPanelCostPerSqIn * heightFactor) / 144,
    spigotsCost: blackMatt ? PRICING.spigotMatt : PRICING.spigotSatin,
    fastnerCost: concreteScrew ? PRICING.fastenerConcrete : PRICING.fastenerWood,
  };
}

export async function fetchPricing({
  blackMatt,
  concreteScrew,
  heightFactor = 1,
}: PricingOptions): Promise<PricingValues | null> {
  const { data } = await supabase.from("clearrailpricing").select("*");
  if (!data || data.length === 0) return null;
  const rows = data as Array<{ id: number; cost: number }>;
  const byId = (id: number) => rows.filter((r) => r.id === id)[0]?.cost;

  const glass = byId(PRICING_ROW_IDS.glassPanel);
  const spigot = byId(
    blackMatt ? PRICING_ROW_IDS.spigotMatt : PRICING_ROW_IDS.spigotSatin
  );
  const fastener = byId(
    concreteScrew
      ? PRICING_ROW_IDS.fastenerConcrete
      : PRICING_ROW_IDS.fastenerWood
  );

  if (glass === undefined || spigot === undefined || fastener === undefined) {
    return null;
  }

  return {
    glassPanelCost: glass * heightFactor,
    spigotsCost: spigot,
    fastnerCost: fastener,
  };
}

export function usePricing(options: PricingOptions): PricingValues {
  const [pricing, setPricing] = useState<PricingValues>(() =>
    initialPricing(options)
  );

  useEffect(() => {
    fetchPricing(options).then((result) => {
      if (result) setPricing(result);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.blackMatt, options.concreteScrew, options.heightFactor]);

  return pricing;
}
