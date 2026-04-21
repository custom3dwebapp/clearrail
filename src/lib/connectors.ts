export interface ConnectorFinish {
  id: string;
  display_name: string;
}

export interface ConnectorOption {
  id: string;
  display_name: string;
}

export interface ConnectorPrice {
  finishId: string;
  optionId: string;
  price: number;
}

export interface ConnectorData {
  finishes: ConnectorFinish[];
  options: ConnectorOption[];
  prices: ConnectorPrice[];
}

export interface ConnectorLineItem {
  optionId: string;
  optionName: string;
  quantity: number;
  unitPrice: number;
}

export interface ConnectorSelection {
  finishId: string;
  finishName: string;
  items: ConnectorLineItem[];
  totalQuantity: number;
  totalCost: number;
}

export const EMPTY_CONNECTOR_SELECTION: ConnectorSelection = {
  finishId: "",
  finishName: "",
  items: [],
  totalQuantity: 0,
  totalCost: 0,
};
