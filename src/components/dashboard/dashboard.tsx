"use client";

import { useState } from "react";
import PricingSetup from "./elements/pricing-setup/PricingSetup";
import Auth from "./elements/Auth";
import DashboardHeader from "./elements/DashboardHeader";
import DashboardSidebar, { type DashboardTab } from "./elements/DashboardSidebar";
import QuotesView from "./elements/QuotesView";
import EmployeeEntriesView from "./elements/EmployeeEntriesView";
import { useAuthUser } from "@/lib/useAuthUser";
import type { Pricing } from "@/lib/pricing";

export default function DashboardClient({ pricing }: { pricing: Pricing }) {
  const user = useAuthUser();
  const [activeTab, setActiveTab] = useState<DashboardTab>("officeQuotes"); //officeQuotes

  if (!user) return <Auth />;

  return (
    <>
      <DashboardHeader />

      <div className="flex min-h-[calc(100vh-64px)]">
        <DashboardSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 overflow-x-auto">
          {activeTab === "pricing" && <PricingSetup />}
          {activeTab === "customerQuotes" && <QuotesView pricing={pricing} />}
          {activeTab === "officeQuotes" && <EmployeeEntriesView />}
        </main>
      </div>
    </>
  );
}
