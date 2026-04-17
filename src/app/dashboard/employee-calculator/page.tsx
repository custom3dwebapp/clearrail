import CanvasConfigurator from "@/components/dashboard/employee-calculator/employee-calculator";
import { fetchPricing } from "@/lib/pricing-server";

export const dynamic = "force-dynamic";

export default async function EmployeeCalculatorPage() {
  const pricing = await fetchPricing();
  return <CanvasConfigurator pricing={pricing} />;
}
