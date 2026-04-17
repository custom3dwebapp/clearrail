export interface PricingItem {
  id: number;
  itemName: string;
  cost: number;
  perGlassPanel: number;
}

export interface PricingFormData {
  id: string | number;
  itemName: string;
  perGlassPanel: number;
  cost: number;
}
