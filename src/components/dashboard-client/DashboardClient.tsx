"use client";

import { useState, useEffect } from "react";
import PricingSetup from "@/components/pricing-setup/PricingSetup";
import Auth from "@/components/Auth";
import DashboardHeader from "./DashboardHeader";
import DashboardSidebar, { type DashboardTab } from "./DashboardSidebar";
import QuotesView from "./QuotesView";
import { supabase } from "@/lib/supabaseClient";
import type { User } from "@supabase/supabase-js";

export default function DashboardClient() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>("pricing");

  useEffect(() => {
    const session = supabase.auth.session();
    setUser(session?.user ?? null);

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const currentUser = session?.user;
        setUser(currentUser ?? null);
      }
    );

    return () => {
      authListener?.unsubscribe();
    };
  }, []);

  if (!user) return <Auth />;

  return (
    <>
      <DashboardHeader />

      <div className="flex min-h-[calc(100vh-64px)]">
        <DashboardSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 overflow-x-auto">
          {activeTab === "pricing" && <PricingSetup />}
          {activeTab === "quotes" && <QuotesView />}
        </main>
      </div>
    </>
  );
}
