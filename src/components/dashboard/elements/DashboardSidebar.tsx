"use client";

import Link from "next/link";
import { DollarSign, FileUser, File, Plus, CircleDollarSign } from "lucide-react";

export type DashboardTab = "pricing" | "quotes" | "employeeEntries";

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
}

const TABS: { id: DashboardTab; label: string; icon: typeof DollarSign }[] = [
  { id: "pricing", label: "Pricing", icon: CircleDollarSign },
  { id: "quotes", label: "Customer Quotes", icon: File },
  { id: "employeeEntries", label: "Employee Quotes", icon: FileUser },
];

export default function DashboardSidebar({
  activeTab,
  onTabChange,
}: DashboardSidebarProps) {
  return (
    <aside className="w-56 shrink-0 border-r border-gray-200 bg-white sticky top-[64px] self-start h-[calc(100vh-64px)] overflow-y-auto">
      <div className="p-3 ">
        <Link
          href="/dashboard/employee-calculator"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors shadow"
        >
          <Plus className="w-4 h-4" />
          New Quote
        </Link>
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
