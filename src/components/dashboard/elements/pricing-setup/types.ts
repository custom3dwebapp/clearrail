export type PricingTag = "spigot" | "screw" | "panel";

export interface PricingItem {
  id: number;
  itemName: string;
  cost: number;
  perGlassPanel: number;
  tag: string | null;
}

export interface PricingFormData {
  id: string | number;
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
  id: string;
  display_name: string;
}

export interface ConnectorOption {
  id: string;
  display_name: string;
}

export interface ConnectorPrice {
  id: string;
  finishId: string;
  optionId: string;
  price: number;
}

export interface ConnectorPricingData {
  finishes: ConnectorFinish[];
  options: ConnectorOption[];
  prices: ConnectorPrice[];
}
