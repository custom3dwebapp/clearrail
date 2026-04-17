"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import type {
  ConnectorFinish,
  ConnectorOption,
  ConnectorPrice,
  ConnectorPricingData,
} from "./types";

function priceKey(optionId: string, finishId: string) {
  return `${optionId}:${finishId}`;
}

export default function ConnectorPricing() {
  const [finishes, setFinishes] = useState<ConnectorFinish[]>([]);
  const [options, setOptions] = useState<ConnectorOption[]>([]);
  const [priceMap, setPriceMap] = useState<Map<string, ConnectorPrice>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/connector-pricing", { cache: "no-store" });
      const payload: ConnectorPricingData | { error: string } = await res.json();
      if (!res.ok || "error" in payload) {
        throw new Error("error" in payload ? payload.error : "Failed to load");
      }
      setFinishes(payload.finishes);
      setOptions(payload.options);
      const map = new Map<string, ConnectorPrice>();
      for (const p of payload.prices) {
        map.set(priceKey(p.optionId, p.finishId), p);
      }
      setPriceMap(map);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function addFinish() {
    const name = window.prompt("New finish name (e.g. Satin Finish):");
    if (!name) return;
    const res = await fetch("/api/connector-finishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ display_name: name }),
    });
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      alert(payload.error || "Failed to add finish");
      return;
    }
    fetchAll();
  }

  async function addOption() {
    const name = window.prompt("New connector type (e.g. 180°):");
    if (!name) return;
    const res = await fetch("/api/connector-options", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ display_name: name }),
    });
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      alert(payload.error || "Failed to add option");
      return;
    }
    fetchAll();
  }

  async function deleteFinish(finish: ConnectorFinish) {
    if (!window.confirm(`Delete "${finish.display_name}" and all its prices?`)) return;
    const res = await fetch(`/api/connector-finishes?id=${finish.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      alert(payload.error || "Failed to delete");
      return;
    }
    fetchAll();
  }

  async function deleteOption(option: ConnectorOption) {
    if (!window.confirm(`Delete "${option.display_name}" and all its prices?`)) return;
    const res = await fetch(`/api/connector-options?id=${option.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      alert(payload.error || "Failed to delete");
      return;
    }
    fetchAll();
  }

  async function savePrice(optionId: string, finishId: string, rawValue: string) {
    const price = Number(rawValue);
    if (Number.isNaN(price)) return;

    const existing = priceMap.get(priceKey(optionId, finishId));
    const body = existing
      ? { id: existing.id, optionId, finishId, price }
      : { optionId, finishId, price };

    const res = await fetch("/api/connector-pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      alert(payload.error || "Failed to save price");
      return;
    }
    fetchAll();
  }

  return (
    <div className="mb-6 border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Connector Type Pricing</h2>
        <div className="flex gap-2">
          <button
            className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
            onClick={addOption}
          >
            <Plus className="w-4 h-4" />
            Add Connector Type
          </button>
          <button
            className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            onClick={addFinish}
          >
            <Plus className="w-4 h-4" />
            Add Finish
          </button>
        </div>
      </div>

      {error && (
        <div className="px-6 py-3 bg-red-50 border-b border-red-200 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-gray-400">Loading...</div>
      ) : options.length === 0 && finishes.length === 0 ? (
        <div className="py-12 text-center text-gray-400">
          No connectors or finishes yet. Start by adding one.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider sticky left-0 bg-gray-50 z-10">
                  Connector Type
                </th>
                {finishes.map((finish) => (
                  <th
                    key={finish.id}
                    className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider min-w-[160px]"
                  >
                    <div className="flex items-center gap-2">
                      <span>{finish.display_name}</span>
                      <button
                        className="p-1 rounded hover:bg-red-50 transition-colors"
                        onClick={() => deleteFinish(finish)}
                        title="Delete finish"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {options.map((option) => (
                <tr key={option.id} className="bg-white hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4 text-gray-900 font-medium sticky left-0 bg-white z-10">
                    <div className="flex items-center gap-2">
                      <span>{option.display_name}</span>
                      <button
                        className="p-1 rounded hover:bg-red-50 transition-colors"
                        onClick={() => deleteOption(option)}
                        title="Delete connector type"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    </div>
                  </td>
                  {finishes.map((finish) => {
                    const price = priceMap.get(priceKey(option.id, finish.id));
                    return (
                      <td key={finish.id} className="py-2 px-4">
                        <PriceCell
                          initialValue={price ? String(price.price) : ""}
                          onSave={(value) => savePrice(option.id, finish.id, value)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PriceCell({
  initialValue,
  onSave,
}: {
  initialValue: string;
  onSave: (value: string) => void;
}) {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const commit = () => {
    if (value !== initialValue) {
      onSave(value);
    }
  };

  return (
    <input
      type="number"
      step="0.01"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          (e.target as HTMLInputElement).blur();
        }
      }}
      placeholder="—"
      className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
    />
  );
}
