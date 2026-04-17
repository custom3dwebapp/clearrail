"use client";

import { Pencil, Plus } from "lucide-react";
import type { PricingItem } from "./types";

interface PricingTableProps {
  pricing: PricingItem[] | null;
  loading: boolean;
  onEdit: (item: PricingItem) => void;
  onAdd: () => void;
}

export default function PricingTable({
  pricing,
  loading,
  onEdit,
  onAdd,
}: PricingTableProps) {
  return (
    <div className="mb-10 border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="px-6 py-4 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">
          Clearrail Calculator Setup
        </h1>
      </div>

      <table className="w-full text-sm text-left">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Item
            </th>
            <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Nos. per Glass Panel
            </th>
            <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Cost ($)
            </th>
            <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Edit
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {loading ? (
            <tr>
              <td colSpan={4} className="py-12 text-center text-gray-400">
                Loading...
              </td>
            </tr>
          ) : !pricing || pricing.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-12 text-center text-gray-400">
                No items yet
              </td>
            </tr>
          ) : (
            pricing.map((item) => (
              <tr
                key={item.id}
                className="bg-white hover:bg-gray-50 transition-colors"
              >
                <td className="py-3 px-4 text-gray-900">{item.itemName}</td>
                <td className="py-3 px-4 text-gray-600">{item.perGlassPanel}</td>
                <td className="py-3 px-4 text-gray-600">{item.cost}</td>
                <td className="py-3 px-4">
                  <button
                    className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
                    onClick={() => onEdit(item)}
                  >
                    <Pencil className="w-4 h-4 text-gray-500" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="px-6 py-4 border-t border-gray-200 flex justify-center">
        <button
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          onClick={onAdd}
        >
          <Plus className="w-4 h-4" />
          Add New Item
        </button>
      </div>
    </div>
  );
}
