import React, { useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supaBaseClient";
import GlassPanelDesign from "./GlassPanelDesign";
import glassCalculator, { spigotCalculator } from "../utils/glassCalculator";
import emailjs from "@emailjs/browser";
import QuoteEmailTemplate from "./QuoteEmailTemplate";
import QuoteBackend from "./QuoteBackend";
import ReactDOMServer from "react-dom/server";

function Quote({ lengthOfSidesArray, blackMattOption, screwType, email }) {
  const [pricing, setPricing] = useState();
  const [glassPanelCost, setGlassPanelCost] = useState((42 * 21.5) / 144);
  const [spigotsCost, setSpigotsCost] = useState(
    blackMattOption ? 178.25 : 158.25
  );

  const [fastnerCost, setFastnerCost] = useState(screwType ? 3.95 : 1.95);
  const [quotationSent, setQuotationSent] = useState(false);

  async function sendData(mailGlassPanelCost, mailSpigotsCost, mailFastnerCost) {
    //save data in database

    const { data, error } = await supabase.from("customerInformation").insert([
      {
        email: email,
        sizes: lengthOfSidesArray,
        matt_option: blackMattOption,
      },
    ]);

    if (data) {
      setQuotationSent(true);
    }

    if (error) {
      console.log(error);
    }

    const { emailData, emailError } = await emailjs.send(
      "service_pyy295z",
      "template_1shhtro",
      {
        from_email: email,
        message: ` ${ReactDOMServer.renderToStaticMarkup(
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
        )}`,
      },
      process.env.REACT_APP_EMAILJS_PUBLIC_KEY
    );

    if (emailData) {
      console.log(emailData.text);
    }

    if (emailError) {
      console.log(emailError.text);
    }
    // //end send email
  }

  async function fetchData() {
    let { data: clearrailpricing, error } = await supabase
      .from("clearrailpricing")
      .select("*");
    setPricing(clearrailpricing);
    let pricingData = {};
    if (clearrailpricing) {
      setGlassPanelCost(
        clearrailpricing.filter((item) => item.id === 2)[0].cost
      );
      pricingData.glassPanelCost = clearrailpricing.filter((item) => item.id === 2)[0].cost

      if (blackMattOption) {
        setSpigotsCost(
          clearrailpricing.filter((item) => item.id === 4)[0].cost
        );
        pricingData.spigotsCost = clearrailpricing.filter((item) => item.id === 4)[0].cost
      } else {
        setSpigotsCost(
          clearrailpricing.filter((item) => item.id === 1)[0].cost
        );
        pricingData.spigotsCost = clearrailpricing.filter((item) => item.id === 1)[0].cost
      }
      if (screwType) {
        setFastnerCost(
          clearrailpricing.filter((item) => item.id === 5)[0].cost
        );
        pricingData.fastnerCost = clearrailpricing.filter((item) => item.id === 5)[0].cost
      } else {
        setFastnerCost(
          clearrailpricing.filter((item) => item.id === 3)[0].cost
        );
        pricingData.fastnerCost = clearrailpricing.filter((item) => item.id === 3)[0].cost
      }
    }
    return pricingData;
  }
  useEffect(() => {
    fetchData().then((pricingData) => {
      if (!quotationSent && email !== "a@a.com") {
        sendData(pricingData.glassPanelCost, pricingData.spigotsCost, pricingData.fastnerCost);
      }
    });
  }, [blackMattOption, screwType, email]);

  function glassPanelsStringFormatter(
    panelLength,
    smallerPanels,
    largerPanels,
    noOfPanels
  ) {
    return `  ${panelLength}" x ${smallerPanels} ${
      largerPanels ? `, ${panelLength + 2}" x ${largerPanels}` : ""
    } = Total ${noOfPanels} ${noOfPanels === 1 ? `Panel` : `Panels`}  `;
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
            {/* <div className="">Photos</div> */}
            <div className="font-bold text-xl mt-4">Panel sizes</div>
            <div>
              {/* Glass calculator provides panellength, smallpanel number, larger panel number, noOfpanels */}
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
              <div>$ {(spigotCalculator(length) * spigotsCost).toFixed(2)}</div>
            </div>
            <div className="bg-gray-200 text-lg px-2 flex justify-between">
              <div>Fasteners cost ( {spigotCalculator(length) * 4} pcs )</div>
              <div>
                $ {(spigotCalculator(length) * 4 * fastnerCost).toFixed(2)}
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
            $ {(totalPanelCost + totalSpigotCost + totalFastnerCost).toFixed(2)}{" "}
          </div>
        </div>

        <div className="bg-gray-200 text-lg px-2 flex justify-between">
          <div>HST ( 13% ) </div>
          <div>
            ${" "}
            {(
              (totalPanelCost + totalSpigotCost + totalFastnerCost) *
              0.13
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
              (totalPanelCost + totalSpigotCost + totalFastnerCost) * 0.13
            ).toFixed(2)}{" "}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Quote;
