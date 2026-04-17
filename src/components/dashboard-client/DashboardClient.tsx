"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import PricingSetup from "@/components/pricing-setup/PricingSetup";
import Auth from "@/components/Auth";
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

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Error signing out:", error.message);
    }
  };

  if (!user) return <Auth />;

  return (
    <>
      <header className="sticky top-0 left-0 right-0 z-50 bg-white shadow flex items-center justify-between px-6 py-3">
        <Image
          src="/images/Clearrail logo 66ccfc (1).avif"
          alt="Clearrail"
          width={140}
          height={40}
          priority
          className="h-10 w-auto"
        />
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-700">{user.email}</span>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white text-sm font-medium py-2 px-4 rounded"
          >
            Logout
          </button>
        </div>
      </header>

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
