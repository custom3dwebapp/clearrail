"use client";

import { useState } from "react";
import { X, Save } from "lucide-react";
import type { PricingFormData } from "./types";
import { TAG_LABELS } from "./types";

interface PricingEditModalProps {
  initialData: PricingFormData;
  onClose: () => void;
  onSaved: () => void;
}

export default function PricingEditModal({
  initialData,
  onClose,
  onSaved,
}: PricingEditModalProps) {
  const [formData, setFormData] = useState<PricingFormData>(initialData);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateField(key: keyof PricingFormData, value: string | number) {
    setFormData({ ...formData, [key]: value });
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.error || "Failed to save");
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  const sectionLabel = TAG_LABELS[formData.tag] ?? formData.tag ?? "Item";
  const isEdit = Boolean(initialData.id);

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black bg-opacity-30" onClick={onClose} />
      <div className="w-full max-w-md bg-white shadow-xl p-6 overflow-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            {isEdit ? `Edit ${sectionLabel} Item` : `Add ${sectionLabel} Item`}
          </h2>
          <button
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
            onClick={onClose}
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Item Name
            </label>
            <input
              type="text"
              value={formData.itemName || ""}
              onChange={(e) => updateField("itemName", e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              No. per Glass Panel
            </label>
            <input
              type="number"
              value={formData.perGlassPanel || 0}
              onChange={(e) => updateField("perGlassPanel", Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Item Cost ($)
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.cost || 0}
              onChange={(e) => updateField("cost", Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-2">
              {error}
            </div>
          )}

          <button
            className="w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            onClick={save}
            disabled={saving}
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
