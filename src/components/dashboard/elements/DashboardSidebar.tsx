"use client";

import Link from "next/link";
import { DollarSign, FileText, Calculator, ClipboardList } from "lucide-react";

export type DashboardTab = "pricing" | "quotes" | "employeeEntries";

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
}

const TABS: { id: DashboardTab; label: string; icon: typeof DollarSign }[] = [
  { id: "pricing", label: "Pricing", icon: DollarSign },
  { id: "quotes", label: "Quotes", icon: FileText },
  { id: "employeeEntries", label: "Employee Entries", icon: ClipboardList },
];

export default function DashboardSidebar({
  activeTab,
  onTabChange,
}: DashboardSidebarProps) {
  return (
    <aside className="w-56 shrink-0 border-r border-gray-200 bg-white sticky top-[64px] self-start h-[calc(100vh-64px)] overflow-y-auto">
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

        <Link
          href="/dashboard/employee-calculator"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <Calculator className="w-4 h-4" />
          New Calculator
        </Link>
      </nav>
    </aside>
  );
}
