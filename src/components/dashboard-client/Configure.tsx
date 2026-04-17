"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import EmailPage from "../EmailPage";
import { Pencil, Plus, X, Save } from "lucide-react";

interface EditFormData {
  id: string | number;
  itemName: string;
  perGlassPanel: number;
  cost: number;
}

interface EditBlockProps {
  editForm: EditFormData;
  setEditForm: (value: EditFormData) => void;
  setEditFormPopup: React.Dispatch<React.SetStateAction<boolean>>;
  setRefreshToken: React.Dispatch<React.SetStateAction<boolean>>;
}

function EditBlock({
  editForm,
  setEditForm,
  setEditFormPopup,
  setRefreshToken,
}: EditBlockProps) {
  function changeItems(key: string, value: string | number) {
    setEditForm({ ...editForm, [key]: value });
  }

  async function SaveItems() {
    const { data } = await supabase
      .from("clearrailpricing")
      .insert([{ ...editForm }], { upsert: true });
    if (data) {
      setRefreshToken((state) => !state);
    }
    setEditFormPopup((state) => !state);
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="flex-1 bg-black bg-opacity-30"
        onClick={() => setEditFormPopup((state) => !state)}
      />
      <div className="w-full max-w-md bg-white shadow-xl p-6 overflow-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">Edit Item</h2>
          <button
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
            onClick={() => setEditFormPopup((state) => !state)}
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
              value={editForm.itemName || ""}
              onChange={(e) => changeItems("itemName", e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              No. per Glass Panel
            </label>
            <input
              type="number"
              value={editForm.perGlassPanel || 0}
              onChange={(e) => changeItems("perGlassPanel", e.target.value)}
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
              value={editForm.cost || 0}
              onChange={(e) => changeItems("cost", e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            className="w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            onClick={SaveItems}
          >
            <Save className="w-4 h-4" />
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

interface PricingItem {
  id: number;
  itemName: string;
  cost: number;
  perGlassPanel: number;
}

export default function Configure() {
  const [pricing, setPricing] = useState<PricingItem[] | null>(null);
  const [editFormPopup, setEditFormPopup] = useState(false);
  const [refreshToken, setRefreshToken] = useState(true);
  const [editForm, setEditForm] = useState<EditFormData>({
    id: "",
    itemName: "",
    perGlassPanel: 0,
    cost: 0,
  });

  useEffect(() => {
    async function fetchData() {
      const { data: clearrailpricing } = await supabase
        .from("clearrailpricing")
        .select("*")
        .order("itemName", { ascending: true });
      setPricing(clearrailpricing as PricingItem[] | null);
    }
    fetchData();
  }, [refreshToken]);

  function setEditFormItems(
    id: number,
    item: string,
    perGlassPanel: number,
    cost: number
  ) {
    setEditFormPopup((state) => !state);
    setEditForm({
      id: id,
      itemName: item,
      perGlassPanel: perGlassPanel,
      cost: cost,
    });
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <div className="flex justify-end gap-3 mb-6">
        <Link
          href="/dashboard/customer-calculator"
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
        >
          Calculator 1
        </Link>
        <Link
          href="/dashboard/employee-calculator"
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
        >
          Calculator 2
        </Link>
      </div>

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
          {pricing && (
            <tbody className="divide-y divide-gray-100">
              {pricing.map(({ id, itemName, cost, perGlassPanel }) => (
                <tr
                  key={id}
                  className="bg-white hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-4 text-gray-900">{itemName}</td>
                  <td className="py-3 px-4 text-gray-600">{perGlassPanel}</td>
                  <td className="py-3 px-4 text-gray-600">{cost}</td>
                  <td className="py-3 px-4">
                    <button
                      className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
                      onClick={() =>
                        setEditFormItems(id, itemName, perGlassPanel, cost)
                      }
                    >
                      <Pencil className="w-4 h-4 text-gray-500" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-center">
          <button
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            onClick={() => setEditFormPopup((state) => !state)}
          >
            <Plus className="w-4 h-4" />
            Add New Item
          </button>
        </div>
      </div>

      {editFormPopup && (
        <EditBlock
          editForm={editForm}
          setEditForm={setEditForm}
          setEditFormPopup={setEditFormPopup}
          setRefreshToken={setRefreshToken}
        />
      )}

      <EmailPage />
    </div>
  );
}
