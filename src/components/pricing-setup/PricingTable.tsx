"use client";

import { Pencil } from "lucide-react";
import type { PricingItem } from "./types";
import { TAG_LABELS } from "./types";

interface PricingTableProps {
  title: string;
  items: PricingItem[];
  loading: boolean;
  onEdit: (item: PricingItem) => void;
}

function categoryLabel(tag: string | null) {
  if (!tag) return "—";
  return TAG_LABELS[tag] ?? tag;
}

export default function PricingTable({
  title,
  items,
  loading,
  onEdit,
}: PricingTableProps) {
  return (
    <div className="mb-6 border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      </div>

      <table className="w-full text-sm text-left table-fixed">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Item
            </th>
            <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider w-36">
              Category
            </th>
            <th className="py-3 px-2 text-xs font-semibold text-gray-600 uppercase tracking-wider w-44 text-right whitespace-nowrap">
              Nos. per Glass Panel
            </th>
            <th className="py-3 px-2 text-xs font-semibold text-gray-600 uppercase tracking-wider w-24 text-right">
              Cost ($)
            </th>
            <th className="py-3 px-2 text-xs font-semibold text-gray-600 uppercase tracking-wider w-20">
              Edit
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {loading ? (
            <tr>
              <td colSpan={5} className="py-8 text-center text-gray-400">
                Loading...
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-8 text-center text-gray-400">
                No items yet
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr key={item.id} className="bg-white hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4 text-gray-900 truncate" title={item.itemName}>
                  {item.itemName}
                </td>
                <td className="py-3 px-4 text-gray-600">
                  {categoryLabel(item.tag)}
                </td>
                <td className="py-3 px-2 text-gray-600 text-right">
                  {item.perGlassPanel}
                </td>
                <td className="py-3 px-2 text-gray-600 text-right">{item.cost}</td>
                <td className="py-3 px-2">
                  <button
                    className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
                    onClick={() => onEdit(item)}
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4 text-gray-500" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
