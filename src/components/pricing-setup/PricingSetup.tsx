"use client";

import { useState, useEffect, useCallback } from "react";
import EmailPage from "../EmailPage";
import CalculatorActions from "./CalculatorActions";
import PricingTable from "./PricingTable";
import PricingEditModal from "./PricingEditModal";
import type { PricingItem, PricingFormData } from "./types";

const EMPTY_FORM: PricingFormData = {
  id: "",
  itemName: "",
  perGlassPanel: 0,
  cost: 0,
};

export default function PricingSetup() {
  const [pricing, setPricing] = useState<PricingItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<PricingFormData>(EMPTY_FORM);

  const fetchPricing = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/pricing", { cache: "no-store" });
      const payload = await res.json();
      if (res.ok) {
        setPricing(payload.data as PricingItem[]);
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
    });
    setModalOpen(true);
  };

  const openAdd = () => {
    setEditForm(EMPTY_FORM);
    setModalOpen(true);
  };

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <CalculatorActions />

      <PricingTable
        pricing={pricing}
        loading={loading}
        onEdit={openEdit}
        onAdd={openAdd}
      />

      {modalOpen && (
        <PricingEditModal
          initialData={editForm}
          onClose={() => setModalOpen(false)}
          onSaved={fetchPricing}
        />
      )}

      <EmailPage />
    </div>
  );
}
