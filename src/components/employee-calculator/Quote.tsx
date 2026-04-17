"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import glassCalculator from "@/utils/glassCalculator";
import { Wrench, Receipt, Plug } from "lucide-react";
import {
  PRICING,
  TAX_RATE,
  PRICING_ROW_IDS,
  CONNECTOR_PRICE_FLAT,
} from "@/lib/constants";

interface QuoteProps {
  lengthOfSidesArray: number[][];
  blackMattOption: string;
  screwType: string;
  email: string;
  isglassHeight42: boolean;
  connectorType: Record<string, number>;
}

export default function Quote({
  lengthOfSidesArray,
  blackMattOption,
  screwType,
  email,
  isglassHeight42,
  connectorType,
}: QuoteProps) {
  const isBlackMatt = blackMattOption === "true";
  const isConcrete = screwType === "true";

  const heightFactor = isglassHeight42 ? 1 : PRICING.glass36InchMultiplier;

  const [glassPanelCost, setGlassPanelCost] = useState<number>(
    (42 * PRICING.glassPanelCostPerSqIn * heightFactor) / 144
  );
  const [spigotsCost, setSpigotsCost] = useState<number>(
    isBlackMatt ? PRICING.spigotMatt : PRICING.spigotSatin
  );
  const [fastnerCost, setFastnerCost] = useState<number>(
    isConcrete ? PRICING.fastenerConcrete : PRICING.fastenerWood
  );

  useEffect(() => {
    async function fetchData() {
      const { data: clearrailpricing } = await supabase
        .from("clearrailpricing")
        .select("*");
      if (clearrailpricing) {
        setGlassPanelCost(
          clearrailpricing.filter(
            (item: any) => item.id === PRICING_ROW_IDS.glassPanel
          )[0].cost * heightFactor
        );
        if (isBlackMatt) {
          setSpigotsCost(
            clearrailpricing.filter(
              (item: any) => item.id === PRICING_ROW_IDS.spigotMatt
            )[0].cost
          );
        } else {
          setSpigotsCost(
            clearrailpricing.filter(
              (item: any) => item.id === PRICING_ROW_IDS.spigotSatin
            )[0].cost
          );
        }
        if (isConcrete) {
          setFastnerCost(
            clearrailpricing.filter(
              (item: any) => item.id === PRICING_ROW_IDS.fastenerConcrete
            )[0].cost
          );
        } else {
          setFastnerCost(
            clearrailpricing.filter(
              (item: any) => item.id === PRICING_ROW_IDS.fastenerWood
            )[0].cost
          );
        }
      }
    }
    fetchData();
  }, [isBlackMatt, isConcrete, heightFactor]);

  const calculateConnectorCost = () => {
    const connectorPrices = CONNECTOR_PRICE_FLAT;
    let total = 0;
    let totalQuantity = 0;
    if (connectorType && typeof connectorType === "object") {
      Object.entries(connectorType).forEach(([type, quantity]) => {
        const normalizedType = type.toLowerCase();
        const matchingKey = Object.keys(connectorPrices).find(
          (key) => key.toLowerCase() === normalizedType
        );
        if (matchingKey && !isNaN(quantity)) {
          total += connectorPrices[matchingKey] * quantity;
          totalQuantity += quantity;
        }
      });
    }
    return { total, totalQuantity };
  };

  const { total: connectorCostTotal, totalQuantity: connectorQuantityTotal } = calculateConnectorCost();

  function glassPanelsStringFormatter(
    panelLength: number,
    smallerPanels: number,
    largerPanels: number,
    _noOfPanels: number
  ) {
    return `  ${panelLength}" x ${smallerPanels} ${
      largerPanels ? `, ${panelLength + 2}" x ${largerPanels}` : ""
    }`;
  }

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
              {glassPanelsStringFormatter(...glassCalculator(length[length.length - 1]))}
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

        {Object.keys(connectorType).length > 0 && (
          <div className="flex flex-col mt-3">
            <div className="flex flex-row ml-8">
              <Plug className="w-4 h-4 mr-1 mt-1" />
              Connector cost
              <p className="italic ml-6">{connectorQuantityTotal} pcs</p>
            </div>
            {Object.entries(connectorType).map(([type, quantity]) => (
              <p key={type} className="ml-16 text-sm italic text-blue-600">
                {type.toUpperCase()} x {quantity}
              </p>
            ))}
            <div className="mt-2 ml-16 flex flex-row whitespace-pre">
              Total: <p className="font-bold">$ {connectorCostTotal.toFixed(2)}</p>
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
