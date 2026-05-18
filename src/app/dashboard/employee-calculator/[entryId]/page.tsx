import CanvasConfigurator from "@/components/dashboard/employee-calculator/employee-calculator";
import { fetchPricing } from "@/lib/pricing-server";
import { fetchConnectorData } from "@/lib/connectors-server";
import type { Id } from "../../../../../convex/_generated/dataModel";

export const dynamic = "force-dynamic";

export default async function EmployeeCalculatorEntryPage({
  params,
}: {
  params: { entryId: string };
}) {
  const [pricing, connectors] = await Promise.all([
    fetchPricing(),
    fetchConnectorData(),
  ]);
  return (
    <CanvasConfigurator
      pricing={pricing}
      connectors={connectors}
      entryId={params.entryId as Id<"employeeCalculatorEntries">}
    />
  );
}
