import CanvasConfigurator from "@/components/dashboard/employee-calculator/employee-calculator";
import { fetchPricing } from "@/lib/pricing-server";
import { fetchConnectorData } from "@/lib/connectors-server";

export const dynamic = "force-dynamic";

export default async function EmployeeCalculatorPage() {
  const [pricing, connectors] = await Promise.all([
    fetchPricing(),
    fetchConnectorData(),
  ]);
  return <CanvasConfigurator pricing={pricing} connectors={connectors} />;
}
