import type { Id } from "../../../../../convex/_generated/dataModel";

export type PricingTag = "spigot" | "screw" | "panel";

export interface PricingItem {
  _id: Id<"clearrailpricing">;
  legacyId: number;
  itemName: string;
  cost: number;
  perGlassPanel: number;
  tag: string;
}

export interface PricingFormData {
  _id?: Id<"clearrailpricing">;
  legacyId?: number;
  itemName: string;
  perGlassPanel: number;
  cost: number;
  tag: string;
}

export const TAG_LABELS: Record<string, string> = {
  spigot: "Spigots",
  screw: "Screws",
  panel: "Glass Panels",
};

export const TAG_ORDER: PricingTag[] = ["spigot", "screw", "panel"];

export interface ConnectorFinish {
  id: Id<"connectorTypeFinish">;
  displayName: string;
}

export interface ConnectorOption {
  id: Id<"connectorTypeOption">;
  displayName: string;
}

export interface ConnectorPrice {
  id: Id<"connectorTypePricing">;
  finishId: Id<"connectorTypeFinish">;
  optionId: Id<"connectorTypeOption">;
  price: number;
}

export interface ConnectorPricingData {
  finishes: ConnectorFinish[];
  options: ConnectorOption[];
  prices: ConnectorPrice[];
}
