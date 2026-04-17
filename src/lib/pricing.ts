export interface Pricing {
  glassPanelCost: number;
  spigotSatin: number;
  spigotMatt: number;
  fastenerWood: number;
  fastenerConcrete: number;
}

export interface PickPricesOptions {
  blackMatt: boolean;
  concreteScrew: boolean;
  heightFactor?: number;
}

export function pickPrices(
  pricing: Pricing,
  { blackMatt, concreteScrew, heightFactor = 1 }: PickPricesOptions
) {
  return {
    glassPanelCost: pricing.glassPanelCost * heightFactor,
    spigotsCost: blackMatt ? pricing.spigotMatt : pricing.spigotSatin,
    fastnerCost: concreteScrew
      ? pricing.fastenerConcrete
      : pricing.fastenerWood,
  };
}

export const GLASS_36_INCH_MULTIPLIER = 0.92;
