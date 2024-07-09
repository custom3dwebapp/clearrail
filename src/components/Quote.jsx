import React, { useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supaBaseClient";
import GlassPanelDesign from "./GlassPanelDesign";
import glassCalculator, { spigotCalculator } from "../utils/glassCalculator";
import emailjs from "@emailjs/browser";
import QuoteEmailTemplate from "./QuoteEmailTemplate";
import QuoteBackend from "./QuoteBackend";
import ReactDOMServer from "react-dom/server";
import glass_panel from "../img/glass_panel.svg";
import { GiScrew, GiAbstract063 } from "react-icons/gi";
import {
  MdOutlineRequestQuote,
  MdOutlineKeyboardBackspace,
} from "react-icons/md";

function Quote({ lengthOfSidesArray, blackMattOption, screwType, email, isglassHeight42 }) {
  const [pricing, setPricing] = useState();
  const [glassPanelCost, setGlassPanelCost] = useState(
    isglassHeight42 ? (42 * 21.5) / 144 : (42*0.92 * 21.5) / 144 //reduced by 8% for 36" glass panel
    );
  const [spigotsCost, setSpigotsCost] = useState(
    blackMattOption ? 178.25 : 158.25
  );

  const [fastnerCost, setFastnerCost] = useState(screwType ? 3.95 : 1.95);
  const [quotationSent, setQuotationSent] = useState(false);

  async function sendData() {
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
                glassPanelCost={glassPanelCost}
                spigotsCost={spigotsCost}
                fastnerCost={fastnerCost}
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
    if (clearrailpricing) {
      setGlassPanelCost(
        clearrailpricing.filter((item) => item.id === 2)[0].cost *
        (isglassHeight42 ? 1 : 0.92)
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
  useEffect(() => {
    fetchData().then(() => {
      if (!quotationSent && email !== "a@a.com") {
        // sendData();
        console.log("hello");
      }
    });
  }, [blackMattOption, screwType]);

  useEffect(() => {}, []);

  function glassPanelsStringFormatter(
    panelLength,
    smallerPanels,
    largerPanels,
    noOfPanels
  ) {
    return `  ${panelLength}" x ${smallerPanels} ${
      largerPanels ? `, ${panelLength + 2}" x ${largerPanels}` : ""
    }`;
  }

  let totalPanelCost = 0;
  let totalSpigotCost = 0;
  let totalFastnerCost = 0;
  let totalPanelNumbers = 0;
  let numberOfPanels;
  let numberOfSpigots;

  return (
    <div>
      <h1 className="text-lg font-bold mt-4 flex flex-row items-center">
        <MdOutlineRequestQuote className="mr-3" />
        Quote
      </h1>
      {lengthOfSidesArray?.map((length, number) => {
        totalPanelCost = length[0] * glassPanelCost + totalPanelCost;
        numberOfPanels = glassCalculator(length.at(-1))[3];
        numberOfSpigots = numberOfPanels * 2;
        totalSpigotCost = totalSpigotCost + numberOfSpigots * spigotsCost;
        totalFastnerCost = totalFastnerCost + numberOfSpigots * 4 * fastnerCost;
        totalPanelNumbers = numberOfPanels + totalPanelNumbers;

        return (
          <div key={number} className="flex-row space-y-4 mt-8 border-b pb-5">
            <div className="flex flex-row font-bold justify-around">
              <p className="">Side {number + 1} </p>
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
              <img src={glass_panel} alt="glass panel" className="w-6 mr-1" />
              Glass Panels
              <p className="italic ml-6">
                {`${numberOfPanels} ${numberOfPanels === 1 ? "pc" : "pcs"}`}
              </p>
            </div>
            <div className="text-md ml-16">
              {glassPanelsStringFormatter(...glassCalculator(length.at(-1)))}
            </div>
            <div className="ml-16 flex flex-row whitespace-pre">
              Total:{" "}
              <p className="font-bold">
                {" "}
                ${(length[0] * glassPanelCost).toFixed(2)}
              </p>
            </div>

            <div className="text-md mt-4  ml-8">
              <div className="items-center flex flex-row">
                {" "}
                <GiAbstract063 className="w-6 mr-1" />
                Spigots cost{" "}
                <p className="italic ml-6"> {numberOfSpigots} pcs</p>
              </div>
            </div>
            <div className="ml-16 flex flex-row whitespace-pre">
              Total:{" "}
              <p className="font-bold">
                $ {(numberOfSpigots * spigotsCost).toFixed(2)}{" "}
              </p>
            </div>
            <div className="text-md mt-4  ml-8">
              <div className="items-center flex flex-row">
                <GiScrew className="w-6 mr-1" />
                Fasteners cost{" "}
                <p className="italic ml-6"> {numberOfSpigots * 4} pcs </p>
              </div>
            </div>
            <div className="ml-16 flex flex-row whitespace-pre">
              Total:{" "}
              <p className="font-bold">
                $ {(numberOfSpigots * 4 * fastnerCost).toFixed(2)}
              </p>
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
              totalPanelCost +
              totalSpigotCost +
              totalFastnerCost +
              (totalPanelCost + totalSpigotCost + totalFastnerCost) * 0.13
            ).toFixed(2)}{" "}
          </div>
        </div>
        <div className="flex flex-col mt-3">
          <div className="flex flex-row ml-8">
            <img src={glass_panel} alt="glass panel" className="w-6 mr-1" />
            Glass panels
            <p className="italic ml-6">
              {`${totalPanelNumbers} ${totalPanelNumbers === 1 ? "pc" : "pcs"}`}{" "}
            </p>
          </div>
          <div className="mt-2 ml-14 flex flex-row whitespace-pre">
            {" "}
            Total: <p className="font-bold">
              $ {totalPanelCost.toFixed(2)}{" "}
            </p>{" "}
          </div>
        </div>
        <div className="flex flex-col mt-3">
          <div className="flex flex-row ml-8">
            <GiAbstract063 className="w-6 mr-1" />
            Spigots cost
            <p className="italic ml-6">{totalPanelNumbers * 2} pcs</p>
          </div>
          <p className="ml-16 text-sm italic text-blue-600">{` ${
            blackMattOption ? "Black matt finish" : "Satin finish"
          }`}</p>
          <div className="mt-2 ml-16 flex flex-row whitespace-pre">
            Total: <p className="font-bold"> $ {totalSpigotCost.toFixed(2)} </p>{" "}
          </div>
        </div>
        <div className="flex flex-col mt-3">
          <div className="flex flex-row ml-8">
            <GiScrew className="w-6 mr-1" />
            Fasteners cost
            <p className="italic ml-4">{totalPanelNumbers * 8} pcs</p>
          </div>
          <p className="ml-16 text-sm italic text-blue-600">
            {` ${
              screwType
                ? "Caliburn concrete screws"
                : "GRK Wood structural screws"
            }`}
          </p>
          <div className="mt-2 ml-16 flex flex-row whitespace-pre">
            Total: <p className="font-bold">$ {totalFastnerCost.toFixed(2)}</p>
          </div>
        </div>

        <hr className="my-3" />
        <div className="flex flex-col items-center">
          <div className="mt-2 flex flex-row whitespace-pre">
            Sub Total:{" "}
            <p className="font-bold">
              ${" "}
              {(totalPanelCost + totalSpigotCost + totalFastnerCost).toFixed(2)}{" "}
            </p>
          </div>
          <div className="mt-2 flex flex-row whitespace-pre">
            HST ( 13% )
            <p className="font-bold">
              ${" "}
              {(
                (totalPanelCost + totalSpigotCost + totalFastnerCost) *
                0.13
              ).toFixed(2)}{" "}
            </p>
          </div>
          <div className="mt-2 flex flex-row whitespace-pre">
            GRAND TOTAL
            <p className="font-bold text-blue-600">
              ${" "}
              {(
                totalPanelCost +
                totalSpigotCost +
                totalFastnerCost +
                (totalPanelCost + totalSpigotCost + totalFastnerCost) * 0.13
              ).toFixed(2)}{" "}
            </p>
          </div>
        </div>
      </div>

      <div className="w-full h-4 border-b border-gray-700"></div>
      <div className="flex-row space-y-4 mt-4">
        <div className="bg-gray-200 text-lg px-2 flex justify-between"></div>
      </div>
    </div>
  );
}

export default Quote;
