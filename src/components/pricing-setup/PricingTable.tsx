"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import type { PricingItem } from "./types";

interface PricingTableProps {
  title: string;
  tag: string;
  items: PricingItem[];
  loading: boolean;
  onEdit: (item: PricingItem) => void;
  onAdd: (tag: string) => void;
  onDelete: (item: PricingItem) => void;
}

export default function PricingTable({
  title,
  tag,
  items,
  loading,
  onEdit,
  onAdd,
  onDelete,
}: PricingTableProps) {
  return (
    <div className="mb-6 border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        <button
          className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
          onClick={() => onAdd(tag)}
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      <table className="w-full text-sm text-left table-fixed">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Item
            </th>
            <th className="py-3 px-2 text-xs font-semibold text-gray-600 uppercase tracking-wider w-20 text-right">
              Nos.
            </th>
            <th className="py-3 px-2 text-xs font-semibold text-gray-600 uppercase tracking-wider w-24 text-right">
              Cost ($)
            </th>
            <th className="py-3 px-2 text-xs font-semibold text-gray-600 uppercase tracking-wider w-20">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {loading ? (
            <tr>
              <td colSpan={4} className="py-8 text-center text-gray-400">
                Loading...
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-8 text-center text-gray-400">
                No items yet
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr key={item.id} className="bg-white hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4 text-gray-900 truncate" title={item.itemName}>
                  {item.itemName}
                </td>
                <td className="py-3 px-2 text-gray-600 text-right">{item.perGlassPanel}</td>
                <td className="py-3 px-2 text-gray-600 text-right">{item.cost}</td>
                <td className="py-3 px-2">
                  <div className="flex items-center gap-1">
                    <button
                      className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
                      onClick={() => onEdit(item)}
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4 text-gray-500" />
                    </button>
                    <button
                      className="p-1.5 rounded-md hover:bg-red-50 transition-colors"
                      onClick={() => onDelete(item)}
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
