import glassCalculator from "@/utils/glassCalculator";
import { TAX_RATE } from "@/lib/constants";
import { pickPrices, GLASS_36_INCH_MULTIPLIER, type Pricing } from "@/lib/pricing";
import type { ConnectorSelection } from "@/lib/connectors";

export type QuoteSideBreakdown = {
  sideLen: number;
  adjusted: number;
  panelLength: number;
  smallerPanels: number;
  largerPanels: number;
  numberOfPanels: number;
  numberOfSpigots: number;
  numberOfFasteners: number;
  panelCost: number;
  spigotCost: number;
  fastenerCost: number;
  sideTotal: number;
};

export type QuoteBreakdown = {
  perSide: QuoteSideBreakdown[];
  glassPanelCost: number;
  spigotsCost: number;
  fastnerCost: number;
  totalPanelCost: number;
  totalSpigotCost: number;
  totalFastnerCost: number;
  totalPanelNumbers: number;
  connectorCostTotal: number;
  subtotal: number;
  tax: number;
  grandTotal: number;
};

export type QuoteBreakdownInput = {
  pricing: Pricing;
  lengthOfSidesArray: number[][];
  blackMatt: boolean;
  concreteScrew: boolean;
  isglassHeight42: boolean;
  connectorSelection: ConnectorSelection;
};

export function computeQuoteBreakdown({
  pricing,
  lengthOfSidesArray,
  blackMatt,
  concreteScrew,
  isglassHeight42,
  connectorSelection,
}: QuoteBreakdownInput): QuoteBreakdown {
  const { glassPanelCost, spigotsCost, fastnerCost } = pickPrices(pricing, {
    blackMatt,
    concreteScrew,
    heightFactor: isglassHeight42 ? 1 : GLASS_36_INCH_MULTIPLIER,
  });

  const perSide: QuoteSideBreakdown[] = [];
  let totalPanelCost = 0;
  let totalSpigotCost = 0;
  let totalFastnerCost = 0;
  let totalPanelNumbers = 0;

  for (const side of lengthOfSidesArray ?? []) {
    const sideLen = side[0];
    const adjusted = side[side.length - 1];
    const [panelLength, smallerPanels, largerPanels, numberOfPanels] =
      glassCalculator(adjusted);
    const numberOfSpigots = numberOfPanels * 2;
    const numberOfFasteners = numberOfSpigots * 4;

    const panelCost = sideLen * glassPanelCost;
    const spigotCost = numberOfSpigots * spigotsCost;
    const fastenerCost = numberOfFasteners * fastnerCost;
    const sideTotal = panelCost + spigotCost + fastenerCost;

    totalPanelCost += panelCost;
    totalSpigotCost += spigotCost;
    totalFastnerCost += fastenerCost;
    totalPanelNumbers += numberOfPanels;

    perSide.push({
      sideLen,
      adjusted,
      panelLength,
      smallerPanels,
      largerPanels,
      numberOfPanels,
      numberOfSpigots,
      numberOfFasteners,
      panelCost,
      spigotCost,
      fastenerCost,
      sideTotal,
    });
  }

  const connectorCostTotal = connectorSelection.totalCost;
  const subtotal =
    totalPanelCost + totalSpigotCost + totalFastnerCost + connectorCostTotal;
  const tax = subtotal * TAX_RATE;
  const grandTotal = subtotal + tax;

  return {
    perSide,
    glassPanelCost,
    spigotsCost,
    fastnerCost,
    totalPanelCost,
    totalSpigotCost,
    totalFastnerCost,
    totalPanelNumbers,
    connectorCostTotal,
    subtotal,
    tax,
    grandTotal,
  };
}

export function computeQuoteGrandTotal(input: QuoteBreakdownInput): number {
  if (!input.lengthOfSidesArray || input.lengthOfSidesArray.length === 0) {
    return 0;
  }
  return computeQuoteBreakdown(input).grandTotal;
}
