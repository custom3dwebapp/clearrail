"use client";

import { useEffect, useState } from "react";
import { Plug } from "lucide-react";
import type {
  ConnectorData,
  ConnectorSelection,
  ConnectorLineItem,
} from "@/lib/connectors";

interface Props {
  data: ConnectorData;
  onChange: (selection: ConnectorSelection) => void;
}

export default function ConnectorPicker({ data, onChange }: Props) {
  const [finishId, setFinishId] = useState(data.finishes[0]?.id ?? "");
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    const finish = data.finishes.find((f) => f.id === finishId);
    if (!finish) {
      onChange({
        finishId: "",
        finishName: "",
        items: [],
        totalQuantity: 0,
        totalCost: 0,
      });
      return;
    }

    const items: ConnectorLineItem[] = [];
    for (const opt of data.options) {
      const qty = quantities[opt.id] ?? 0;
      if (qty <= 0) continue;
      const price = data.prices.find(
        (p) => p.finishId === finishId && p.optionId === opt.id
      );
      items.push({
        optionId: opt.id,
        optionName: opt.display_name,
        quantity: qty,
        unitPrice: price?.price ?? 0,
      });
    }

    const totalQuantity = items.reduce((s, i) => s + i.quantity, 0);
    const totalCost = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);

    onChange({
      finishId,
      finishName: finish.display_name,
      items,
      totalQuantity,
      totalCost,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishId, quantities, data]);

  const setQty = (optId: string, v: string) => {
    const n = parseInt(v, 10);
    if (isNaN(n) || n < 0) {
      setQuantities((q) => ({ ...q, [optId]: 0 }));
      return;
    }
    setQuantities((q) => ({ ...q, [optId]: n }));
  };

  if (data.finishes.length === 0 || data.options.length === 0) {
    return (
      <div className="py-4 border-t border-[#DBDBDB] text-sm text-gray-500">
        No connector types configured in the dashboard yet.
      </div>
    );
  }

  return (
    <div className="py-4 flex flex-col gap-3 border-t border-[#DBDBDB]">
      <label className="text-md flex flex-row font-bold items-center">
        <Plug className="w-4 h-4 mr-2" />
        Connector Types (if applicable)
      </label>

      <select
        className="block w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={finishId}
        onChange={(e) => setFinishId(e.target.value)}
      >
        {data.finishes.map((f) => (
          <option key={f.id} value={f.id}>
            {f.display_name}
          </option>
        ))}
      </select>

      <div className="flex flex-col gap-1">
        {data.options.map((opt) => {
          const price = data.prices.find(
            (p) => p.finishId === finishId && p.optionId === opt.id
          );
          return (
            <div
              key={opt.id}
              className="flex items-center gap-2 py-1 text-sm"
            >
              <div className="flex-1">
                {opt.display_name}
                {price ? (
                  <span className="text-gray-400 ml-2">
                    ${price.price.toFixed(2)}
                  </span>
                ) : (
                  <span className="text-red-400 ml-2 text-xs italic">
                    no price set
                  </span>
                )}
              </div>
              <input
                type="number"
                min={0}
                value={quantities[opt.id] ?? ""}
                onChange={(e) => setQty(opt.id, e.target.value)}
                className="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
