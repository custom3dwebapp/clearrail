"use client";

import glassCalculator, {
  spigotCalculator,
  formatPanelSummary,
} from "@/utils/glassCalculator";
import { TAX_RATE } from "@/lib/constants";
import { pickPrices, type Pricing } from "@/lib/pricing";

interface QuoteBackendProps {
  pricing: Pricing;
  lengthOfSidesArray: number[];
  blackMattOption: boolean;
  screwType: boolean;
  email: string;
}

export default function QuoteBackend({
  pricing,
  lengthOfSidesArray,
  blackMattOption,
  screwType,
}: QuoteBackendProps) {
  const { glassPanelCost, spigotsCost, fastnerCost } = pickPrices(pricing, {
    blackMatt: blackMattOption,
    concreteScrew: screwType,
  });

  let totalPanelCost = 0;
  let totalSpigotCost = 0;
  let totalFastnerCost = 0;
  let totalPanelNumbers = 0;

  return (
    <div>
      {lengthOfSidesArray.map((length, number) => {
        totalPanelCost = length * glassPanelCost + totalPanelCost;
        totalSpigotCost =
          totalSpigotCost + spigotCalculator(length) * spigotsCost;
        totalFastnerCost =
          totalFastnerCost + spigotCalculator(length) * 4 * fastnerCost;
        totalPanelNumbers = glassCalculator(length)[3] + totalPanelNumbers;

        const sideCost =
          length * glassPanelCost +
          spigotCalculator(length) * spigotsCost +
          spigotCalculator(length) * 4 * fastnerCost;

        return (
          <div key={number} className="mb-6">
            <div className="bg-blue-600 text-white text-center font-semibold py-2 px-4 rounded-t-lg text-sm">
              Side {number + 1} &mdash; {length} inches
            </div>

            <div className="border border-t-0 border-gray-200 rounded-b-lg overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Panel sizes
                </div>
                <div className="text-sm text-gray-800">
                  {formatPanelSummary(...glassCalculator(length))}
                </div>
              </div>

              <table className="w-full text-sm">
                <tbody className="divide-y divide-gray-100">
                  <tr className="hover:bg-gray-50">
                    <td className="py-2.5 px-4 text-gray-600">
                      Glass panel cost
                    </td>
                    <td className="py-2.5 px-4 text-right text-gray-900 font-medium">
                      $ {(length * glassPanelCost).toFixed(2)}
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="py-2.5 px-4 text-gray-600">
                      Spigots cost ({spigotCalculator(length)} pcs)
                    </td>
                    <td className="py-2.5 px-4 text-right text-gray-900 font-medium">
                      $ {(spigotCalculator(length) * spigotsCost).toFixed(2)}
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="py-2.5 px-4 text-gray-600">
                      Fasteners cost ({spigotCalculator(length) * 4} pcs)
                    </td>
                    <td className="py-2.5 px-4 text-right text-gray-900 font-medium">
                      ${" "}
                      {(spigotCalculator(length) * 4 * fastnerCost).toFixed(2)}
                    </td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-2.5 px-4 text-gray-900 font-semibold">
                      Total
                    </td>
                    <td className="py-2.5 px-4 text-right text-gray-900 font-semibold">
                      $ {sideCost.toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      })}

      <div className="mt-8">
        <div className="bg-gray-900 text-white text-center font-semibold py-2 px-4 rounded-t-lg text-sm">
          Grand Total
        </div>

        <div className="border border-t-0 border-gray-200 rounded-b-lg overflow-hidden">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-gray-100">
              <tr className="hover:bg-gray-50">
                <td className="py-2.5 px-4 text-gray-600">
                  Glass panels ({totalPanelNumbers}{" "}
                  {totalPanelNumbers === 1 ? "pc" : "pcs"})
                </td>
                <td className="py-2.5 px-4 text-right text-gray-900 font-medium">
                  $ {totalPanelCost.toFixed(2)}
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="py-2.5 px-4 text-gray-600">
                  Spigots ({totalPanelNumbers * 2} pcs)
                  <span className="ml-1 text-xs text-gray-400">
                    {blackMattOption ? "Black matt finish" : "Satin finish"}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-right text-gray-900 font-medium">
                  $ {totalSpigotCost.toFixed(2)}
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="py-2.5 px-4 text-gray-600">
                  Fasteners ({totalPanelNumbers * 8} pcs)
                  <span className="ml-1 text-xs text-gray-400">
                    {screwType
                      ? "Caliburn concrete screws"
                      : "GRK Wood structural screws"}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-right text-gray-900 font-medium">
                  $ {totalFastnerCost.toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="border-t border-gray-200">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-gray-100">
                <tr className="hover:bg-gray-50">
                  <td className="py-2.5 px-4 text-gray-600">Subtotal</td>
                  <td className="py-2.5 px-4 text-right text-gray-900 font-medium">
                    ${" "}
                    {(
                      totalPanelCost +
                      totalSpigotCost +
                      totalFastnerCost
                    ).toFixed(2)}
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="py-2.5 px-4 text-gray-600">HST (13%)</td>
                  <td className="py-2.5 px-4 text-right text-gray-900 font-medium">
                    ${" "}
                    {(
                      (totalPanelCost + totalSpigotCost + totalFastnerCost) *
                      TAX_RATE
                    ).toFixed(2)}
                  </td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="py-3 px-4 text-gray-900 font-bold text-base">
                    Grand Total
                  </td>
                  <td className="py-3 px-4 text-right text-gray-900 font-bold text-base">
                    ${" "}
                    {(
                      totalPanelCost +
                      totalSpigotCost +
                      totalFastnerCost +
                      (totalPanelCost + totalSpigotCost + totalFastnerCost) *
                        TAX_RATE
                    ).toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
