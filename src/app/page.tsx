import Home from "@/components/home";
import { fetchPricing } from "@/lib/pricing-server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const pricing = await fetchPricing();
  return (
    <div>
      <Home pricing={pricing} />
    </div>
  );
}
