"use client";

import { useState, useEffect, useCallback } from "react";
import PricingTable from "./PricingTable";
import PricingEditModal from "./PricingEditModal";
import ConnectorPricing from "./ConnectorPricing";
import { TAG_LABELS } from "./types";
import type { PricingItem, PricingFormData } from "./types";

function emptyForm(tag: string): PricingFormData {
  return {
    id: "",
    itemName: "",
    perGlassPanel: 0,
    cost: 0,
    tag,
  };
}

export default function PricingSetup() {
  const [pricing, setPricing] = useState<PricingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<PricingFormData>(emptyForm("spigot"));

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

  const openAdd = (tag: string) => {
    setEditForm(emptyForm(tag));
    setModalOpen(true);
  };

  const deleteItem = async (item: PricingItem) => {
    if (!window.confirm(`Delete "${item.itemName}"?`)) return;
    const res = await fetch(`/api/pricing?id=${item.id}`, { method: "DELETE" });
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      alert(payload.error || "Failed to delete");
      return;
    }
    fetchPricing();
  };

  const itemsByTag = (tag: string) =>
    pricing.filter((item) => item.tag === tag);

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <PricingTable
          title={TAG_LABELS.spigot}
          tag="spigot"
          items={itemsByTag("spigot")}
          loading={loading}
          onEdit={openEdit}
          onAdd={openAdd}
          onDelete={deleteItem}
        />
        <PricingTable
          title={TAG_LABELS.screw}
          tag="screw"
          items={itemsByTag("screw")}
          loading={loading}
          onEdit={openEdit}
          onAdd={openAdd}
          onDelete={deleteItem}
        />
      </div>

      <PricingTable
        title={TAG_LABELS.panel}
        tag="panel"
        items={itemsByTag("panel")}
        loading={loading}
        onEdit={openEdit}
        onAdd={openAdd}
        onDelete={deleteItem}
      />

      <ConnectorPricing />

      {modalOpen && (
        <PricingEditModal
          initialData={editForm}
          onClose={() => setModalOpen(false)}
          onSaved={fetchPricing}
        />
      )}
    </div>
  );
}
