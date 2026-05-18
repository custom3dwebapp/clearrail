"use client";

import { useState } from "react";
import { DollarSign, FileUser, File, Plus, CircleDollarSign } from "lucide-react";
import NewQuoteDialog, { type CustomerDraft } from "./NewQuoteDialog";

export type DashboardTab = "pricing" | "customerQuotes" | "officeQuotes";

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
}

const TABS: { id: DashboardTab; label: string; icon: typeof DollarSign }[] = [
  { id: "officeQuotes", label: "Office Quotes", icon: FileUser }, //not yet allowed on quote.clearrail.ca
  { id: "customerQuotes", label: "Customer Quotes", icon: File },
  { id: "pricing", label: "Pricing", icon: CircleDollarSign },
];

export default function DashboardSidebar({
  activeTab,
  onTabChange,
}: DashboardSidebarProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  function handleProceed(draft: CustomerDraft) {
    const params = new URLSearchParams();
    if (draft.name) params.set("customerName", draft.name);
    if (draft.phone) params.set("customerPhone", draft.phone);
    if (draft.email) params.set("customerEmail", draft.email);
    if (draft.street) params.set("street", draft.street);
    if (draft.apartment) params.set("apartment", draft.apartment);
    if (draft.city) params.set("city", draft.city);
    if (draft.province) params.set("province", draft.province);
    if (draft.postalCode) params.set("postalCode", draft.postalCode);
    const qs = params.toString();
    const href = qs
      ? `/dashboard/employee-calculator?${qs}`
      : `/dashboard/employee-calculator`;
    setDialogOpen(false);
    window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <aside className="w-56 shrink-0 border-r border-gray-200 bg-white sticky top-[64px] self-start h-[calc(100vh-64px)] overflow-y-auto">
      <NewQuoteDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onProceed={handleProceed}
      />
      <div className="p-3 ">
        <button
          onClick={() => setDialogOpen(true)}
          className="inline-flex w-full items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors shadow"
        >
          <Plus className="w-4 h-4" />
          New Quote
        </button>
      </div>
      <nav className="p-3 flex flex-col gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
