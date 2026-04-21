import DashboardClient from "@/components/dashboard/dashboard";
import { fetchPricing } from "@/lib/pricing-server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const pricing = await fetchPricing();
  return <DashboardClient pricing={pricing} />;
}
