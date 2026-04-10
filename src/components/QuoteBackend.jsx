import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supaBaseClient";
import GlassPanelDesign from "./GlassPanelDesign";
import glassCalculator, { spigotCalculator } from "../utils/glassCalculator";

function QuoteBackend({
  lengthOfSidesArray,
  blackMattOption,
  screwType,
  email,
}) {
  const [pricing, setPricing] = useState();
  const [glassPanelCost, setGlassPanelCost] = useState(18.5);
  const [spigotsCost, setSpigotsCost] = useState(
    blackMattOption ? 178.25 : 158.25
  );
  const [fastnerCost, setFastnerCost] = useState(screwType ? 1.95 : 3.95);

  useEffect(() => {
    async function fetchData() {
      let { data: clearrailpricing, error } = await supabase
        .from("clearrailpricing")
        .select("*");
      setPricing(clearrailpricing);
      if (clearrailpricing) {
        setGlassPanelCost(
          clearrailpricing.filter((item) => item.id === 2)[0].cost
        );

        if (blackMattOption) {
          setSpigotsCost(
            clearrailpricing.filter((item) => item.id === 4)[0].cost
          );
        } else {
          setSpigotsCost(
            clearrailpricing.filter((item) => item.id === 1)[0].cost
          );
        }

        if (screwType) {
          setFastnerCost(
            clearrailpricing.filter((item) => item.id === 5)[0].cost
          );
        } else {
          setFastnerCost(
            clearrailpricing.filter((item) => item.id === 3)[0].cost
          );
        }
      }
    }

    fetchData();
  }, []);

  function glassPanelsStringFormatter(
    panelLength,
    smallerPanels,
    largerPanels,
    noOfPanels
  ) {
    return `${panelLength}" x ${smallerPanels}${
      largerPanels ? `, ${panelLength + 2}" x ${largerPanels}` : ""
    } = Total ${noOfPanels} ${noOfPanels === 1 ? "Panel" : "Panels"}`;
  }

  let totalPanelCost = 0;
  let totalSpigotCost = 0;
  let totalFastnerCost = 0;
  let totalPanelNumbers = 0;

  return (
    <div>
      {/* Per-side breakdown */}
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
              Side {number + 1} — {length} inches
            </div>

            <div className="border border-t-0 border-gray-200 rounded-b-lg overflow-hidden">
              {/* Panel sizes */}
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Panel sizes
                </div>
                <div className="text-sm text-gray-800">
                  {glassPanelsStringFormatter(...glassCalculator(length))}
                </div>
              </div>

              {/* Pricing rows */}
              <table className="w-full text-sm">
                <tbody className="divide-y divide-gray-100">
                  <tr className="hover:bg-gray-50">
                    <td className="py-2.5 px-4 text-gray-600">Glass panel cost</td>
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
                      $ {(spigotCalculator(length) * 4 * fastnerCost).toFixed(2)}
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

      {/* Grand Total */}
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
                      0.13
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
                        0.13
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

export default QuoteBackend;
