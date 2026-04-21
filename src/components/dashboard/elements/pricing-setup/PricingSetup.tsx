"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Calculator } from "lucide-react";
import PricingTable from "./PricingTable";
import PricingEditModal from "./PricingEditModal";
import ConnectorPricing from "./ConnectorPricing";
import { TAG_ORDER } from "./types";
import type { PricingItem, PricingFormData } from "./types";

export default function PricingSetup() {
  const [pricing, setPricing] = useState<PricingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<PricingFormData | null>(null);

  const fetchPricing = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/pricing", { cache: "no-store" });
      const payload = await res.json();
      if (res.ok) {
        setPricing((payload.data as PricingItem[]) ?? []);
      } else {
        console.error("Failed to load pricing:", payload.error);
      }
    } catch (err) {
      console.error("Failed to load pricing:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPricing();
  }, [fetchPricing]);

  const openEdit = (item: PricingItem) => {
    setEditForm({
      id: item.id,
      itemName: item.itemName,
      perGlassPanel: item.perGlassPanel,
      cost: item.cost,
      tag: item.tag ?? "",
    });
    setModalOpen(true);
  };

  // Sort items by tag order (spigot → screw → panel), then by name
  const sortedItems = [...pricing].sort((a, b) => {
    const aIdx = TAG_ORDER.indexOf(a.tag as (typeof TAG_ORDER)[number]);
    const bIdx = TAG_ORDER.indexOf(b.tag as (typeof TAG_ORDER)[number]);
    const aRank = aIdx === -1 ? TAG_ORDER.length : aIdx;
    const bRank = bIdx === -1 ? TAG_ORDER.length : bIdx;
    if (aRank !== bRank) return aRank - bRank;
    return a.itemName.localeCompare(b.itemName);
  });

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <div className="flex justify-end mb-6">
        <Link
          href="/dashboard/employee-calculator"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors shadow"
        >
          <Calculator className="w-4 h-4" />
          Employee Calculator
        </Link>
      </div>

      <PricingTable
        title="Clearrail Calculator Setup"
        items={sortedItems}
        loading={loading}
        onEdit={openEdit}
      />

      <ConnectorPricing />

      {modalOpen && editForm && (
        <PricingEditModal
          initialData={editForm}
          onClose={() => setModalOpen(false)}
          onSaved={fetchPricing}
        />
      )}
    </div>
  );
}
