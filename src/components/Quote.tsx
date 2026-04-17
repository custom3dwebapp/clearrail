"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import GlassPanelDesign from "./GlassPanelDesign";
import glassCalculator, { spigotCalculator } from "@/utils/glassCalculator";
import QuoteEmailTemplate from "./QuoteEmailTemplate";
import ReactDOMServer from "react-dom/server";
import { sendQuoteEmail } from "@/lib/sendEmail";
import { PRICING, TAX_RATE, PRICING_ROW_IDS } from "@/lib/constants";

interface QuoteProps {
  lengthOfSidesArray: number[];
  blackMattOption: boolean;
  screwType: boolean;
  email: string;
}

interface PricingItem {
  id: number;
  itemName: string;
  cost: number;
  perGlassPanel: number;
}

interface PricingData {
  glassPanelCost?: number;
  spigotsCost?: number;
  fastnerCost?: number;
}

export default function Quote({
  lengthOfSidesArray,
  blackMattOption,
  screwType,
  email,
}: QuoteProps) {
  const [glassPanelCost, setGlassPanelCost] = useState<number>(
    (42 * PRICING.glassPanelCostPerSqIn) / 144
  );
  const [spigotsCost, setSpigotsCost] = useState<number>(
    blackMattOption ? PRICING.spigotMatt : PRICING.spigotSatin
  );
  const [fastnerCost, setFastnerCost] = useState<number>(
    screwType ? PRICING.fastenerConcrete : PRICING.fastenerWood
  );
  const [quotationSent, setQuotationSent] = useState(false);

  async function sendData(
    mailGlassPanelCost: number,
    mailSpigotsCost: number,
    mailFastnerCost: number
  ) {
    const { error } = await supabase.from("customerInformation").insert([
      {
        email: email,
        sizes: lengthOfSidesArray,
        matt_option: blackMattOption,
      },
    ]);

    setQuotationSent(true);

    if (error) {
      console.log(error);
    }

    const emailHtml = ReactDOMServer.renderToStaticMarkup(
      <html>
        <body>
          <QuoteEmailTemplate
            lengthOfSidesArray={lengthOfSidesArray}
            blackMattOption={blackMattOption}
            screwType={screwType}
            email={email}
            glassPanelCost={mailGlassPanelCost}
            spigotsCost={mailSpigotsCost}
            fastnerCost={mailFastnerCost}
          />
        </body>
      </html>
    );

    const result = await sendQuoteEmail({
      to: email,
      html: emailHtml,
    });

    if (result.success) {
      console.log("Quote email sent successfully via Resend");
    } else {
      console.error("Failed to send quote email:", result.error);
    }
  }

  async function fetchData(): Promise<PricingData> {
    const { data: clearrailpricing } = await supabase
      .from("clearrailpricing")
      .select("*");
    const pricingData: PricingData = {};
    if (clearrailpricing) {
      const pricing = clearrailpricing as PricingItem[];
      setGlassPanelCost(pricing.filter((item) => item.id === PRICING_ROW_IDS.glassPanel)[0].cost);
      pricingData.glassPanelCost = pricing.filter(
        (item) => item.id === PRICING_ROW_IDS.glassPanel
      )[0].cost;

      if (blackMattOption) {
        setSpigotsCost(pricing.filter((item) => item.id === PRICING_ROW_IDS.spigotMatt)[0].cost);
        pricingData.spigotsCost = pricing.filter(
          (item) => item.id === PRICING_ROW_IDS.spigotMatt
        )[0].cost;
      } else {
        setSpigotsCost(pricing.filter((item) => item.id === PRICING_ROW_IDS.spigotSatin)[0].cost);
        pricingData.spigotsCost = pricing.filter(
          (item) => item.id === PRICING_ROW_IDS.spigotSatin
        )[0].cost;
      }
      if (screwType) {
        setFastnerCost(pricing.filter((item) => item.id === PRICING_ROW_IDS.fastenerConcrete)[0].cost);
        pricingData.fastnerCost = pricing.filter(
          (item) => item.id === PRICING_ROW_IDS.fastenerConcrete
        )[0].cost;
      } else {
        setFastnerCost(pricing.filter((item) => item.id === PRICING_ROW_IDS.fastenerWood)[0].cost);
        pricingData.fastnerCost = pricing.filter(
          (item) => item.id === PRICING_ROW_IDS.fastenerWood
        )[0].cost;
      }
    }
    return pricingData;
  }

  useEffect(() => {
    fetchData().then((pricingData) => {
      if (
        !quotationSent &&
        email !== "a@a.com" &&
        pricingData.glassPanelCost &&
        pricingData.spigotsCost &&
        pricingData.fastnerCost
      ) {
        sendData(
          pricingData.glassPanelCost,
          pricingData.spigotsCost,
          pricingData.fastnerCost
        );
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blackMattOption, screwType, email]);

  function glassPanelsStringFormatter(
    panelLength: number,
    smallerPanels: number,
    largerPanels: number,
    noOfPanels: number
  ): string {
    return `  ${panelLength}" x ${smallerPanels} ${
      largerPanels ? `, ${panelLength + 2}" x ${largerPanels}` : ""
    } = Total ${noOfPanels} ${noOfPanels === 1 ? "Panel" : "Panels"}  `;
  }

  let totalPanelCost = 0;
  let totalSpigotCost = 0;
  let totalFastnerCost = 0;
  let totalPanelNumbers = 0;

  return (
    <div>
      <h1 className="text-4xl font-bold mt-4 text-center">QUOTE</h1>
      {lengthOfSidesArray.map((length, number) => {
        totalPanelCost = length * glassPanelCost + totalPanelCost;
        totalSpigotCost =
          totalSpigotCost + spigotCalculator(length) * spigotsCost;
        totalFastnerCost =
          totalFastnerCost + spigotCalculator(length) * 4 * fastnerCost;
        totalPanelNumbers = glassCalculator(length)[3] + totalPanelNumbers;

        return (
          <div key={number} className="flex-row space-y-4 mt-8">
            <div className="bg-cyan-500 mt-4 text-2xl text-center font-bold p-2 text-white">
              Side {number + 1} ( {length} inches )
            </div>
            <div className="font-bold text-xl mt-4">Panel sizes</div>
            <div>
              <GlassPanelDesign panelDetails={glassCalculator(length)} />
            </div>
            <div className="bg-gray-200 text-lg px-2">
              {glassPanelsStringFormatter(...glassCalculator(length))}
            </div>
            <div className="font-bold text-xl mt-4">Pricing</div>
            <div className="bg-gray-200 text-lg px-2 flex justify-between">
              <div>Glass panel cost</div>
              <div>$ {(length * glassPanelCost).toFixed(2)}</div>
            </div>
            <div className="bg-gray-200 text-lg px-2 flex justify-between">
              <div>Spigots cost ( {spigotCalculator(length)} pcs )</div>
              <div>
                $ {(spigotCalculator(length) * spigotsCost).toFixed(2)}
              </div>
            </div>
            <div className="bg-gray-200 text-lg px-2 flex justify-between">
              <div>
                Fasteners cost ( {spigotCalculator(length) * 4} pcs )
              </div>
              <div>
                ${" "}
                {(spigotCalculator(length) * 4 * fastnerCost).toFixed(2)}
              </div>
            </div>
            <div className="bg-gray-200 text-lg font-bold px-2 flex justify-between">
              <div>Total cost</div>
              <div>
                ${" "}
                {(
                  length * glassPanelCost +
                  spigotCalculator(length) * spigotsCost +
                  spigotCalculator(length) * 4 * fastnerCost
                ).toFixed(2)}
              </div>
            </div>
          </div>
        );
      })}
      <div className="bg-orange-600 mt-8 text-2xl text-center font-bold p-2 text-white">
        Grand Total
      </div>
      <div className="flex-row space-y-4 mt-4">
        <div className="bg-gray-200 text-lg px-2 flex justify-between">
          <div>
            Glass panels total
            {`(${totalPanelNumbers} ${
              totalPanelNumbers === 1 ? "pc" : "pcs"
            })`}{" "}
          </div>
          <div>$ {totalPanelCost.toFixed(2)}</div>
        </div>

        <div className="bg-gray-200 text-lg px-2 flex justify-between">
          <div>
            Total Spigots cost ({totalPanelNumbers * 2} pcs)
            {` ${blackMattOption ? "(Black matt finish)" : "(Satin finish)"}`}
          </div>
          <div>$ {totalSpigotCost.toFixed(2)} </div>
        </div>

        <div className="bg-gray-200 text-lg px-2 flex justify-between">
          <div>
            Total Fasteners cost ({totalPanelNumbers * 8} pcs)
            {` ${
              screwType
                ? "(Caliburn concrete screws)"
                : "(GRK Wood structural screws)"
            }`}
          </div>
          <div>$ {totalFastnerCost.toFixed(2)}</div>
        </div>
      </div>
      <hr />
      <div className="w-full h-4 border-b border-gray-700"></div>
      <div className="flex-row space-y-4 mt-4">
        <div className="bg-gray-200 text-lg px-2 flex justify-between">
          <div>Total </div>
          <div>
            ${" "}
            {(totalPanelCost + totalSpigotCost + totalFastnerCost).toFixed(2)}{" "}
          </div>
        </div>

        <div className="bg-gray-200 text-lg px-2 flex justify-between">
          <div>HST ( 13% ) </div>
          <div>
            ${" "}
            {(
              (totalPanelCost + totalSpigotCost + totalFastnerCost) *
              TAX_RATE
            ).toFixed(2)}{" "}
          </div>
        </div>

        <div className="font-bold bg-gray-200 text-lg px-2 flex justify-between">
          <div>GRAND TOTAL </div>
          <div>
            ${" "}
            {(
              totalPanelCost +
              totalSpigotCost +
              totalFastnerCost +
              (totalPanelCost + totalSpigotCost + totalFastnerCost) * TAX_RATE
            ).toFixed(2)}{" "}
          </div>
        </div>
      </div>
    </div>
  );
}
