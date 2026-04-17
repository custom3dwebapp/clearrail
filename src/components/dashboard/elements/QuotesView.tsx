"use client";

import EmailPage from "./EmailPage";
import type { Pricing } from "@/lib/pricing";

export default function QuotesView({ pricing }: { pricing: Pricing }) {
  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <EmailPage pricing={pricing} />
    </div>
  );
}
