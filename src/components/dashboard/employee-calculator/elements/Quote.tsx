"use client";

import glassCalculator, { formatPanelSizes } from "@/utils/glassCalculator";
import { Wrench, Receipt, Plug } from "lucide-react";
import { TAX_RATE } from "@/lib/constants";
import {
  pickPrices,
  GLASS_36_INCH_MULTIPLIER,
  type Pricing,
} from "@/lib/pricing";
import type { ConnectorSelection } from "@/lib/connectors";

interface QuoteProps {
  pricing: Pricing;
  lengthOfSidesArray: number[][];
  blackMattOption: string;
  screwType: string;
  email: string;
  isglassHeight42: boolean;
  connectorSelection: ConnectorSelection;
}

export default function Quote({
  pricing,
  lengthOfSidesArray,
  blackMattOption,
  screwType,
  isglassHeight42,
  connectorSelection,
}: QuoteProps) {
  const isBlackMatt = blackMattOption === "true";
  const isConcrete = screwType === "true";

  const { glassPanelCost, spigotsCost, fastnerCost } = pickPrices(pricing, {
    blackMatt: isBlackMatt,
    concreteScrew: isConcrete,
    heightFactor: isglassHeight42 ? 1 : GLASS_36_INCH_MULTIPLIER,
  });

  const {
    totalCost: connectorCostTotal,
    totalQuantity: connectorQuantityTotal,
    items: connectorItems,
    finishName: connectorFinishName,
  } = connectorSelection;

  let totalPanelCost = 0;
  let totalSpigotCost = 0;
  let totalFastnerCost = 0;
  let totalPanelNumbers = 0;
  let numberOfPanels: number;
  let numberOfSpigots: number;

  return (
    <div>
      <h1 className="text-lg font-bold mt-4 flex flex-row items-center">
        <Receipt className="w-5 h-5 mr-3" />
        Quote
      </h1>
      {lengthOfSidesArray?.map((length, number) => {
        totalPanelCost = length[0] * glassPanelCost + totalPanelCost;
        numberOfPanels = glassCalculator(length[length.length - 1])[3];
        numberOfSpigots = numberOfPanels * 2;
        totalSpigotCost = totalSpigotCost + numberOfSpigots * spigotsCost;
        totalFastnerCost = totalFastnerCost + numberOfSpigots * 4 * fastnerCost;
        totalPanelNumbers = numberOfPanels + totalPanelNumbers;

        return (
          <div key={number} className="flex-row space-y-4 mt-8 border-b pb-5">
            <div className="flex flex-row font-bold justify-around">
              <p>Side {number + 1}</p>
              <div className="text-blue-600">
                Total: ${" "}
                {(
                  length[0] * glassPanelCost +
                  numberOfSpigots * spigotsCost +
                  numberOfSpigots * 4 * fastnerCost
                ).toFixed(2)}
              </div>
            </div>
            <div className="text-md mt-4 flex flex-row ml-8">
              <span className="w-6 mr-1 text-gray-500">&#9632;</span>
              Glass Panels
              <p className="italic ml-6">
                {`${numberOfPanels} ${numberOfPanels === 1 ? "pc" : "pcs"}`}
              </p>
            </div>
            <div className="text-md ml-16">
              {(() => {
                const [panelLength, smallerPanels, largerPanels] =
                  glassCalculator(length[length.length - 1]);
                return `  ${formatPanelSizes(
                  panelLength,
                  smallerPanels,
                  largerPanels
                )}`;
              })()}
            </div>
            <div className="ml-16 flex flex-row whitespace-pre">
              Total: <p className="font-bold"> ${(length[0] * glassPanelCost).toFixed(2)}</p>
            </div>

            <div className="text-md mt-4 ml-8">
              <div className="items-center flex flex-row">
                <Wrench className="w-4 h-4 mr-1" />
                Spigots cost <p className="italic ml-6">{numberOfSpigots} pcs</p>
              </div>
            </div>
            <div className="ml-16 flex flex-row whitespace-pre">
              Total: <p className="font-bold">$ {(numberOfSpigots * spigotsCost).toFixed(2)}</p>
            </div>

            <div className="text-md mt-4 ml-8">
              <div className="items-center flex flex-row">
                <Wrench className="w-4 h-4 mr-1" />
                Fasteners cost <p className="italic ml-6">{numberOfSpigots * 4} pcs</p>
              </div>
            </div>
            <div className="ml-16 flex flex-row whitespace-pre">
              Total: <p className="font-bold">$ {(numberOfSpigots * 4 * fastnerCost).toFixed(2)}</p>
            </div>
          </div>
        );
      })}

      <div className="mt-6 text-lg bg-gray-100 py-2 rounded-lg">
        <div className="flex flex-row font-bold justify-around">
          Grand Total
          <div className="text-blue-600">
            ${" "}
            {(
              totalPanelCost + totalSpigotCost + totalFastnerCost + connectorCostTotal +
              (totalPanelCost + totalSpigotCost + totalFastnerCost + connectorCostTotal) * TAX_RATE
            ).toFixed(2)}
          </div>
        </div>
        <div className="flex flex-col mt-3">
          <div className="flex flex-row ml-8">
            <span className="w-6 mr-1 text-gray-500">&#9632;</span>
            Glass panels
            <p className="italic ml-6">{`${totalPanelNumbers} ${totalPanelNumbers === 1 ? "pc" : "pcs"}`}</p>
          </div>
          <div className="mt-2 ml-14 flex flex-row whitespace-pre">
            Total: <p className="font-bold">$ {totalPanelCost.toFixed(2)}</p>
          </div>
        </div>
        <div className="flex flex-col mt-3">
          <div className="flex flex-row ml-8">
            <Wrench className="w-4 h-4 mr-1 mt-1" />
            Spigots cost
            <p className="italic ml-6">{totalPanelNumbers * 2} pcs</p>
          </div>
          <p className="ml-16 text-sm italic text-blue-600">
            {isBlackMatt ? "Black matt finish" : "Satin finish"}
          </p>
          <div className="mt-2 ml-16 flex flex-row whitespace-pre">
            Total: <p className="font-bold">$ {totalSpigotCost.toFixed(2)}</p>
          </div>
        </div>
        <div className="flex flex-col mt-3">
          <div className="flex flex-row ml-8">
            <Wrench className="w-4 h-4 mr-1 mt-1" />
            Fasteners cost
            <p className="italic ml-4">{totalPanelNumbers * 8} pcs</p>
          </div>
          <p className="ml-16 text-sm italic text-blue-600">
            {isConcrete ? "Caliburn concrete screws" : "GRK Wood structural screws"}
          </p>
          <div className="mt-2 ml-16 flex flex-row whitespace-pre">
            Total: <p className="font-bold">$ {totalFastnerCost.toFixed(2)}</p>
          </div>
        </div>

        {connectorItems.length > 0 && (
          <div className="flex flex-col mt-3">
            <div className="flex flex-row ml-8">
              <Plug className="w-4 h-4 mr-1 mt-1" />
              Connector cost
              <p className="italic ml-6">{connectorQuantityTotal} pcs</p>
            </div>
            <p className="ml-16 text-sm italic text-blue-600">
              {connectorFinishName}
            </p>
            {connectorItems.map((item) => (
              <div
                key={item.optionId}
                className="ml-16 text-sm italic text-blue-600 flex flex-row justify-between pr-2"
              >
                <span>
                  {item.optionName.toUpperCase()} x {item.quantity}
                  <span className="text-gray-400 not-italic ml-2">
                    @ ${item.unitPrice.toFixed(2)}
                  </span>
                </span>
                <span className="font-medium not-italic">
                  ${(item.quantity * item.unitPrice).toFixed(2)}
                </span>
              </div>
            ))}
            <div className="mt-2 ml-16 flex flex-row whitespace-pre">
              Total:{" "}
              <p className="font-bold">$ {connectorCostTotal.toFixed(2)}</p>
            </div>
          </div>
        )}

        <hr className="my-3" />
        <div className="flex flex-col items-center">
          <div className="mt-2 flex flex-row whitespace-pre">
            Sub Total: <p className="font-bold">
              $ {(totalPanelCost + totalSpigotCost + totalFastnerCost + connectorCostTotal).toFixed(2)}
            </p>
          </div>
          <div className="mt-2 flex flex-row whitespace-pre">
            HST ( 13% )
            <p className="font-bold">
              $ {((totalPanelCost + totalSpigotCost + totalFastnerCost + connectorCostTotal) * TAX_RATE).toFixed(2)}
            </p>
          </div>
          <div className="mt-2 flex flex-row whitespace-pre">
            GRAND TOTAL
            <p className="font-bold text-blue-600">
              $ {(
                totalPanelCost + totalSpigotCost + totalFastnerCost + connectorCostTotal +
                (totalPanelCost + totalSpigotCost + totalFastnerCost + connectorCostTotal) * TAX_RATE
              ).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="w-full h-4 border-b border-gray-700" />
    </div>
  );
}
