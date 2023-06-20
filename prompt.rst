



reportWebVitals.js (./src/reportWebVitals.js)

const reportWebVitals = onPerfEntry => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(onPerfEntry);
      getFID(onPerfEntry);
      getFCP(onPerfEntry);
      getLCP(onPerfEntry);
      getTTFB(onPerfEntry);
    });
  }
};

export default reportWebVitals;




index.js (./src/index.js)

import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter } from "react-router-dom";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();




App.test.js (./src/App.test.js)

import { render, screen } from '@testing-library/react';
import App from './App';

test('renders learn react link', () => {
  render(<App />);
  const linkElement = screen.getByText(/learn react/i);
  expect(linkElement).toBeInTheDocument();
});




setupTests.js (./src/setupTests.js)

// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';




App.js (./src/App.js)

import Form from "./components/Form";
import Backend from "./components/Backend";
import { Routes, Route } from "react-router-dom";
import CustomQuote from "./components/CustomQuote";
import CanvasConfigurator from "./components/CanvasConfigurator";
import GlobalProvider from "./context/GlobalState";

function App() {
  return (
    <div className="App">
      <header className="App-header"></header>
      <Routes>
        <Route index element={<Form />} />
        <Route path="/dashboard" element={<Backend />} />
        <Route path="/CanvasConfigurator" element={<GlobalProvider />} />
        <Route path="/dashboard/custom" element={<CustomQuote />} />
      </Routes>
    </div>
  );
}

export default App;




GlobalState.jsx (./src/context/GlobalState.jsx)

import React from "react";
import CanvasConfigurator from "../components/CanvasConfigurator";
import { AppViewProvider } from "../components/Context/sceneContext";

// Provider component
const GlobalProvider = () => {
  return (
    <div>
      <AppViewProvider>
        <CanvasConfigurator />
      </AppViewProvider>
    </div>
  );
};
export default GlobalProvider;




AppReducer.jsx (./src/context/AppReducer.jsx)

// eslint-disable-next-line import/no-anonymous-default-export
export default (state, action) => {
    switch (action.type) {
        case 'ADD_ANGLE':
            return {
                ...state,
                angle: state.angle
            }
        // eslint-disable-next-line no-duplicate-case
        case 'NUMBER_OF_SLIDES':
            return {
                ...state,
                numberOfSlides: action.numberOfSlides
            }
        // eslint-disable-next-line no-duplicate-case
        case 'SIDES_LENGTH':
            return {
                ...state,
                sidesLength: action.sidesLength
            }
        default:
            return state;
    }
}



glassCalculator.js (./src/utils/glassCalculator.js)

function findGlassLengths(input, noOfPanels) {
  let totalGap = noOfPanels + 1;
  let appxPanelLen = (input - totalGap) / noOfPanels;

  //approximate the panel length to even whole number
  appxPanelLen = parseInt(appxPanelLen);

  //if the panel length is odd, reduce it by 1
  appxPanelLen = appxPanelLen - (appxPanelLen % 2);


  let panelLength = parseInt(appxPanelLen);

  let smallerPanels = noOfPanels;
  let largerPanels = 0;

  //rough calculation where the panel length only have smaller panel
  return [panelLength, smallerPanels, largerPanels];
}

function glassCalculator(sideLength) {
  let smallerPanels = 0;
  let panelLength = 14;
  let largerPanels = 0;
  let noOfPanels = 1;

  //convert the side to even whole number
  let input = parseInt(sideLength);

  if (input < 76) {
    input = input - (input % 2);
    panelLength = Math.min(input - 2, 72);
    smallerPanels = 1;
    largerPanels = 0;
    noOfPanels = 1;
    return [panelLength, smallerPanels, largerPanels, noOfPanels];
  }

  noOfPanels = 2;

  while (parseInt((input - noOfPanels - 1) / noOfPanels) > 72) {
    noOfPanels = noOfPanels + 1;
  }

  [panelLength, smallerPanels, largerPanels] = findGlassLengths(
    input,
    noOfPanels
  );
  let avaiLen = input - noOfPanels - 1;
  //optimize the panel length for available length

  if (panelLength + 2 > 72 && avaiLen - smallerPanels * panelLength > 1) {
    noOfPanels = noOfPanels + 1;
    [panelLength, smallerPanels, largerPanels] = findGlassLengths(
      input,
      noOfPanels
    );
    avaiLen = input - noOfPanels - 1;
  }

  //if bigger panel is samller or equal to 72, add one more bigger panel
  if (panelLength + 2 <= 72) {
    while (
      avaiLen - smallerPanels * panelLength - largerPanels * (panelLength + 2) >
      1
    ) {
      smallerPanels = smallerPanels - 1;
      largerPanels = largerPanels + 1;
    }
  }

  return [panelLength, smallerPanels, largerPanels, noOfPanels];
}

export function spigotCalculator(sideLength) {
  let gapLength =
    Math.floor(sideLength) % 2 === 0
      ? Math.ceil(sideLength / 72) + 1
      : Math.ceil(sideLength / 72) + 2;

  let noOfSpigots = Math.ceil((sideLength - gapLength) / 72) * 2;

  return noOfSpigots;
}

export default glassCalculator;




useSendEmail.js (./src/utils/useSendEmail.js)

import QuoteEmailTemplate from "../components/QuoteEmailTemplate";

export async function sendData(email, lengthOfSidesArray, blackMattOption) {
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
    "service_cg7oasa",
    "template_1shhtro",
    {
      from_email: email,
      message: ` ${ReactDOMServer.renderToStaticMarkup(
        <html>
          <body>
            <QuoteEmailTemplate
              lengthOfSidesArray={lengthOfSidesArray}
              blackMattOption={blackMattOption}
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




GlassPanelDesign.jsx (./src/components/GlassPanelDesign.jsx)

import React from "react";

function Panel({ panelLength, type }) {
  return (
    <div
      className="relative mx-2 my-4 h-12 bg-gradient-to-r from-cyan-100 to-cyan-300"
      style={{ width: `${panelLength * 2}px` }}
    >
      <div className="text-center pt-2 text-sm">
        {type === "smaller" ? panelLength : panelLength + 2}"
      </div>
      <div
        className="flex justify-between top-8 py-2 px-1 absolute"
        style={{ width: `${panelLength * 2}px` }}
      >
        <div className="w-1 h-3 bg-gray-400"></div>
        <div className="w-1 h-3 bg-gray-400"></div>
      </div>
    </div>
  );
}

function GlassPanelDesign({ panelDetails }) {
  let [panelLength, smallerPanels, largerPanels, noOfPanels] = panelDetails;
  return (
    <div className="flex flex-wrap">
      {Array.apply(null, { length: smallerPanels })
        .map(Number.call, Number)
        .map((number) => {
          return (
            <div key={`SmallPanel-${number}`}>
              <Panel panelLength={panelLength} type="smaller" />
            </div>
          );
        })}

      {Array.apply(null, { length: largerPanels })
        .map(Number.call, Number)
        .map((number) => {
          return (
            <div key={`LargePanel-${number}`}>
              <Panel panelLength={panelLength} type="larger" />
            </div>
          );
        })}
    </div>
  );
}

export default GlassPanelDesign;

// `  ${panelLength}" x ${smallerPanels} ${
//     largerPanels ? `, ${panelLength + 2}" x ${largerPanels}` : ""
//   } = Total ${noOfPanels} ${noOfPanels === 1 ? `Panel` : `Panels`}  `




Quote.jsx (./src/components/Quote.jsx)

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
  const [glassPanelCost, setGlassPanelCost] = useState(42*21.5/144);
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
      "service_oz4frqa",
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
  useEffect(() => {
    fetchData().then(() => {
      if (!quotationSent && email !== "a@a.com") {
        sendData();
      }
    });
  }, [blackMattOption, screwType]);

  function glassPanelsStringFormatter(
    panelLength,
    smallerPanels,
    largerPanels,
    noOfPanels
  ) {
    return `  ${panelLength}" x ${smallerPanels} ${largerPanels ? `, ${panelLength + 2}" x ${largerPanels}` : ""
      } = Total ${noOfPanels} ${noOfPanels === 1 ? `Panel` : `Panels`}  `;
  }

  let totalPanelCost = 0;
  let totalSpigotCost = 0;
  let totalFastnerCost = 0;
  let totalPanelNumbers = 0;
  let numberOfPanels;
  let numberOfSpigots;

  return (
    <div>
      <h1 className="text-4xl font-bold mt-4 text-center">QUOTE</h1>
      {lengthOfSidesArray?.map((length, number) => {
        totalPanelCost = length[0] * glassPanelCost + totalPanelCost;
        numberOfPanels = glassCalculator(length.at(-1))[3];
        numberOfSpigots = numberOfPanels * 2;
        totalSpigotCost =
          totalSpigotCost + numberOfSpigots * spigotsCost;
        totalFastnerCost =
          totalFastnerCost + numberOfSpigots * 4 * fastnerCost;
        totalPanelNumbers = numberOfPanels + totalPanelNumbers;

        return (
          <div key={number} className="flex-row space-y-4 mt-8">
            <div className="bg-cyan-500 mt-4 text-2xl text-center font-bold p-2 text-white">
              Side {number + 1} 
            </div>
            {/* <div className="">Photos</div> */}
            <div className="font-bold text-xl mt-4">Panel sizes</div>
            <div>
              {/* Glass calculator provides panellength, smallpanel number, larger panel number, noOfpanels */}
              <GlassPanelDesign panelDetails={glassCalculator(length.at(-1))} />
            </div>
            <div className="bg-gray-200 text-lg px-2">
              {glassPanelsStringFormatter(...glassCalculator(length.at(-1)))}
            </div>
            <div className="font-bold text-xl mt-4">Pricing</div>
            <div className="bg-gray-200 text-lg px-2 flex justify-between">
              <div>Glass panel cost</div>
              <div>$ {(length[0] * glassPanelCost).toFixed(2)}</div>
            </div>
            <div className="bg-gray-200 text-lg px-2 flex justify-between">
              <div>Spigots cost ( {numberOfSpigots} pcs )</div>
              <div>$ {(numberOfSpigots * spigotsCost).toFixed(2)}</div>
            </div>
            <div className="bg-gray-200 text-lg px-2 flex justify-between">
              <div>Fasteners cost ( {numberOfSpigots * 4} pcs )</div>
              <div>
                $ {(numberOfSpigots * 4 * fastnerCost).toFixed(2)}
              </div>
            </div>
            <div className="bg-gray-200 text-lg font-bold px-2 flex justify-between">
              <div>Total cost</div>
              <div>
                ${" "}
                {(
                  length[0] * glassPanelCost +
                  numberOfSpigots * spigotsCost +
                  numberOfSpigots * 4 * fastnerCost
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
            {`(${totalPanelNumbers} ${totalPanelNumbers === 1 ? "pc" : "pcs"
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
            {` ${screwType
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




Configure.jsx (./src/components/Configure.jsx)

import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supaBaseClient";
import EmailPage from "./EmailPage";

function EditBlock({
  editForm,
  setEditForm,
  setEditFormPopup,
  setRefreshToken,
}) {
  function changeItems(key, value) {
    setEditForm({ ...editForm, [key]: value });
  }

  async function SaveItems() {
    const { data, error } = await supabase
      .from("clearrailpricing")
      .insert([{ ...editForm }], { upsert: true });
    if (data) {
      setRefreshToken((state) => !state);
    }
    setEditFormPopup((state) => !state);
  }

  return (
    <div className="fixed  w-full h-full top-0 left-0 shadow flex transition delay-100">
      <div className="w-full sm:w-1/2 opacity-5"></div>
      <div className="w-full sm:w-1/2 bg-gray-100 p-4 shadow min-w-56">
        <div
          className="cursor-pointer w-8 h-8 rounded-full bg-gray-400 hover:bg-gray-300 text-white flex justify-center items-center my-4"
          onClick={() => setEditFormPopup((state) => !state)}
        >
          {">>"}
        </div>
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300">
            Item Name
          </label>
          <input
            type="text"
            value={editForm.itemName || ""}
            onChange={(e) => changeItems("itemName", e.target.value)}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
        <div>
          <label>No of items used per glass panel</label>
          <input
            type="number"
            value={editForm.perGlassPanel || 0}
            onChange={(e) => changeItems("perGlassPanel", e.target.value)}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
        <div>
          <label>Item Cost</label>
          <input
            type="number"
            step="0.01"
            value={editForm.cost || 0}
            onChange={(e) => changeItems("cost", e.target.value)}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          />
        </div>
        <div className="flex justify-center">
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold mt-4 py-2 px-4 rounded"
            onClick={SaveItems}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function Configure() {
  const [pricing, setPricing] = useState();
  const [editFormPopup, setEditFormPopup] = useState(false);
  const [refreshToken, setRefreshToken] = useState(true);
  const [editForm, setEditForm] = useState({
    id: "",
    itemName: "",
    perGlassPanel: 0,
    cost: 0,
  });

  useEffect(() => {
    async function fetchData() {
      let { data: clearrailpricing, error } = await supabase
        .from("clearrailpricing")
        .select("*");
      setPricing(clearrailpricing);
    }
    fetchData();
  }, [refreshToken]);

  function setEditFormItems(id, item, perGlassPanel, cost) {
    setEditFormPopup((state) => !state);
    setEditForm({
      id: id,
      itemName: item,
      perGlassPanel: perGlassPanel,
      cost: cost,
    });
  }

  return (
    <div>
      <div className="px-8 m-8 md:mx-48 shadow bg-gray-100 py-8 dark:bg-gray-800">
        <div className="pt-4 ">
          <h1 className="text-2xl mt-16 font-bold text-center p-2 bg-blue-500 text-white">
            Clearrail calculator setup dashboard
          </h1>
        </div>
        <table className="mt-4 w-full text-base text-left text-gray-500 dark:text-gray-400">
          <thead className="text-base text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th className="py-3 px-6">Item</th>
              <th className="py-3 px-6">Nos. per Glass Panel</th>
              <th className="py-3 px-6">Cost ($) </th>
              <th className="py-3 px-6">Edit</th>
            </tr>
          </thead>

          {pricing && (
            <tbody>
              {pricing.map(({ id, itemName, cost, perGlassPanel }) => (
                <tr
                  key={id}
                  className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
                >
                  <td className="py-4 md:px-6">{itemName}</td>
                  <td className="py-4 md:px-6">{perGlassPanel}</td>

                  <td className="py-4 md:px-6">{cost}</td>
                  <td
                    className="py-4 md:px-6 cursor-pointer hover:text-gray-600"
                    onClick={() =>
                      setEditFormItems(id, itemName, perGlassPanel, cost)
                    }
                  >
                    ✎
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
        {editFormPopup && (
          <EditBlock
            editForm={editForm}
            setEditForm={setEditForm}
            setEditFormPopup={setEditFormPopup}
            setRefreshToken={setRefreshToken}
          />
        )}
        <div className="flex justify-center">
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold mt-4 py-2 px-4 rounded"
            onClick={() => setEditFormPopup((state) => !state)}
          >
            Add New Items
          </button>
        </div>
      </div>
      <div>
        <EmailPage />
      </div>
    </div>
  );
}

export default Configure;




CanvasConfigurator.jsx (./src/components/CanvasConfigurator.jsx)

import React, { useState } from "react";
import { Link } from "react-router-dom";
import ThreeScene from "./Canvas/ThreeFC.jsx";
//COMPONENTS
import Angles from "./ConfiguratorSections/Angles";
import NumberOfSides from "./ConfiguratorSections/NumberOfSides";
import SidesLength from "./ConfiguratorSections/SidesLength";
import DistaceOfGlass from "./ConfiguratorSections/DistaceOfGlass";
import SpigotsAndScrew from "./ConfiguratorSections/SpigotsAndScrew";
import Quote from "./Quote";
//CONTEXT API
import { appViewContainer } from "./Context/sceneContext.jsx";
import { useEffect } from "react";

const CanvasConfigurator = () => {
  const [show, setShow] = useState(true);
  const [email, setEmail] = useState(null);
  const [emailValidMessage, setEmailValidMessage] = useState("");
  const [incompleFormPrompt, setIncompleteFormPromt] = useState("");
  const [incompleFormSidesPrompt, setIncompleteFormSidesPromt] = useState("");
  const [blackMattOption, setBlackMattOption] = useState(false);
  const [screwType, setScrewType] = useState(false);

  const {
    numberOfSides,
    sidesLength,
    northAngles,
    threeScene,
    isUnitFt,
    setIsUnitFt,
    canChangeUnit,
    setCanChangeUnit,
    distanceFromGP,
    isFormEnabled, 
    setIsFormEnabled
  } = appViewContainer();

  const onClickUnitChange = (e) => {
    if (!canChangeUnit) return;
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    if(!isFormEnabled) return;
    threeScene.measure.updateUnit(!isUnitFt);
    setIsUnitFt(!isUnitFt);
  };

  const onClickRestart = () => {
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    setCanChangeUnit(false);
    setIsUnitFt(true);
    setIsFormEnabled(true);
    threeScene.restartCanvas(isUnitFt);
  };

  const onClickGenerateDrawing = () => {
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    setIsFormEnabled(false);
    threeScene.generateFinalDrawing(distanceFromGP);
  };

  // useEffect(() => {
  //   if (threeScene === null) return;
  //   if (threeScene.measure === null) return;
  // }, [isUnitFt]);

  const nextButton = () => {

    if(isFormEnabled) {onClickGenerateDrawing();};

    let sidesLengthInInches = threeScene.measure.sidesLengthforQuote;

    if (show) {
      if (numberOfSides <= 0 || !numberOfSides) {
        setIncompleteFormSidesPromt(
          "Please make sure number of all sides greater than 0"
        );
        return;
      } else if (sidesLength.includes(undefined)) {
        setIncompleteFormSidesPromt(
          "Please fill in correct length for all sides !"
        );
        return;
      } else if (

        !sidesLengthInInches.every((e) => ( e[0] >= 14))
      ) {
        setIncompleteFormSidesPromt(
          "Please make sure all sides are greater or equal to 14 inches in value"
        );
        return;
      } else {
        setIncompleteFormSidesPromt("");
        setIncompleteFormPromt("");
        setShow(!show);
      }
    } else {
      let emailValidation = String(email)
        .toLowerCase()
        .match(
          /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        );

      if (emailValidation === null) {
        setEmailValidMessage("Please enter a correct email address");
        return;
      } else {
        setEmailValidMessage("");
      }
    }
  };

  return (
    <div className="px-1 py-1 h-screen">
      <div className="relative h-full flex justify-between">
        <div className="flex flex-row absolute w-[98.5vw] h-[99vh]">
          {/* Canvas part */}

          <div className="w-fit bg-slate-200 grow border-2 overflow-hidden">
            <ThreeScene />
          </div>

          {/* Configuration part */}
          <div className=" bg-slate-100 w-1/4 grow min-w-[300px] border-[#373f44]  px-4 h-[99vh] overflow-y-scroll shadow-lg">
            <div className="mt-4">
              {show ? (
                <div className="flex flex-col space-y-4 mb-2">
                  <div className="flex justify-between ">
                    <div className="flex gap-6 ">
                      <label className="text-lg">Units</label>
                      <p
                        className="p-1 px-2 bg-slate-300 text-center rounded-md cursor-pointer"
                        onClick={onClickUnitChange}
                      >
                        {isUnitFt ? "ft" : "in"}
                      </p>
                    </div>
                    {/* restart button */}
                    <div
                      onClick={onClickRestart}
                      className="p-1 hover:bg-slate-300 cursor-pointer rounded-md"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke-width="1.5"
                        stroke="currentColor"
                        className="w-6 h-6"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                        />
                      </svg>
                    </div>
                    <div
                      onClick={onClickGenerateDrawing}
                      className="p-1 hover:bg-slate-300 cursor-pointer rounded-md"
                    >
                      <svg
                        fill="#000000"
                        version="1.1"
                        id="Capa_1"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 48.956 48.955"
                        className="w-6 h-6"
                      >
                        <g>
                          <path
                            d="M24.698,19.041l4.338,4.336l-1.065,1.066l-4.338-4.336L24.698,19.041z M32.826,14.269c-0.927-0.928-2.427-0.928-3.354,0
		l-3.604,3.603l4.338,4.337l3.604-3.604c0.928-0.928,0.928-2.429,0-3.354L32.826,14.269z M0.696,43.043
		c-0.928,0.926-0.928,2.43,0,3.354l0.98,0.98c0.927,0.928,2.429,0.928,3.354,0l21.655-21.655l-4.337-4.339L0.696,43.043z
		 M42.708,13.878l-0.803,2.113l-2.112,0.802l2.112,0.804l0.803,2.112l0.803-2.112l2.112-0.804l-2.112-0.802L42.708,13.878z
		 M35.958,4.718l-1.455-3.835l-1.453,3.835l-3.836,1.455l3.836,1.455l1.453,3.836l1.455-3.836l3.835-1.455L35.958,4.718z
		 M46.689,6.856l-0.857-2.267l-0.857,2.267l-2.266,0.857l2.266,0.86l0.857,2.265l0.857-2.265l2.267-0.86L46.689,6.856z"
                          />
                        </g>
                      </svg>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setShow(!show)}
                  className="border h-8 w-1/5 rounded-lg cursor-pointer px-4 py-1 bg-cyan-500 text-white hover:bg-cyan-600"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-6 h-6"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
                    />
                  </svg>
                </div>
              )}
              {show ? (
                <>
                  {/* <NumberOfSides /> */}
                  <div className="">
                    <SidesLength
                      incompleFormSidesPrompt={incompleFormSidesPrompt}
                    />
                  </div>
                  <div className="">
                    <Angles />
                  </div>
                  <div className="">
                    <DistaceOfGlass />
                  </div>
                  <div className="">
                    <SpigotsAndScrew
                      blackMattOption={blackMattOption}
                      setBlackMattOption={setBlackMattOption}
                      screwType={screwType}
                      setScrewType={setScrewType}
                    />
                  </div>
                </>
              ) : (
                <div className="pt-2">
                  <Quote
                    lengthOfSidesArray={threeScene.measure.sidesLengthforQuote}
                    blackMattOption={blackMattOption}
                    screwType={screwType}
                    email=""
                  />
                  <div className="pt-4">
                    <label className="text-xl font-bold ">
                      Type your email
                    </label>
                    {emailValidMessage && (
                      <div className="tex-xs text-red-500 px-2 italic">
                        {emailValidMessage}
                      </div>
                    )}
                    <div className="mt-2">
                      <input
                        class="shadow appearance-none border rounded w-full h-10 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="noOfSlides"
                        type="text"
                        placeholder="Email..."
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col bottom-0 py-1 px-2 border-t-2 border-[#a9a9a9] mt-4">
              {show ? (
                <button
                  onClick={nextButton}
                  className="bg-cyan-500 text-white hover:bg-cyan-600 font-bold py-2 px-4 rounded-full my-2 "
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={nextButton}
                  className="bg-cyan-500 text-white hover:bg-cyan-600 font-bold py-2 px-4 rounded-full my-2"
                >
                  Submit
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CanvasConfigurator;




QuoteEmailTemplate.jsx (./src/components/QuoteEmailTemplate.jsx)

import React, { useEffect, useState, useCallback } from "react";

import glassCalculator, { spigotCalculator } from "../utils/glassCalculator";

function QuoteEmailTemplate({
  lengthOfSidesArray,
  blackMattOption,
  screwType,
  email,
  glassPanelCost,
  spigotsCost,
  fastnerCost,
}) {
  const [pricing, setPricing] = useState();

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
  let numberOfPanels;
  let numberOfSpigots;

  return (
    <div>
      <h1
        style={{
          marginTop: "16px",
          textAlign: "center",
          padding: "8px",
          fontWeight: "700",
          fontSize: "32px",
        }}
      >
        QUOTE
      </h1>
      {lengthOfSidesArray.map((length, number) => {
        totalPanelCost = length[0] * glassPanelCost + totalPanelCost;
        numberOfPanels = glassCalculator(length.at(-1))[3];
        numberOfSpigots = numberOfPanels * 2;
        totalSpigotCost =
          totalSpigotCost + numberOfSpigots * spigotsCost;
        totalFastnerCost =
          totalFastnerCost + numberOfSpigots * 4 * fastnerCost;
        totalPanelNumbers = numberOfPanels + totalPanelNumbers;

        return (
          <div
            key={number}
            style={{
              flexDirection: "column",
              marginTop: "16px",
            }}
          >
            <h2
              style={{
                marginTop: "16px",
                textAlign: "center",
                padding: "8px",
                backgroundColor: "LightSkyBlue",
                fontWeight: "700",
              }}
            >
              Side {number + 1}
            </h2>
            {/* <div className="">Photos</div> */}
            <h3
              style={{ marginTop: "16px", fontWeight: "700", fontSize: "16px" }}
            >
              Panel sizes
            </h3>

            <h3
              style={{
                paddingLeft: "10px",
                paddingRight: "10px",
                fontSize: "18px",
                background: "Gainsboro",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              {glassPanelsStringFormatter(...glassCalculator(length.at(-1)))}
            </h3>
            <h2 className="font-bold text-xl mt-4">Pricing</h2>
            <table style={{ width: "100%" }}>
              <thead></thead>
              <tbody>
                <tr
                  style={{
                    paddingLeft: "10px",
                    paddingRight: "10px",
                    marginTop: "8px",
                    fontSize: "18px",
                    background: "Gainsboro",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <td>Glass panel cost - </td>
                  <td> $ {(length[0] * glassPanelCost).toFixed(2)}</td>
                </tr>
                <tr
                  style={{
                    paddingLeft: "10px",
                    paddingRight: "10px",
                    fontSize: "18px",
                    marginTop: "8px",
                    background: "Gainsboro",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <td>Spigots cost ( {numberOfSpigots} pcs ) - </td>
                  <td>
                    $ {(numberOfSpigots * spigotsCost).toFixed(2)}
                  </td>
                </tr>
                <tr
                  style={{
                    paddingLeft: "10px",
                    paddingRight: "10px",
                    fontSize: "18px",
                    marginTop: "8px",
                    background: "Gainsboro",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <td>
                    Fasteners cost ( {numberOfSpigots * 4} pcs ) -{" "}
                  </td>
                  <td>
                    $ {(numberOfSpigots * 4 * fastnerCost).toFixed(2)}
                  </td>
                </tr>
                <tr
                  style={{
                    paddingLeft: "10px",
                    paddingRight: "10px",
                    fontSize: "18px",
                    marginTop: "8px",
                    background: "Gainsboro",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <td>Total cost - </td>
                  <td>
                    ${" "}
                    {(
                      length[0] * glassPanelCost +
                      numberOfSpigots * spigotsCost +
                      numberOfSpigots * 4 * fastnerCost
                    ).toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      })}
      <h3
        style={{
          marginTop: "16px",
          textAlign: "center",
          padding: "8px",
          backgroundColor: "Orange",
          fontWeight: "700",
        }}
      >
        Grand Total
      </h3>
      <table style={{ width: "100%" }}>
        <thead></thead>
        <tbody>
          <tr
            style={{
              paddingLeft: "10px",
              paddingRight: "10px",
              fontSize: "18px",
              marginTop: "8px",
              background: "Gainsboro",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <td>
              Glass panels total{" "}
              {`(${totalPanelNumbers} ${
                totalPanelNumbers === 1 ? "pc" : "pcs"
              })`}{" "}
              -
            </td>
            <td> $ {totalPanelCost.toFixed(2)}</td>
          </tr>

          <tr
            style={{
              paddingLeft: "10px",
              paddingRight: "10px",
              fontSize: "18px",
              marginTop: "8px",
              background: "Gainsboro",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <td>
              Total Spigots cost ({totalPanelNumbers * 2} pcs)
              {` ${
                blackMattOption ? "(Black matt finish)" : "(Satin finish)"
              }`}{" "}
              -
            </td>
            <td> $ {totalSpigotCost.toFixed(2)} </td>
          </tr>

          <tr
            style={{
              paddingLeft: "10px",
              paddingRight: "10px",
              fontSize: "18px",
              marginTop: "8px",
              background: "Gainsboro",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <td>
              Total Fasteners cost ({totalPanelNumbers * 8} pcs)
              {` ${
                screwType
                  ? "(Caliburn concrete screws)"
                  : "(GRK Wood structural screws)"
              }`}{" "}
              -
            </td>
            <td> $ {totalFastnerCost.toFixed(2)}</td>
          </tr>
        </tbody>
      </table>

      <hr />
      <table style={{ width: "100%" }}>
        <thead></thead>
        <tbody>
          <tr
            style={{
              paddingLeft: "10px",
              paddingRight: "10px",
              fontSize: "18px",
              marginTop: "8px",
              background: "Gainsboro",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <td>Total -</td>
            <td>
              ${" "}
              {(totalPanelCost + totalSpigotCost + totalFastnerCost).toFixed(2)}{" "}
            </td>
          </tr>

          <tr
            style={{
              paddingLeft: "10px",
              paddingRight: "10px",
              fontSize: "18px",
              marginTop: "8px",
              background: "Gainsboro",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <td>HST ( 13% ) - </td>
            <td>
              ${" "}
              {(
                (totalPanelCost + totalSpigotCost + totalFastnerCost) *
                0.13
              ).toFixed(2)}{" "}
            </td>
          </tr>

          <tr
            style={{
              paddingLeft: "10px",
              paddingRight: "10px",
              fontSize: "18px",
              marginTop: "8px",
              background: "Gainsboro",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <td>GRAND TOTAL - </td>
            <td>
              ${" "}
              {(
                totalPanelCost +
                totalSpigotCost +
                totalFastnerCost +
                (totalPanelCost + totalSpigotCost + totalFastnerCost) * 0.13
              ).toFixed(2)}{" "}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default QuoteEmailTemplate;




Form.jsx (./src/components/Form.jsx)

import React, { useState, useEffect } from "react";
import Quote from "./Quote";
import SideDescription from "./SideDescription";
import FinishOptions from "./FinishOptions/FinishOptions";
import { Link } from "react-router-dom";
const noOfSides = [
  { label: "One Side", value: 1 },
  { label: "Two Sides", value: 2 },
  { label: "Three Sides", value: 3 },
  { label: "Four Sides", value: 4 },
  { label: "Five Sides", value: 5 },
  { label: "Six Sides", value: 6 },
  { label: "Seven Sides", value: 7 },
  { label: "Eight Sides", value: 8 },
  { label: "Nine Sides", value: 9 },
  { label: "Ten Sides", value: 10 },
  { label: "Eleven Sides", value: 11 },
  { label: "Twelve Sides", value: 12 },
  { label: "Thirteen Sides", value: 13 },
  { label: "Fourteen Sides", value: 14 },
  { label: "Fifteen Sides", value: 15 },
  { label: "Sixteen Sides", value: 16 },
];

// First portion of the form select the number of sides

function SelectSides({
  setNoOfSidesCheck,
  noOfSideCheck,
  email,
  setEmail,
  emailValidMessage,
}) {
  const [sidePrompt, setSidePrompt] = useState(false);

  return (
    <div>
      <div className="justify-between">
        <div className="my-2 flex justify-center">
          <div className="w-5/6">
            <SideDescription />
          </div>
        </div>
        <section className="font-bold text-base mt-4">Number of Sides:</section>
        <div className="lg:grid grid-cols-4 mt-4">
          {noOfSides.map(({ label, value }) => (
            <div key={label} className="py-1">
              <label className="pt-2 px-4 text-base ml-4">
                <input
                  className="mr-4"
                  type="radio"
                  value={value}
                  name={label}
                  checked={noOfSideCheck === value}
                  onChange={() => setNoOfSidesCheck(value)}
                />
                {label}
              </label>
            </div>
          ))}
        </div>
      </div>
      <div className=" py-2 px-2 justify-center rounded-none p-2 mt-8">
        <input
          className="w-full text-xl py-2 px-2 rounded-none p-2 hover:outline-cyan-500"
          type="email"
          placeholder="Please enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        ></input>
        <div className="tex-xs text-red-500 px-2 italic">
          {emailValidMessage}
        </div>
      </div>
    </div>
  );
}

//second portion add sizes to the side

function SidesForm({ side, lengthOfSidesArray, setlengthOfSidesArray }) {
  function settingArray(oldArray, index, newIndexValue) {
    const newArray = [...oldArray];
    newArray[index] = [Number(newIndexValue)];
    setlengthOfSidesArray(newArray);
  }

  return (
    <div>
      <div className="mt-8 text-xl">
        Please enter the full length of each sides in inches.
      </div>
      {Array.apply(1, Array(side)).map((x, i) => {
        return (
          <div key={i} className="mt-8">
            <label className="font-bold text-xl">
              Side {i + 1} length in inches (between 14-1200):
              <input
                type="number"
                max="1200"
                min="14"
                className="w-full mt-2 text-base font-medium py-2 px-2 rounded-none p-2 hover:outline-cyan-500"
                value={lengthOfSidesArray[i] || ""}
                onChange={(e) =>
                  settingArray(lengthOfSidesArray, i, e.target.value)
                }
              />
            </label>
          </div>
        );
      })}

      {/* <Quote lengthOfSidesArray={lengthOfSidesArray} /> */}
    </div>
  );
}

//form execution

function Form() {
  const [noOfSideCheck, setNoOfSidesCheck] = useState(1);
  const [formState, setformState] = useState(1);
  const [lengthOfSidesArray, setlengthOfSidesArray] = useState([]);
  const [email, setEmail] = useState("");
  const [emailValidMessage, setEmailValidMessage] = useState("");
  const [blackMattOption, setBlackMattOption] = useState(false);
  const [screwType, setScrewType] = useState(false);
  const [incompleFormPrompt, setIncompleteFormPromt] = useState("");

  useEffect(() => {
    const arraySize = [];
    for (let j = 0; j < noOfSideCheck; j++) {
      arraySize[j] = undefined;
    }
    setlengthOfSidesArray(arraySize);
    return setlengthOfSidesArray;
  }, [noOfSideCheck]);

  async function nextButton() {
    if (formState === 1) {
      let emailValidation = String(email)
        .toLowerCase()
        .match(
          /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        );

      if (emailValidation === null) {
        setEmailValidMessage("Please enter a correct email address");
        return;
      } else {
        setEmailValidMessage("");
      }
    }
    if (formState === 2) {
      if (lengthOfSidesArray.includes(undefined)) {
        setIncompleteFormPromt("Please fill in correct length for all sides !");
        return;
      } else if (!lengthOfSidesArray.every((e) => e[0] >= 14)) {
        setIncompleteFormPromt(
          "Please make sure all sides are greater or equal to 14 inches in value"
        );
        return;
      } else {
        setIncompleteFormPromt("");
      }
    }
    setformState((state) => (state === 4 ? 4 : state + 1));
  }

  return (
    <div className="md:px-32 md:pt-16 px-4">
      <div className="shadow-lg p-8 bg-gray-50">
        <h1 className="text-4xl pt-8 font-bold">
          "CLEARRAIL" GLASS RAILING CALCULATOR
        </h1>
        <h2 className="text-base pt-8">
          PLEASE NOTE: THIS CALCULATOR IS TO BE USED FOR ESTIMATING/BUDGETING
          REASONS ONLY. GLASS PANEL SIZES CAN CHANGE BASED ON INSIDE/OUTSIDE
          CORNERS (IF ANY) AND OTHER FACTORS. FOR A MORE FORMAL QUOTE, PLEASE
          CONTACT CLEARRAIL DIRECTLY VIA EMAIL OR TELEPHONE.
        </h2>
        {formState === 1 && (
          <div className="flex">
            <SelectSides
              setNoOfSidesCheck={setNoOfSidesCheck}
              noOfSideCheck={noOfSideCheck}
              email={email}
              setEmail={setEmail}
              emailValidMessage={emailValidMessage}
            />

            <Link to="/CanvasConfigurator">
              <div className="border h-10 cursor-pointer text-2xl px-16  py-2 bg-cyan-500 text-white hover:bg-cyan-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  class="w-6 h-6"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
            </Link>
          </div>
        )}
        {formState === 2 && (
          <SidesForm
            side={noOfSideCheck}
            lengthOfSidesArray={lengthOfSidesArray}
            setlengthOfSidesArray={setlengthOfSidesArray}
          />
        )}
        {formState === 3 && (
          <FinishOptions
            blackMattOption={blackMattOption}
            setBlackMattOption={setBlackMattOption}
            screwType={screwType}
            setScrewType={setScrewType}
          />
        )}
        {formState === 4 && (
          <Quote
            lengthOfSidesArray={lengthOfSidesArray}
            blackMattOption={blackMattOption}
            screwType={screwType}
            email={email}
          />
        )}
        {formState === 2 && (
          <div className="text-red-500 text-sm italic">
            {incompleFormPrompt}
          </div>
        )}
        <div className="flex justify-center space-x-4 cursor-pointer mt-8 ">
          {formState !== 1 && (
            <div
              className="border text-2xl px-16 py-2 flex bg-cyan-500 text-white hover:bg-cyan-600"
              onClick={() =>
                setformState((state) => (state === 1 ? 1 : state - 1))
              }
            >
              Back
            </div>
          )}
          {formState !== 4 && (
            <div
              className="border  text-2xl px-16  py-2 bg-cyan-500 text-white hover:bg-cyan-600"
              onClick={nextButton}
            >
              Next
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Form;




Backend.jsx (./src/components/Backend.jsx)

import React, { useState, useEffect } from "react";
import Configure from "./Configure";
import { supabase } from "../lib/supaBaseClient";
import Auth from "../lib/auth";

function Backend() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const session = supabase.auth.session();
    setUser(session?.user ?? null);

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const currentUser = session?.user;
        setUser(currentUser ?? null);
      }
    );

    return () => {
      authListener?.unsubscribe();
    };
  }, [user]);

  return <>{!user ? <Auth /> : <Configure />}</>;
}

export default Backend;




QuoteBackend.jsx (./src/components/QuoteBackend.jsx)

import React, { useEffect, useState, useCallback } from "react";
import QuoteEmailTemplate from "../components/QuoteEmailTemplate";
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
      <QuoteEmailTemplate
        lengthOfSidesArray={lengthOfSidesArray}
        blackMattOption={blackMattOption}
        screwType={screwType}
        email={email}
        glassPanelCost={glassPanelCost}
        spigotsCost={spigotsCost}
        fastnerCost={fastnerCost}
      />
    </div>
  );
}

export default QuoteBackend;




SideDescription.jsx (./src/components/SideDescription.jsx)

import React from "react";
import DescriptionImage from "./SideDescriptions.png";

function SideDescription() {
  return (
    <div>
      <img src={DescriptionImage} alt="Choose a side"></img>
      {/* <div className=" p-4 bg-white">
        <div className="w-full border-2"></div>
        <div className=" text-xl p-4 ">What does it mean ?</div>
        <div className="bg-white p-4">
          For example, if you have a pool, you most likely have 4 sides. If you
          want an L shape, that will be 2 sides.
        </div>
      </div> */}
    </div>
  );
}

export default SideDescription;




EmailPage.jsx (./src/components/EmailPage.jsx)

import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supaBaseClient";
import QuoteBackend from "./QuoteBackend";

function EmailPage() {
  const [emailList, setEmailList] = useState([]);
  const [quoteOptions, setQuoteOptions] = useState({
    lengthOfSidesArray: [14],
    blackMattOption: false,
    screwType: false,
    email: "",
  });
  const [expandQuote, setExpandQuote] = useState(false);

  useEffect(() => {
    async function fetchData() {
      let { data: emaildata, error } = await supabase
        .from("customerInformation")
        .select("*");
      setEmailList(emaildata.reverse());
    }
    fetchData();
  }, []);

  function setQuotationData(railingSize, spiotMattOption, email, screw_option) {
    setQuoteOptions({
      lengthOfSidesArray: railingSize,
      blackMattOption: spiotMattOption,
      screwType: screw_option,
      email: email,
    });

    setExpandQuote(true);
  }

  return (
    <div className="p-8">
      <div>
        {expandQuote && (
          <div className="absolute w-5/6 top-0 bg-white ">
            <div>
              <div
                className="text-2xl bg-red-100 hover:bg-red-300 hover:text-red-100 font-bold text-red-500 text-center rounded border border-red-500 cursor-pointer"
                onClick={() => setExpandQuote(false)}
              >
                Close Quotation
              </div>
            </div>
            <div className="w-full">
              <QuoteBackend
                lengthOfSidesArray={quoteOptions.lengthOfSidesArray}
                blackMattOption={quoteOptions.blackMattOption}
                screwType={quoteOptions.screwType}
                email={quoteOptions.email}
              />
            </div>
            <div
              className=" mt-8 bg-red-100 hover:bg-red-300 hover:text-red-100 text-2xl font-bold text-red-500 text-center rounded border border-red-500 cursor-pointer"
              onClick={() => setExpandQuote(false)}
            >
              Close Quotation
            </div>
          </div>
        )}
      </div>

      {!expandQuote && (
        <div>
          <div className="text-xl text-center font-bold bg-blue-500 text-white p-4 ">
            {" "}
            Customer Quote Requests{" "}
          </div>
          <table className="mt-4 w-full text-base text-left text-gray-500 dark:text-gray-400">
            <thead className="text-base text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="py-3 px-6">id</th>
                <th className="py-3 px-6">email</th>
                <th className="py-3 px-6">Quotation </th>
                <th className="py-3 px-6">Black Matt </th>
                <th className="py-3 px-6">Screw Opt </th>
                <th className="py-3 px-6">Expand </th>
              </tr>
            </thead>
            <tbody>
              {emailList.map(
                ({ id, email, sizes, matt_option, screw_option }) => {
                  return (
                    <tr
                      key={id}
                      className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
                    >
                      <td className="py-4 md:px-6">{id}</td>
                      <td className="py-4 md:px-6">{email}</td>
                      <td className="py-4 md:px-6 flex flex-wrap">
                        {sizes.map((size, index) => (
                          <div key={index}>
                            Side {index + 1} - {size}" {", "}
                          </div>
                        ))}
                      </td>
                      <td className="py-4 md:px-6 ">
                        {matt_option ? "Matt" : "Satin"}
                      </td>
                      <td>{screw_option ? "Concrete" : "Wood"}</td>
                      <td
                        className="py-4 md:px-6 cursor-pointer text-blue-500 "
                        onClick={() =>
                          setQuotationData(
                            sizes,
                            matt_option,
                            email,
                            screw_option
                          )
                        }
                      >
                        Expand
                      </td>
                    </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default EmailPage;




CustomQuote.jsx (./src/components/CustomQuote.jsx)

import React, { useState, useEffect } from "react";
import QuoteBackend from "./QuoteBackend";
import SideDescription from "./SideDescription";
import sendEmailMsg from "../lib/sendEmail";
import FinishOptions from "../components/FinishOptions/FinishOptions";

const noOfSides = [
  { label: "One Side", value: 1 },
  { label: "Two Sides", value: 2 },
  { label: "Three Sides", value: 3 },
  { label: "Four Sides", value: 4 },
  { label: "Five Sides", value: 5 },
  { label: "Six Sides", value: 6 },
  { label: "Seven Sides", value: 7 },
  { label: "Eight Sides", value: 8 },
  { label: "Nine Sides", value: 9 },
  { label: "Ten Sides", value: 10 },
  { label: "Eleven Sides", value: 11 },
  { label: "Twelve Sides", value: 12 },
  { label: "Thirteen Sides", value: 13 },
  { label: "Fourteen Sides", value: 14 },
  { label: "Fifteen Sides", value: 15 },
  { label: "Sixteen Sides", value: 16 },
];

// First portion of the form select the number of sides

function SelectSides({
  setNoOfSidesCheck,
  noOfSideCheck,
  email,
  setEmail,
  emailValidMessage,
}) {
  const [sidePrompt, setSidePrompt] = useState(false);

  return (
    <div>
      <div className="justify-between">
        <div className="my-2 flex justify-center">
          <div className="w-5/6">
            <SideDescription />
          </div>
        </div>
        <section className="font-bold text-base mt-4">Number of Sides:</section>
        <div className="lg:grid grid-cols-4 mt-4">
          {noOfSides.map(({ label, value }) => (
            <div key={label} className="py-1">
              <label className="pt-2 px-4 text-base ml-4">
                <input
                  className="mr-4"
                  type="radio"
                  value={value}
                  name={label}
                  checked={noOfSideCheck === value}
                  onChange={() => setNoOfSidesCheck(value)}
                />
                {label}
              </label>
            </div>
          ))}
        </div>
      </div>
      {/* <div className=" py-2 px-2 justify-center rounded-none p-2 mt-8">
        <input
          className="w-full text-xl py-2 px-2 rounded-none p-2 hover:outline-cyan-500"
          type="email"
          placeholder="Please enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        ></input>
        <div className="tex-xs text-red-500 px-2 italic">
          {emailValidMessage}
        </div>
      </div> */}
    </div>
  );
}

//second portion add sizes to the side

function SidesForm({ side, lengthOfSidesArray, setlengthOfSidesArray }) {
  function settingArray(oldArray, index, newIndexValue) {
    const newArray = [...oldArray];
    newArray[index] = Number(newIndexValue);
    setlengthOfSidesArray(newArray);
  }

  return (
    <div>
      <div className="mt-8 text-xl">
        Please enter the full length of each sides in inches.
      </div>
      {Array.apply(1, Array(side)).map((x, i) => {
        // setlengthOfSidesArray((ar) => [...ar, { i: 14 }]);
        return (
          <div key={i} className="mt-8">
            <label className="font-bold text-xl">
              Side {i + 1} length in inches (between 14-1200):
              <input
                type="number"
                max="1200"
                min="14"
                className="w-full mt-2 text-base font-medium py-2 px-2 rounded-none p-2 hover:outline-cyan-500"
                value={lengthOfSidesArray[i] || ""}
                onChange={(e) =>
                  settingArray(lengthOfSidesArray, i, e.target.value)
                }
              />
            </label>
          </div>
        );
      })}

      {/* <Quote lengthOfSidesArray={lengthOfSidesArray} /> */}
    </div>
  );
}

//function of choosing the spigot finish

function SpigotFinish({ blackMattOption, setBlackMattOption }) {
  return (
    <div>
      <div className="py-4 text-xl font-bold">
        Do yo want to add new Black Matt Spigots for your glass Panels ?
      </div>
      <div className="flex space-x-4 items-center">
        <input
          type="checkbox"
          className="w-4 h-4"
          value="Black Matt"
          checked={blackMattOption}
          onChange={() => {
            setBlackMattOption((state) => !state);
          }}
        />
        <label className="text-base"> Yes, I would love that !</label>
      </div>
    </div>
  );
}

//form execution

function CustomQuote() {
  const [noOfSideCheck, setNoOfSidesCheck] = useState(1);
  const [formState, setformState] = useState(1);
  const [lengthOfSidesArray, setlengthOfSidesArray] = useState([]);
  const [email, setEmail] = useState("");
  const [emailValidMessage, setEmailValidMessage] = useState("");
  const [blackMattOption, setBlackMattOption] = useState(false);
  const [screwType, setScrewType] = useState(false);
  const [incompleFormPrompt, setIncompleteFormPromt] = useState("");

  useEffect(() => {
    const arraySize = [];
    for (let j = 0; j < noOfSideCheck; j++) {
      arraySize[j] = undefined;
    }
    setlengthOfSidesArray(arraySize);
    return setlengthOfSidesArray;
  }, [noOfSideCheck]);

  async function nextButton() {
    // if (formState === 1) {
    //   let emailValidation = String(email)
    //     .toLowerCase()
    //     .match(
    //       /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    //     );

    //   if (emailValidation === null) {
    //     setEmailValidMessage("Please enter a correct email address");
    //     return;
    //   } else {
    //     setEmailValidMessage("");
    //   }
    // }
    if (formState === 2) {
      if (lengthOfSidesArray.includes(undefined)) {
        setIncompleteFormPromt("Please fill in correct length for all sides !");
        return;
      } else if (!lengthOfSidesArray.every((e) => e >= 14)) {
        setIncompleteFormPromt(
          "Please make sure all sides are greater or equal to 14 inches in value"
        );
        return;
      } else {
        setIncompleteFormPromt("");
      }
    }
    setformState((state) => (state === 4 ? 4 : state + 1));
  }

  return (
    <div className="md:px-32 md:pt-16 px-4">
      <div className="shadow-lg p-8 bg-gray-50">
        <h1 className="text-4xl pt-8 font-bold">
          "CLEARRAIL" GLASS RAILING CALCULATOR
        </h1>
        <h2 className="text-base pt-8">
          PLEASE NOTE: THIS CALCULATOR IS TO BE USED FOR ESTIMATING/BUDGETING
          REASONS ONLY. GLASS PANEL SIZES CAN CHANGE BASED ON INSIDE/OUTSIDE
          CORNERS (IF ANY) AND OTHER FACTORS. FOR A MORE FORMAL QUOTE, PLEASE
          CONTACT CLEARRAIL DIRECTLY VIA EMAIL OR TELEPHONE.
        </h2>
        {formState === 1 && (
          <SelectSides
            setNoOfSidesCheck={setNoOfSidesCheck}
            noOfSideCheck={noOfSideCheck}
            email={email}
            setEmail={setEmail}
            emailValidMessage={emailValidMessage}
          />
        )}
        {formState === 2 && (
          <SidesForm
            side={noOfSideCheck}
            lengthOfSidesArray={lengthOfSidesArray}
            setlengthOfSidesArray={setlengthOfSidesArray}
          />
        )}
        {formState === 3 && (
          <FinishOptions
            blackMattOption={blackMattOption}
            setBlackMattOption={setBlackMattOption}
            screwType={screwType}
            setScrewType={setScrewType}
          />
        )}
        {formState === 4 && (
          <div>
            <div
              className="bg-cyan-100 hover:bg-cyan-200 pointer-cursor py-2 px-4 flex rounded m-2 w-32 font-bold"
              // onClick={() => sendEmailMsg()}
            >
              <a
                href={`mailto:${email}?cc=mdlaurin@rogers.com&subject=Prices Quote from Clearrail team`}
              >
                Send Email
              </a>
            </div>
            <QuoteBackend
              lengthOfSidesArray={lengthOfSidesArray}
              blackMattOption={blackMattOption}
              screwType={screwType}
              email={email}
            />
          </div>
        )}
        {formState === 2 && (
          <div className="text-red-500 text-sm italic">
            {incompleFormPrompt}
          </div>
        )}
        <div className="flex justify-center space-x-4 cursor-pointer mt-8 ">
          {formState !== 1 && (
            <div
              className="border text-2xl px-16 py-2 flex bg-cyan-500 text-white hover:bg-cyan-600"
              onClick={() =>
                setformState((state) => (state === 1 ? 1 : state - 1))
              }
            >
              Back
            </div>
          )}
          {formState !== 4 && (
            <div
              className="border  text-2xl px-16  py-2 bg-cyan-500 text-white hover:bg-cyan-600"
              onClick={nextButton}
            >
              Next
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CustomQuote;




sceneContext.jsx (./src/components/Context/sceneContext.jsx)

import { createContainer } from "unstated-next";
import {  useState } from "react";

const AppViewState = () => {
  const [threeScene, setThreeScene] = useState(null);
  const [numberOfSides, setNumberOfSides] = useState(0);
  const [sidesLength, setSidesLength] = useState([]);
  const [angleType, setAngleType] = useState("type1");
  const [northAngles, setNorthAngles] = useState([]);
  const [isUnitFt, setIsUnitFt] = useState(true);
  const [canChangeUnit, setCanChangeUnit] = useState(false);
  const [isFormEnabled, setIsFormEnabled] = useState(true);
  const [distanceFromGP, setDistanceFromGP] = useState(-2.25);

  return {
    threeScene, setThreeScene,
    numberOfSides, setNumberOfSides,
    sidesLength, setSidesLength,
    angleType, setAngleType,
    northAngles, setNorthAngles,
    isUnitFt, setIsUnitFt,
    canChangeUnit, setCanChangeUnit,
    distanceFromGP, setDistanceFromGP,
    isFormEnabled, setIsFormEnabled
  };
};

const _appContainer = createContainer(AppViewState);

export const AppViewProvider = _appContainer.Provider;

export const appViewContainer = () => {
  return _appContainer.useContainer();
};



AnglesOld.jsx (./src/components/old/AnglesOld.jsx)

import React from 'react'
import { appViewContainer } from '../Context/sceneContext';

const Angles = () => {
    const { sidesLength, angleType, setAngleType } = appViewContainer();

    return (
        <>
            <div className="py-5 flex flex-col gap-4 border-t-2 border-[#a9a9a9]">
                {/* <select name="angleType" id="angleType" class="shadow appearance-none border rounded w-50 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" value={angleType} onChange={(e) => setAngleType(e.target.value)}>
                    <option value="type1">Angle from North</option>
                    <option value="type2">Angle Between Slides</option>
                </select> */}
                <label className="text-lg">Angle from North</label>
                
                <div className="flex flex-col border-[#a9a9a9]">
                    {angleType === "type1" 
                    ? 
                    <div className="flex flex-wrap gap-5 pt-5">
                        {sidesLength.map((object, index) => (
                            <span className="flex items-center gap-2">
                                <p className="text-xs">
                                    {index + 1}.
                                </p>
                                <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="angleNorth" type="number" placeholder="" />
                            </span>
                        ))}
                    </div> 
                    : 
                    <div className="flex flex-col gap-5">
                        <div className="flex justify-end gap-10">
                            <p className="text-lg">type 1</p>
                            <p className="text-lg">type 2</p>
                            <p className="text-lg">Angle</p>
                        </div>
                        {sidesLength.map((object, index) => (
                            sidesLength.length !== (index + 1) && (<div className="flex justify-between pl-4">
                                <p className="text-lg">{index + 1} - {index + 2}</p>
                                <input type="radio" id={"type1" + index} name={"angles_bt_sides" + index} checked value="type1" />
                                <input type="radio" id={"type2" + index} name={"angles_bt_sides" + index} value="type2" />
                                <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" />
                            </div>)
                        ))}
                    </div>
                    }
                </div>
            </div>
            
        </>
    )
}

export default Angles



ThreeApp.jsx (./src/components/old/ThreeApp.jsx)

import React, { Component } from "react";
import * as THREE from "three";
import { Measure } from "../Canvas/DrawTool.js";

class ThreeScene extends Component {
  componentDidMount() {
    const width = this.mount.clientWidth;
    const height = this.mount.clientHeight;
    this.scene = new THREE.Scene();
    this.actionState = "none";
    this.shouldDraw = true;
    this.measure = null;

    //Add Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setClearColor("#263238");
    this.renderer.setSize(width, height);
    this.mount.appendChild(this.renderer.domElement);

    //add Camera
    this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    this.camera.position.y = 50;
    this.camera.lookAt(new THREE.Vector3(0, 0, -1));
    this.cameraAspect = (width / height).toFixed(4);

    //LIGHTS
    var lights = [];
    lights[0] = new THREE.PointLight(0x304ffe, 1, 0);
    lights[1] = new THREE.PointLight(0xffffff, 1, 0);
    lights[2] = new THREE.PointLight(0xffffff, 1, 0);
    lights[0].position.set(0, 200, 0);
    lights[1].position.set(100, 200, 100);
    lights[2].position.set(-100, -200, -100);
    this.scene.add(lights[0]);
    this.scene.add(lights[1]);
    this.scene.add(lights[2]);

    //Simple Box with WireFrame
    // this.addModels();
    this.addContent();

    this.renderScene();
    //start animation
    this.start();
    this.setMouseEventListeners();
  }

  addContent() {
    const gridHelper = new THREE.GridHelper(100, 50, "#373f44", "#373f44");
    this.scene.add(gridHelper);
    //add axes helper
    // const axesHelper = new THREE.AxesHelper(50);
    // this.scene.add(axesHelper);

    this.actionState = "active";
  }

  addModels() {
    // -----Step 1--------
  }

  componentWillUnmount() {
    this.stop();
    this.mount.removeChild(this.renderer.domElement);
  }
  start = () => {
    if (!this.frameId) {
      this.frameId = requestAnimationFrame(this.animate);
    }
  };
  stop = () => {
    cancelAnimationFrame(this.frameId);
  };

  setMouseEventListeners() {
    this.renderer.domElement.addEventListener("mousemove", (e) => {
      this.onMouseMove(e);
    });

    this.renderer.domElement.addEventListener("mouseup", (e) => {
      this.onMouseUp(e);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.actionState === "active") {
        this.actionState = "none";
        this.shouldDraw = false;
        this.measure.removeMarker(this.measure.points.length - 1);
      }
      this.renderScene();
    });
  }
  onMouseMove(e) {
    if (!this.shouldDraw) return;
    if (this.actionState === "none") return;
    const mousePos = this.getMousePos(e);

    if (this.measure === null) {
      this.measure = new Measure();
      this.measure.init(this.scene);
      this.measure.addMarker(mousePos);
      return;
    }
    this.measure.setPosition(this.measure.points.length - 1, mousePos);
    this.renderScene();
  }
  onMouseUp(e) {
    if (!this.shouldDraw) return;
    if (this.actionState === "none") return;

    if (e.button === 0) {
      const mousePos = this.getMousePos(e);
      this.measure.setPosition(this.measure.points.length - 1, mousePos);
      this.measure.addMarker(mousePos);
    } else {
      this.measure.removeMarker(this.measure.points.length - 1);
      this.actionState = "none";
      this.shouldDraw = false;
    }
    this.renderScene();
    console.log(this.measure);
    this.measure.children.forEach(child => {
      console.log(child);
      })
  }

  getMousePos(e) {
    const canvas = this.renderer.domElement;

    const { top, left } = this.getOffset(canvas);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    var vector = new THREE.Vector2();
    vector.set(
      ((e.clientX - left) / width) * 2 - 1,
      -((e.clientY - top) / height) * 2 + 1
    );

    var raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    raycaster.setFromCamera(vector, this.camera);

    var mouseVectorOnPlane = new THREE.Vector3();
    var planeXZ = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    raycaster.ray.intersectPlane(planeXZ, mouseVectorOnPlane);
    return mouseVectorOnPlane;
  }

  getOffset = (el) => {
    let x = 0;
    let y = 0;
    while (el && !Number.isNaN(el.offsetLeft) && !Number.isNaN(el.offsetTop)) {
      x += el.offsetLeft - el.scrollLeft;
      y += el.offsetTop - el.scrollTop;
      el = el.offsetParent;
    }
    return { top: y, left: x };
  };

  animate = () => {
    this.renderScene();
    this.frameId = window.requestAnimationFrame(this.animate);
    if (
      (this.mount.clientWidth / this.mount.clientHeight).toFixed(4) !==
      this.cameraAspect
    )
      this.resize();
  };
  renderScene = () => {
    if (this.renderer) this.renderer.render(this.scene, this.camera);
  };

  resize() {
    const width = this.mount.clientWidth;
    const height = this.mount.clientHeight;
    this.camera.aspect = width / height;
    this.cameraAspect = (width / height).toFixed(4);

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
  }

  render() {
    return (
      <div
        style={{ width: "77vw", height: "100vh" }}
        ref={(mount) => {
          this.mount = mount;
        }}
      />
    );
  }
}
export default ThreeScene;




measure.js (./src/components/old/measure.js)

import * as THREE from "three";
import { TextSprite } from "../Canvas/TextSprite.js";
import { Line2 } from "../Canvas/lines/Line2.js";
import { LineGeometry } from "../Canvas/lines/LineGeometry.js";
import { LineMaterial } from "../Canvas/lines/LineMaterial.js";

function createHeightLine() {
  let lineGeometry = new LineGeometry();

  lineGeometry.setPositions([0, 0, 0, 0, 0, 0]);

  let lineMaterial = new LineMaterial({
    color: 0x00ff00,
    dashSize: 5,
    gapSize: 2,
    linewidth: 2,
    resolution: new THREE.Vector2(1000, 1000),
  });

  lineMaterial.depthTest = false;
  const heightEdge = new Line2(lineGeometry, lineMaterial);
  heightEdge.visible = false;

  return heightEdge;
}

function createHeightLabel() {
  const heightLabel = new TextSprite("");

  heightLabel.setTextColor({ r: 140, g: 250, b: 140, a: 1.0 });
  heightLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 1.0 });
  heightLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 1.0 });
  heightLabel.fontsize = 16;
  heightLabel.material.depthTest = false;
  heightLabel.material.opacity = 1;
  heightLabel.visible = false;

  return heightLabel;
}

function createAreaLabel() {
  const areaLabel = new TextSprite("");

  areaLabel.setTextColor({ r: 140, g: 250, b: 140, a: 1.0 });
  areaLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 1.0 });
  areaLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 1.0 });
  areaLabel.fontsize = 16;
  areaLabel.material.depthTest = false;
  areaLabel.material.opacity = 1;
  areaLabel.visible = false;

  return areaLabel;
}

function createCircleRadiusLabel() {
  const circleRadiusLabel = new TextSprite("");

  circleRadiusLabel.setTextColor({ r: 140, g: 250, b: 140, a: 1.0 });
  circleRadiusLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 1.0 });
  circleRadiusLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 1.0 });
  circleRadiusLabel.fontsize = 16;
  circleRadiusLabel.material.depthTest = false;
  circleRadiusLabel.material.opacity = 1;
  circleRadiusLabel.visible = false;

  return circleRadiusLabel;
}

function createCircleRadiusLine() {
  const lineGeometry = new LineGeometry();

  lineGeometry.setPositions([0, 0, 0, 0, 0, 0]);

  const lineMaterial = new LineMaterial({
    color: 0xff0000,
    linewidth: 2,
    resolution: new THREE.Vector2(1000, 1000),
    gapSize: 1,
    dashed: true,
  });

  lineMaterial.depthTest = false;

  const circleRadiusLine = new Line2(lineGeometry, lineMaterial);
  circleRadiusLine.visible = false;

  return circleRadiusLine;
}

function createCircleLine() {
  const coordinates = [];

  let n = 128;
  for (let i = 0; i <= n; i++) {
    let u0 = 2 * Math.PI * (i / n);
    let u1 = (2 * Math.PI * (i + 1)) / n;

    let p0 = new THREE.Vector3(Math.cos(u0), Math.sin(u0), 0);

    let p1 = new THREE.Vector3(Math.cos(u1), Math.sin(u1), 0);

    coordinates.push(...p0.toArray(), ...p1.toArray());
  }

  const geometry = new LineGeometry();
  geometry.setPositions(coordinates);

  const material = new LineMaterial({
    color: 0xff0000,
    dashSize: 5,
    gapSize: 2,
    linewidth: 2,
    resolution: new THREE.Vector2(1000, 1000),
  });

  material.depthTest = false;

  const circleLine = new Line2(geometry, material);
  circleLine.visible = false;
  circleLine.computeLineDistances();

  return circleLine;
}

function createCircleCenter() {
  const sg = new THREE.SphereGeometry(1, 32, 32);
  const sm = new THREE.MeshNormalMaterial();

  const circleCenter = new THREE.Mesh(sg, sm);
  circleCenter.visible = false;

  return circleCenter;
}

function createLine() {
  const geometry = new LineGeometry();

  geometry.setPositions([0, 0, 0, 0, 0, 0]);

  const material = new LineMaterial({
    color: 0xff0000,
    linewidth: 2,
    resolution: new THREE.Vector2(1000, 1000),
    gapSize: 1,
    dashed: true,
  });

  material.depthTest = false;

  const line = new Line2(geometry, material);

  return line;
}

function createCircle() {
  const coordinates = [];

  let n = 128;
  for (let i = 0; i <= n; i++) {
    let u0 = 2 * Math.PI * (i / n);
    let u1 = (2 * Math.PI * (i + 1)) / n;

    let p0 = new THREE.Vector3(Math.cos(u0), Math.sin(u0), 0);

    let p1 = new THREE.Vector3(Math.cos(u1), Math.sin(u1), 0);

    coordinates.push(...p0.toArray(), ...p1.toArray());
  }

  const geometry = new LineGeometry();
  geometry.setPositions(coordinates);

  const material = new LineMaterial({
    color: 0xff0000,
    dashSize: 5,
    gapSize: 2,
    linewidth: 2,
    resolution: new THREE.Vector2(1000, 1000),
  });

  material.depthTest = false;

  const line = new Line2(geometry, material);
  line.computeLineDistances();

  return line;
}

function createAzimuth() {
  const azimuth = {
    label: null,
    center: null,
    target: null,
    north: null,
    centerToNorth: null,
    centerToTarget: null,
    centerToTargetground: null,
    targetgroundToTarget: null,
    circle: null,

    node: null,
  };

  const sg = new THREE.SphereGeometry(1, 32, 32);
  const sm = new THREE.MeshNormalMaterial();

  {
    const label = new TextSprite("");

    label.setTextColor({ r: 140, g: 250, b: 140, a: 1.0 });
    label.setBorderColor({ r: 0, g: 0, b: 0, a: 1.0 });
    label.setBackgroundColor({ r: 0, g: 0, b: 0, a: 1.0 });
    label.fontsize = 16;
    label.material.depthTest = false;
    label.material.opacity = 1;

    azimuth.label = label;
  }

  azimuth.center = new THREE.Mesh(sg, sm);
  azimuth.target = new THREE.Mesh(sg, sm);
  azimuth.north = new THREE.Mesh(sg, sm);
  azimuth.centerToNorth = createLine();
  azimuth.centerToTarget = createLine();
  azimuth.centerToTargetground = createLine();
  azimuth.targetgroundToTarget = createLine();
  azimuth.circle = createCircle();

  azimuth.node = new THREE.Object3D();
  azimuth.node.add(
    azimuth.centerToNorth,
    azimuth.centerToTarget,
    azimuth.centerToTargetground,
    azimuth.targetgroundToTarget,
    azimuth.circle,
    azimuth.label,
    azimuth.center,
    azimuth.target,
    azimuth.north
  );

  return azimuth;
}

export class Measure extends THREE.Object3D {
  constructor() {
    super();

    this.constructor.counter =
      this.constructor.counter === undefined ? 0 : this.constructor.counter + 1;

    this.name = "Measure_" + this.constructor.counter;
    this.points = [];
    this._showDistances = true;
    this._showCoordinates = false;
    this._showArea = false;
    this._closed = true;
    this._showAngles = false;
    this._showCircle = false;
    this._showHeight = false;
    this._showEdges = true;
    this._showAzimuth = false;
    this.maxMarkers = Number.MAX_SAFE_INTEGER;

    this.sphereGeometry = new THREE.SphereGeometry(0.4, 10, 10);
    this.color = new THREE.Color(0xff0000);

    this.spheres = [];
    this.edges = [];
    this.sphereLabels = [];
    this.edgeLabels = [];
    this.angleLabels = [];
    this.coordinateLabels = [];

    this.heightEdge = createHeightLine();
    this.heightLabel = createHeightLabel();
    this.areaLabel = createAreaLabel();
    this.circleRadiusLabel = createCircleRadiusLabel();
    this.circleRadiusLine = createCircleRadiusLine();
    this.circleLine = createCircleLine();
    this.circleCenter = createCircleCenter();

    this.azimuth = createAzimuth();

    this.add(this.heightEdge);
    this.add(this.heightLabel);
    this.add(this.areaLabel);
    this.add(this.circleRadiusLabel);
    this.add(this.circleRadiusLine);
    this.add(this.circleLine);
    this.add(this.circleCenter);

    this.add(this.azimuth.node);
  }

  createSphereMaterial() {
    let sphereMaterial = new THREE.MeshLambertMaterial({
      //shading: THREE.SmoothShading,
      color: this.color,
      depthTest: false,
      depthWrite: false,
    });

    return sphereMaterial;
  }

  addMarker(point) {
    if (point.x != null) {
      point = { position: point };
    } else if (point instanceof Array) {
      point = { position: new THREE.Vector3(...point) };
    }
    this.points.push(point);

    // sphere
    let sphere = new THREE.Mesh(
      this.sphereGeometry,
      this.createSphereMaterial()
    );

    this.add(sphere);
    this.spheres.push(sphere);

    {
      // edges
      let lineGeometry = new LineGeometry();
      lineGeometry.setPositions([0, 0, 0, 0, 0, 0]);

      let lineMaterial = new LineMaterial({
        color: 0xff0000,
        linewidth: 2,
        resolution: new THREE.Vector2(1000, 1000),
      });

      lineMaterial.depthTest = false;

      let edge = new Line2(lineGeometry, lineMaterial);
      edge.visible = true;

      this.add(edge);
      this.edges.push(edge);
    }

    {
      // edge labels
      let edgeLabel = new TextSprite();
      edgeLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 1.0 });
      edgeLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 1.0 });
      edgeLabel.material.depthTest = false;
      edgeLabel.visible = false;
      edgeLabel.fontsize = 16;
      this.edgeLabels.push(edgeLabel);
      this.add(edgeLabel);
    }

    {
      // angle labels
      let angleLabel = new TextSprite();
      angleLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 1.0 });
      angleLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 1.0 });
      angleLabel.fontsize = 16;
      angleLabel.material.depthTest = false;
      angleLabel.material.opacity = 1;
      angleLabel.visible = false;
      this.angleLabels.push(angleLabel);
      this.add(angleLabel);
    }

    {
      // coordinate labels
      let coordinateLabel = new TextSprite();
      coordinateLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 1.0 });
      coordinateLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 1.0 });
      coordinateLabel.fontsize = 16;
      coordinateLabel.material.depthTest = false;
      coordinateLabel.material.opacity = 1;
      coordinateLabel.visible = false;
      this.coordinateLabels.push(coordinateLabel);
      this.add(coordinateLabel);
    }

    {
      // Event Listeners
      let drag = (e) => {
        // let I = Utils.getMousePointCloudIntersection(
        //   e.drag.end,
        //   e.viewer.scene.getActiveCamera(),
        //   e.viewer,
        //   e.viewer.scene.pointclouds,
        //   { pickClipped: true }
        // );
        let I = null;

        if (I) {
          let i = this.spheres.indexOf(e.drag.object);
          if (i !== -1) {
            let point = this.points[i];

            // loop through current keys and cleanup ones that will be orphaned
            for (let key of Object.keys(point)) {
              if (!I.point[key]) {
                delete point[key];
              }
            }

            for (let key of Object.keys(I.point).filter(
              (e) => e !== "position"
            )) {
              point[key] = I.point[key];
            }

            this.setPosition(i, I.location);
            this.dispatchEvent({
              type: "marker_dragged",
              measurement: this,
              index: i,
              position: I.location.clone(),
            });
          }
        }
      };

      let drop = (e) => {
        let i = this.spheres.indexOf(e.drag.object);
        if (i !== -1) {
          this.dispatchEvent({
            type: "marker_dropped",
            measurement: this,
            index: i,
          });
        }
      };

      let mouseover = (e) => e.object.material.emissive.setHex(0x888888);
      let mouseleave = (e) => e.object.material.emissive.setHex(0x000000);

      sphere.addEventListener("drag", drag);
      sphere.addEventListener("drop", drop);
      sphere.addEventListener("mouseover", mouseover);
      sphere.addEventListener("mouseleave", mouseleave);
    }

    let event = {
      type: "marker_added",
      measurement: this,
      sphere: sphere,
    };
    this.dispatchEvent(event);

    this.setMarker(this.points.length - 1, point);
  }

  removeMarker(index) {
    this.points.splice(index, 1);

    this.remove(this.spheres[index]);

    let edgeIndex = index === 0 ? 0 : index - 1;
    this.remove(this.edges[edgeIndex]);
    this.edges.splice(edgeIndex, 1);

    this.remove(this.edgeLabels[edgeIndex]);
    this.edgeLabels.splice(edgeIndex, 1);
    this.coordinateLabels.splice(index, 1);

    this.remove(this.angleLabels[index]);
    this.angleLabels.splice(index, 1);

    this.spheres.splice(index, 1);

    this.update();

    this.dispatchEvent({ type: "marker_removed", measurement: this });
  }

  setMarker(index, point) {
    this.points[index] = point;

    let event = {
      type: "marker_moved",
      measure: this,
      index: index,
      position: point.position.clone(),
    };
    this.dispatchEvent(event);

    this.update();
  }

  setPosition(index, position) {
    let point = this.points[index];
    point.position.copy(position);

    let event = {
      type: "marker_moved",
      measure: this,
      index: index,
      position: position.clone(),
    };
    this.dispatchEvent(event);

    this.update();
  }

  getArea() {
    let area = 0;
    let j = this.points.length - 1;

    for (let i = 0; i < this.points.length; i++) {
      let p1 = this.points[i].position;
      let p2 = this.points[j].position;
      area += (p2.x + p1.x) * (p1.y - p2.y);
      j = i;
    }

    return Math.abs(area / 2);
  }

  getTotalDistance() {
    if (this.points.length === 0) {
      return 0;
    }

    let distance = 0;

    for (let i = 1; i < this.points.length; i++) {
      let prev = this.points[i - 1].position;
      let curr = this.points[i].position;
      let d = prev.distanceTo(curr);

      distance += d;
    }

    if (this.closed && this.points.length > 1) {
      let first = this.points[0].position;
      let last = this.points[this.points.length - 1].position;
      let d = last.distanceTo(first);

      distance += d;
    }

    return distance;
  }

  getAngleBetweenLines(cornerPoint, point1, point2) {//point, prev, next

    let v1 = new THREE.Vector3().subVectors(
      point1.position,
      cornerPoint.position
    );
    let v2 = new THREE.Vector3().subVectors(
      point2.position,
      cornerPoint.position
    );

    // avoid the error printed by threejs if denominator is 0
    const denominator = Math.sqrt(v1.lengthSq() * v2.lengthSq());
    if (denominator === 0) {
      return 0;
    } else {
      return v1.angleTo(v2);
    }
  }

  getAngle(index) {
    if (this.points.length < 3 || index >= this.points.length) {
      return 0;
    }

    let previous =
      index === 0
        ? this.points[this.points.length - 1]
        : this.points[index - 1];
    let point = this.points[index];
    let next = this.points[(index + 1) % this.points.length];

    return this.getAngleBetweenLines(point, previous, next);
  }

  // updateAzimuth(){
  // 	// if(this.points.length !== 2){
  // 	// 	return;
  // 	// }

  // 	// const azimuth = this.azimuth;

  // 	// const [p0, p1] = this.points;

  // 	// const r = p0.position.distanceTo(p1.position);

  // }

  update() {
    if (this.points.length === 0) {
      return;
    } else if (this.points.length === 1) {
      let point = this.points[0];
      let position = point.position;
      this.spheres[0].position.copy(position);

      {
        // coordinate labels
        let coordinateLabel = this.coordinateLabels[0];

        let suffix = "";
        let scale = 1;
        if (this.lengthUnit != null) {
          suffix = " " + this.lengthUnit.code;
          if (this.lengthUnitDisplay != null) {
            scale =
              this.lengthUnitDisplay.unitspermeter /
              this.lengthUnit.unitspermeter; //convert to meters then to the display unit
            suffix = " " + this.lengthUnitDisplay.code;
          }
        }
        let msg = position
          .toArray()
          .map((p) => (p * scale).toFixed(2))
          .join(" / ");
        coordinateLabel.setText(msg + suffix);

        coordinateLabel.visible = this.showCoordinates;
      }

      return;
    }

    let lastIndex = this.points.length - 1;

    let centroid = new THREE.Vector3();
    for (let i = 0; i <= lastIndex; i++) {
      let point = this.points[i];
      centroid.add(point.position);
    }
    centroid.divideScalar(this.points.length);

    for (let i = 0; i <= lastIndex; i++) {
      let index = i;
      let nextIndex = i + 1 > lastIndex ? 0 : i + 1;
      let previousIndex = i === 0 ? lastIndex : i - 1;

      let point = this.points[index];
      let nextPoint = this.points[nextIndex];
      let previousPoint = this.points[previousIndex];

      let sphere = this.spheres[index];

      // spheres
      sphere.position.copy(point.position);
      sphere.material.color = this.color;

      {
        // edges
        let edge = this.edges[index];

        edge.material.color = this.color;

        edge.position.copy(point.position);

        edge.geometry.setPositions([
          0,
          0,
          0,
          ...nextPoint.position.clone().sub(point.position).toArray(),
        ]);

        edge.geometry.verticesNeedUpdate = true;
        edge.geometry.computeBoundingSphere();
        edge.computeLineDistances();
        edge.visible = index < lastIndex || this.closed;

        if (!this.showEdges) {
          edge.visible = false;
        }
      }

      {
        // edge labels
        let edgeLabel = this.edgeLabels[i];

        let center = new THREE.Vector3().add(point.position);
        center.add(nextPoint.position);
        center = center.multiplyScalar(0.5);
        let distance = point.position.distanceTo(nextPoint.position);

        edgeLabel.position.copy(center);

        let suffix = "";
        if (this.lengthUnit != null && this.lengthUnitDisplay != null) {
          distance =
            (distance / this.lengthUnit.unitspermeter) *
            this.lengthUnitDisplay.unitspermeter; //convert to meters then to the display unit
          suffix = this.lengthUnitDisplay.code;
        }

        let txtLength = distance.toFixed(2);
        edgeLabel.setText(`${txtLength} ${suffix}`);
        edgeLabel.visible =
          this.showDistances &&
          (index < lastIndex || this.closed) &&
          this.points.length >= 2 &&
          distance > 0;
      }

      {
        // angle labels
        let angleLabel = this.angleLabels[i];
        let angle = this.getAngleBetweenLines(point, previousPoint, nextPoint);

        let dir = nextPoint.position.clone().sub(previousPoint.position);
        dir.multiplyScalar(0.5);
        dir = previousPoint.position
          .clone()
          .add(dir)
          .sub(point.position)
          .normalize();

        let dist = Math.min(
          point.position.distanceTo(previousPoint.position),
          point.position.distanceTo(nextPoint.position)
        );
        dist = dist / 9;

        let labelPos = point.position.clone().add(dir.multiplyScalar(dist));
        angleLabel.position.copy(labelPos);

        let msg = (angle * (180.0 / Math.PI)).toFixed(1);
        
        angleLabel.setText(msg);

        angleLabel.visible =
          this.showAngles &&
          (index < lastIndex || this.closed) &&
          this.points.length >= 3 &&
          angle > 0;
      }
    }

    {
      // update height stuff
      let heightEdge = this.heightEdge;
      heightEdge.visible = this.showHeight;
      this.heightLabel.visible = this.showHeight;

      if (this.showHeight) {
        let sorted = this.points
          .slice()
          .sort((a, b) => a.position.z - b.position.z);
        let lowPoint = sorted[0].position.clone();
        let highPoint = sorted[sorted.length - 1].position.clone();
        let min = lowPoint.z;
        let max = highPoint.z;
        let height = max - min;

        let start = new THREE.Vector3(highPoint.x, highPoint.y, min);
        let end = new THREE.Vector3(highPoint.x, highPoint.y, max);

        heightEdge.position.copy(lowPoint);

        heightEdge.geometry.setPositions([
          0,
          0,
          0,
          ...start.clone().sub(lowPoint).toArray(),
          ...start.clone().sub(lowPoint).toArray(),
          ...end.clone().sub(lowPoint).toArray(),
        ]);

        heightEdge.geometry.verticesNeedUpdate = true;
        // heightEdge.geometry.computeLineDistances();
        // heightEdge.geometry.lineDistancesNeedUpdate = true;
        heightEdge.geometry.computeBoundingSphere();
        heightEdge.computeLineDistances();

        // heightEdge.material.dashSize = height / 40;
        // heightEdge.material.gapSize = height / 40;

        let heightLabelPosition = start.clone().add(end).multiplyScalar(0.5);
        this.heightLabel.position.copy(heightLabelPosition);

        let suffix = "";
        if (this.lengthUnit != null && this.lengthUnitDisplay != null) {
          height =
            (height / this.lengthUnit.unitspermeter) *
            this.lengthUnitDisplay.unitspermeter; //convert to meters then to the display unit
          suffix = this.lengthUnitDisplay.code;
        }

        let txtHeight = height.toFixed(2);

        let msg = `${txtHeight} ${suffix}`;
        this.heightLabel.setText(msg);
      }
    }

    {
      // update circle stuff
      const circleRadiusLabel = this.circleRadiusLabel;
      const circleRadiusLine = this.circleRadiusLine;
      const circleLine = this.circleLine;
      const circleCenter = this.circleCenter;

      const circleOkay = this.points.length === 3;

      circleRadiusLabel.visible = this.showCircle && circleOkay;
      circleRadiusLine.visible = this.showCircle && circleOkay;
      circleLine.visible = this.showCircle && circleOkay;
      circleCenter.visible = this.showCircle && circleOkay;

      if (this.showCircle && circleOkay) {
        const A = this.points[0].position;
        const B = this.points[1].position;
        const C = this.points[2].position;
        const AB = B.clone().sub(A);
        const AC = C.clone().sub(A);
        const N = AC.clone().cross(AB).normalize();

        // const center = Utils.computeCircleCenter(A, B, C);

        // const radius = center.distanceTo(A);

        // const scale = radius / 20;
        // circleCenter.position.copy(center);
        // circleCenter.scale.set(scale, scale, scale);

        // circleRadiusLine.geometry.setPositions([
        //   0,
        //   0,
        //   0,
        //   ...B.clone().sub(center).toArray(),
        // ]);

        // circleRadiusLine.geometry.verticesNeedUpdate = true;
        // circleRadiusLine.geometry.computeBoundingSphere();
        // circleRadiusLine.position.copy(center);
        // circleRadiusLine.computeLineDistances();

        // const target = center.clone().add(N);
        // circleLine.position.copy(center);
        // circleLine.scale.set(radius, radius, radius);
        // circleLine.lookAt(target);

        // circleRadiusLabel.visible = true;
        // circleRadiusLabel.position.copy(
        //   center.clone().add(B).multiplyScalar(0.5)
        // );
        // circleRadiusLabel.setText(`${radius.toFixed(3)}`);
      }
    }

    {
      // update area label
      this.areaLabel.position.copy(centroid);
      this.areaLabel.visible = this.showArea && this.points.length >= 3;
      let area = this.getArea();

      let suffix = "";
      if (this.lengthUnit != null && this.lengthUnitDisplay != null) {
        area =
          (area / Math.pow(this.lengthUnit.unitspermeter, 2)) *
          Math.pow(this.lengthUnitDisplay.unitspermeter, 2); //convert to square meters then to the square display unit
        suffix = this.lengthUnitDisplay.code;
      }

      let txtArea = area.toFixed(1);
      let msg = `${txtArea} ${suffix}\u00B2`;
      this.areaLabel.setText(msg);
    }

    // this.updateAzimuth();
  }

  raycast(raycaster, intersects) {
    for (let i = 0; i < this.points.length; i++) {
      let sphere = this.spheres[i];

      sphere.raycast(raycaster, intersects);
    }

    // recalculate distances because they are not necessarely correct
    // for scaled objects.
    // see https://github.com/mrdoob/three.js/issues/5827
    // TODO: remove this once the bug has been fixed
    for (let i = 0; i < intersects.length; i++) {
      let I = intersects[i];
      I.distance = raycaster.ray.origin.distanceTo(I.point);
    }
    intersects.sort(function (a, b) {
      return a.distance - b.distance;
    });
  }

  get showCoordinates() {
    return this._showCoordinates;
  }

  set showCoordinates(value) {
    this._showCoordinates = value;
    this.update();
  }

  get showAngles() {
    return this._showAngles;
  }

  set showAngles(value) {
    this._showAngles = value;
    this.update();
  }

  get showCircle() {
    return this._showCircle;
  }

  set showCircle(value) {
    this._showCircle = value;
    this.update();
  }

  get showAzimuth() {
    return this._showAzimuth;
  }

  set showAzimuth(value) {
    this._showAzimuth = value;
    this.update();
  }

  get showEdges() {
    return this._showEdges;
  }

  set showEdges(value) {
    this._showEdges = value;
    this.update();
  }

  get showHeight() {
    return this._showHeight;
  }

  set showHeight(value) {
    this._showHeight = value;
    this.update();
  }

  get showArea() {
    return this._showArea;
  }

  set showArea(value) {
    this._showArea = value;
    this.update();
  }

  get closed() {
    return this._closed;
  }

  set closed(value) {
    this._closed = value;
    this.update();
  }

  get showDistances() {
    return this._showDistances;
  }

  set showDistances(value) {
    this._showDistances = value;
    this.update();
  }
}




Canvas.jsx (./src/components/old/Canvas.jsx)

import * as THREE from 'three';

export class ThreeApp {
    constructor(container) {

        this.container = container;
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.01, 1000);
        this.camera.position.y = 50;
        this.camera.position.z = 0;

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });


        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.container.appendChild(this.renderer.domElement);
        window.addEventListener("resize", this.resize.bind(this), false)
        this.start()
    }
    start() {
        this.scene.add(new THREE.HemisphereLight(0xffffff, 0xeeeeee, 0.1));
        this.scene.add(new THREE.PointLight(0xffffff, 0.5))
        const grid = new THREE.GridHelper(200, 50, 0xb1948c, 0x000000);

        this.scene.add(grid)
        this.animate();
        this.resize()
    }
    animate() {
        requestAnimationFrame(this.animate.bind(this))
        this.renderer.render(this.scene, this.camera);
    }
    resize() {
        const canvas = this.renderer.domElement;
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(
            window.innerWidth, window.innerHeight
        );
        this.renderer.setPixelRatio(window.devicePixelRatio);

    }

}



TextSprite.js (./src/components/Canvas/TextSprite.js)

// /**
//  * adapted from http://stemkoski.github.io/Three.js/Sprite-Text-Labels.html
//  */

import * as THREE from "three"

export class TextSprite extends THREE.Object3D {
  constructor(text) {
    super()

    let texture = new THREE.Texture()
    texture.minFilter = THREE.LinearFilter
    texture.magFilter = THREE.LinearFilter
    let spriteMaterial = new THREE.SpriteMaterial({
      map: texture,
      depthTest: false,
      depthWrite: false,
    })

    this.texture = texture

    this.material = spriteMaterial
    //this.material = getRawMaterial(texture);
    this.sprite = new THREE.Sprite(this.material)
    this.add(this.sprite)

    this.borderThickness = 4
    this.fontface = 'Arial'
    this.fontsize = 28
    this.borderColor = { r: 0, g: 0, b: 0, a: 1.0 }
    this.backgroundColor = { r: 255, g: 255, b: 255, a: 1.0 }
    this.textColor = { r: 255, g: 255, b: 255, a: 1.0 }
    this.text = ''

    this.setText(text)
  }

  setText(text) {
    if (this.text !== text) {
      this.text = text

      this.update()
    }
  }

  setBorderThickness(thickness) {
      this.borderThickness = thickness
      this.update()
  }

  setTextColor(color) {
    this.textColor = color

    this.update()
  }

  setBorderColor(color) {
    this.borderColor = color

    this.update()
  }

  setBackgroundColor(color) {
    this.backgroundColor = color

    this.update()
  }

  update() {
    let canvas = document.createElement('canvas')
    let context = canvas.getContext('2d')
    context.font = 'Bold ' + this.fontsize + 'px ' + this.fontface

    // get size data (height depends only on font size)
    let metrics = context.measureText(this.text)
    let textWidth = metrics.width
    let margin = 5
    let spriteWidth = 2 * margin + textWidth + 2 * this.borderThickness
    let spriteHeight = this.fontsize * 1.4 + 2 * this.borderThickness

    context.canvas.width = spriteWidth
    context.canvas.height = spriteHeight
    context.font = 'Bold ' + this.fontsize + 'px ' + this.fontface

    // background color
    context.fillStyle =
      'rgba(' +
      this.backgroundColor.r +
      ',' +
      this.backgroundColor.g +
      ',' +
      this.backgroundColor.b +
      ',' +
      this.backgroundColor.a +
      ')'
    // border color
    context.strokeStyle =
      'rgba(' +
      this.borderColor.r +
      ',' +
      this.borderColor.g +
      ',' +
      this.borderColor.b +
      ',' +
      this.borderColor.a +
      ')'

    context.lineWidth = this.borderThickness
    this.roundRect(
      context,
      this.borderThickness / 2,
      this.borderThickness / 2,
      textWidth + this.borderThickness + 2 * margin,
      this.fontsize * 1.4 + this.borderThickness,
      6
    )

    // text color
    context.strokeStyle = 'rgba(0, 0, 0, 1.0)'
    context.strokeText(
      this.text,
      this.borderThickness + margin,
      this.fontsize + this.borderThickness
    )

    context.fillStyle =
      'rgba(' +
      this.textColor.r +
      ',' +
      this.textColor.g +
      ',' +
      this.textColor.b +
      ',' +
      this.textColor.a +
      ')'
    context.fillText(
      this.text,
      this.borderThickness + margin,
      this.fontsize + this.borderThickness
    )

    let texture = new THREE.Texture(canvas)
    texture.minFilter = THREE.LinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.needsUpdate = true

    this.sprite.material.map = texture
    this.texture = texture

    this.sprite.scale.set(spriteWidth * 0.01, spriteHeight * 0.01, 1.0)
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + r)
    ctx.lineTo(x + w, y + h - r)
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    ctx.lineTo(x + r, y + h)
    ctx.quadraticCurveTo(x, y + h, x, y + h - r)
    ctx.lineTo(x, y + r)
    ctx.quadraticCurveTo(x, y, x + r, y)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
}




DrawTool.js (./src/components/Canvas/DrawTool.js)

import * as THREE from "three";
import { TextSprite } from "./TextSprite.js";
import glassCalculator from "../../utils/glassCalculator";
import { Vector2 } from "three";

const PANEL_HEIGHT = 42 / 12; //ft //42in or 36 in
const SPIGOT_LENGTH = 1; //ft
const SNAP_DISTANCE = 1/8; //ft
const SNAP_ANGLE_RADIAN = Math.PI / 8 ;
const SNAP_ANGLE_DEGREE = 22.5;
//if the deck if less than 6' off the ground then customers can use 36" panels"

//a startpoint is found as = (spigotdistance / 2) - 10
//side length is found as = 11 - (spigotdistance / 2)

const SPIGOT_DISTANCES = {
  outside: {
    0: 22,
    22.5 : 26,
    45 : 26,
    67.5 : 26,
    90 : 26,
    112.5 : 24.75,
    135 : 23.5,
    157.5 : 22.25,
    180 : 22,
  },
  inside: {
    0: 22,
    22.5 : 17.25,
    45 : 17.25,
    67.5 : 17.25,
    90 : 17.25,
    112.5 : 18.75,
    135 : 19.25,
    157.5 : 20.125,
    180 : 22,
  },
  none: {
    0: 22,
  }
}
const CORNER_ANGLES_ADJUSTMENT = {
  sideLength: {
    outside: {
      0: 0,
      45: -2,
      90: -2,
      135: -0.75,
      180: 0,
    },
    inside: {
      0: 0,
      45: 2.25,
      90: 2.25,
      135: 1.375,
      180: 0,
    },
    none: {
      0: 0,
    },
  },
  startPoint: {
    outside: {
      0: 1,
      45: 3,
      90: 3,
      135: 1.75,
      180: 1,
    },
    inside: {
      0: 1,
      45: -1.25,
      90: -1.25,
      135: -0.375,
      180: 1,
    },
    none: {
      0: 1,
    },
  },
};

export class Measure extends THREE.Object3D {
  constructior() {
    // super();
    // this.init(scene);
  }

  init(scene, unit = "ft") {
    this.name = "measure";
    this.sphereGeometry = new THREE.SphereGeometry(0.3, 10, 10);
    this.color = new THREE.Color(0xff0000);
    this.angleLineColor = new THREE.Color(0x06b6d4);

    this.spheres = [];
    this.edges = [];
    this.sidesLength = [];
    this.sidesLengthforQuote = [];
    this.northAngles = [];

    this.angleEdges = [];
    this.angleArcs = [];

    this.edgeLabels = [];
    this.edgeNumberLabels = [];
    this.points = [];
    this.angleLabels = [];
    this.scene = scene;

    this.drawing = new THREE.Object3D();
    this.drawing.visible = false;
    this.add(this.drawing);

    this.unit = unit;

    this.scene.add(this);
  }

  updateUnit(isUnitFt) {
    this.unit = isUnitFt ? "ft" : "in";
    this.update();
  }

  addMarker(point) {
    if (point.x != null) {
      point = { position: point };
    } else if (point instanceof Array) {
      point = { position: new THREE.Vector3(...point) };
    }
    this.points.push(point);

    {
      // sphere
      let sphere = new THREE.Mesh(
        this.sphereGeometry,
        this.createSphereMaterial()
      );
      sphere.name = "sphere";
      // sphere.visible = false;
      this.add(sphere);
      this.spheres.push(sphere);
    }

    //edge{} and angle edge
    {
      const points = [];
      points.push(new THREE.Vector3(0, 0, 0));
      points.push(new THREE.Vector3(0, 0, 0));

      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const lineMaterial = new THREE.LineBasicMaterial({
        color: 0xff0000,
        linewidth: 2,
      });
      const edge = new THREE.Line(lineGeometry, lineMaterial);
      edge.name = "edge";

      const angleEdge = new THREE.Line(
        lineGeometry.clone(),
        lineMaterial.clone()
      );
      // angleEdge.visible = true;
      angleEdge.name = "angleEdge";

      this.add(edge);
      this.edges.push(edge);

      this.add(angleEdge);
      this.angleEdges.push(angleEdge);
    }

    {
      // angle arcs
      const arcGeometry = new THREE.CircleGeometry(0, 328, 0, 0);
      const arcMaterial = new THREE.LineBasicMaterial({
        color: this.angleLineColor,
        linewidth: 2,
      });
      const angleArc = new THREE.Line(arcGeometry, arcMaterial);
      // angleArc.visible = true;
      angleArc.name = "angleArc";
      angleArc.rotation.x = Math.PI / 2;
      this.add(angleArc);
      this.angleArcs.push(angleArc);
    }

    //edge labels
    {
      let edgeLabel = new TextSprite();
      edgeLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 1.0 });
      edgeLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 1.0 });
      edgeLabel.scale.set(8, 8, 8);
      edgeLabel.material.depthTest = false;
      edgeLabel.visible = false;
      edgeLabel.name = "edgeLabel";
      edgeLabel.fontsize = 16;
      this.edgeLabels.push(edgeLabel);
      this.add(edgeLabel);
    }

    // edge number label
    {
      let edgeNumberLabel = new TextSprite();
      edgeNumberLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 0.001 });
      edgeNumberLabel.setBackgroundColor({ r: 128, g: 0, b: 0, a: 1.0 });
      edgeNumberLabel.scale.set(8, 8, 8);
      edgeNumberLabel.material.depthTest = false;
      edgeNumberLabel.visible = false;
      edgeNumberLabel.name = "edgeNumberLabel";
      edgeNumberLabel.fontsize = 16;
      this.edgeNumberLabels.push(edgeNumberLabel);
      this.add(edgeNumberLabel);
    }

    {
      // angle labels
      let angleLabel = new TextSprite();
      angleLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 0.1 });
      angleLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 0.1 });
      angleLabel.scale.set(8, 8, 8);
      angleLabel.fontsize = 16;
      angleLabel.material.depthTest = false;
      angleLabel.material.opacity = 1;
      angleLabel.visible = false;
      // angleLabel.visible = true;
      angleLabel.name = "angleLabel";
      this.angleLabels.push(angleLabel);
      this.add(angleLabel);
    }

    // this.updateSidesLength();
    // this.sidesLength = [];
    this.updateNorthAngles();
  }

  updateSidesLength() {
    this.sidesLength = [];
    for (let i = 0; i < this.edgeLabels.length; i++) {
      const edgeLabel = this.edgeLabels[i].text;
      if (edgeLabel !== undefined) {
        this.sidesLength.push(parseFloat(edgeLabel.split(" ")[0]));
      }
    }
  }

  updateNorthAngles() {
    this.northAngles = [];
    for (let i = 0; i < this.angleLabels.length; i++) {
      const angleLabel = this.angleLabels[i].text;
      if (angleLabel !== undefined) {
        this.northAngles.push(parseFloat(angleLabel.split(" ")[0]));
      }
    }
  }

  setPosition(index, position) {
    let point = this.points[index];
    point.position.copy(position);
    //snap angles to nearest 45 degrees
    if (index > 0) {
      //snap angle
      let snapAngle = SNAP_ANGLE_RADIAN;
      let snapInch = SNAP_DISTANCE;
      let previousPoint = this.points[index - 1];
      let angle = this.getAngleFromNorth(previousPoint, point);
      let snappedAngle = Math.round(angle / snapAngle) * snapAngle;
      let axisAlongToMove = new THREE.Vector3(0, 0, -1);
      axisAlongToMove.applyAxisAngle(new THREE.Vector3(0, 1, 0), -snappedAngle);
      let radius = point.position.distanceTo(previousPoint.position);

      let radiusInInches =
        this.unit === "ft" ? (radius * 12) / snapInch : radius / snapInch;
      let snappedRadius =
        this.unit === "ft"
          ? (Math.round(radiusInInches) * snapInch) / 12
          : Math.round(radiusInInches) * snapInch;

      let supportObject = new THREE.Object3D();
      supportObject.position.copy(previousPoint.position);
      supportObject.translateOnAxis(axisAlongToMove, snappedRadius);
      point.position.copy(supportObject.position);
      //snap position
      // if(snappedAngle%(Math.PI/2) === 0){
      //   let newPosition = point.position.clone();
      //   newPosition.x = Math.floor(newPosition.x) + Math.round((newPosition.x%1)*12)/12;
      //   newPosition.y = Math.floor(newPosition.y) + Math.round((newPosition.y%1)*12)/12;
      //   newPosition.z = Math.floor(newPosition.z) + Math.round((newPosition.z%1)*12)/12;
      //   point.position.copy(newPosition);
      // }
    }
    //snap position to nearest ft
    if (index === 0) {
      let newPosition = point.position.clone();
      newPosition.x = Math.round(newPosition.x);
      newPosition.y = Math.round(newPosition.y);
      newPosition.z = Math.round(newPosition.z);
      point.position.copy(newPosition);
    }

    this.update();
  }

  removeMarker(index) {
    let point = this.points[index];
    this.points.splice(index, 1);

    let sphere = this.spheres[index];
    this.remove(sphere);
    this.spheres.splice(index, 1);

    let edgeIndex = index === 0 ? 0 : index - 1;
    this.remove(this.edges[edgeIndex]);
    this.edges.splice(edgeIndex, 1);

    this.remove(this.angleEdges[edgeIndex]);
    this.angleEdges.splice(edgeIndex, 1);

    this.remove(this.edgeLabels[edgeIndex]);
    this.edgeLabels.splice(edgeIndex, 1);

    this.remove(this.edgeNumberLabels[edgeIndex]);
    this.edgeNumberLabels.splice(edgeIndex, 1);

    this.remove(this.angleArcs[edgeIndex]);
    this.angleArcs.splice(edgeIndex, 1);

    this.remove(this.angleLabels[index]);
    this.angleLabels.splice(index, 1);

    this.remove(this.angleLabels[index - 1]);
    this.angleLabels.splice(index - 1, 1);

    this.update();
  }

  getAngleFromNorth(cornerPoint, point2) {
    //point, next
    //point, prev, next
    let zNeg = new THREE.Vector3(0, 0, -1);
    let xPos = new THREE.Vector3(1, 0, 0);
    // let v1 = new THREE.Vector3().subVectors(
    //   point1.position,
    //   cornerPoint.position
    // );
    let v1 = new THREE.Vector3().subVectors(
      point2.position,
      cornerPoint.position
    );

    // avoid the error printed by threejs if denominator is 0
    const angleFromx = v1.angleTo(xPos);
    const denominator = Math.sqrt(v1.lengthSq() * zNeg.lengthSq());
    if (denominator === 0) {
      return 0;
    } else {
      return angleFromx > Math.PI / 2
        ? 2 * Math.PI - v1.angleTo(zNeg)
        : v1.angleTo(zNeg);
    }
  }

  getAngleBetweenLines(cornerPoint, point1, point2) {
    //point, prev, next

    let v1 = new THREE.Vector3().subVectors(
      point1.position,
      cornerPoint.position
    );
    let v2 = new THREE.Vector3().subVectors(
      point2.position,
      cornerPoint.position
    );

    // avoid the error printed by threejs if denominator is 0
    const denominator = Math.sqrt(v1.lengthSq() * v2.lengthSq());
    if (denominator === 0) {
      return 0;
    } else {
      return v1.angleTo(v2);
    }
  }

  createSphereMaterial() {
    let sphereMaterial = new THREE.MeshLambertMaterial({
      //shading: THREE.SmoothShading,
      color: this.color,
      depthTest: false,
      depthWrite: false,
    });
  }

  update() {
    if (this.points.length === 0) {
      return;
    } else if (this.points.length === 1) {
      let point = this.points[0];
      let position = point.position;
      this.spheres[0].position.copy(position);
      this.spheres[0].visible = false;
      return;
    }
    this.sidesLength = [];
    let lastIndex = this.points.length - 1;
    this.drawing.visible = false;

    for (let i = 0; i <= lastIndex; i++) {
      let index = i;
      let nextIndex = i + 1 > lastIndex ? 0 : i + 1;
      let previousIndex = i === 0 ? lastIndex : i - 1;

      let point = this.points[index];
      let nextPoint = this.points[nextIndex];
      let previousPoint = this.points[previousIndex];

      let sphere = this.spheres[index];
      sphere.visible = true;

      // spheres
      sphere.position.copy(point.position);
      sphere.material.color = this.color;

      if (i < lastIndex) {
        const axisPerp = new THREE.Vector3();
        const axisAlign = new THREE.Vector3()
          .add(nextPoint.position.clone())
          .sub(point.position.clone())
          .normalize();
        const axisY = new THREE.Vector3(0, 1, 0);
        axisPerp.crossVectors(axisY, axisAlign).normalize();

        // edges
        {
          let edge = this.edges[index];

          edge.material.color = this.color;

          edge.position.copy(point.position);

          const points = [];
          points.push(new THREE.Vector3(0, 0, 0));
          points.push(nextPoint.position.clone().sub(point.position));

          edge.geometry.setFromPoints(points);
          edge.geometry.verticesNeedUpdate = true;
          edge.geometry.computeBoundingSphere();
          edge.computeLineDistances();
          edge.visible = index < lastIndex || this.closed;
        }

        //angle support line from north
        {
          let angleEdge = this.angleEdges[index];

          angleEdge.material.color = this.angleLineColor;

          angleEdge.position.copy(point.position);

          const anglePoints = [];
          anglePoints.push(new THREE.Vector3(0, 0, 0));
          anglePoints.push(new THREE.Vector3(0, 0, -5));

          angleEdge.geometry.setFromPoints(anglePoints);
          angleEdge.geometry.verticesNeedUpdate = true;
          angleEdge.geometry.computeBoundingSphere();
          angleEdge.computeLineDistances();
          angleEdge.visible = index < lastIndex || this.closed;
        }
        //angle arcs
        {
          let angleArc = this.angleArcs[index];
          angleArc.position.copy(point.position);

          let geometry = new THREE.CircleGeometry(
            2,
            328,
            -Math.PI / 2,
            this.getAngleFromNorth(point, nextPoint)
          );
          angleArc.geometry = geometry;

          angleArc.geometry.verticesNeedUpdate = true;
          angleArc.geometry.computeBoundingSphere();

          angleArc.visible = index < lastIndex || this.closed;
        }

        // edge labels
        {
          let edgeLabel = this.edgeLabels[i];

          let center = new THREE.Vector3().add(point.position);
          center.add(nextPoint.position);
          center = center.multiplyScalar(0.5);
          let distance = point.position.distanceTo(nextPoint.position);

          edgeLabel.position.copy(center);

          let suffix = this.unit;
          // if (suffix === "ft") {
          // }
          // if (suffix === "in") {
          //   distance = distance * 12;
          // }

          let txtLength = distance;
          let quaterInchString;
          // let quaterNumber8 = suffix === "ft" ? Math.round((((txtLength%1)*12)%1)*8) : Math.round((txtLength%1)*8);

          // inchNumber = suffix === "ft" ? Math.floor((txtLength%1)*12) : Math.floor(txtLength);

          let quaterNumber8 = Math.round((((txtLength%1)*12)%1)*8);
          let inchNumber =  Math.floor((txtLength%1)*12);
          
          if(quaterNumber8 === 0){
            quaterInchString = '';
          }else if(quaterNumber8%2 === 1){
            quaterInchString = `-${quaterNumber8}/8`;
          }else{
            if(quaterNumber8 === 8){
              quaterInchString = '';
              inchNumber += 1;
            }else if(quaterNumber8 === 4){
              quaterInchString = '-1/2';
            }else{
              quaterInchString = `-${quaterNumber8/2}/4`;
            }

          }

          if(suffix ===  "ft") {
            edgeLabel.setText(`${Math.floor(txtLength)}' ${inchNumber}${quaterInchString}"`)
          }else{
              edgeLabel.setText(`${inchNumber + Math.floor(txtLength)*12}${quaterInchString}"`)
          }

          edgeLabel.visible =
            this.showDistances &&
            (index < lastIndex || this.closed) &&
            this.points.length >= 2 &&
            distance > 0;
          
          if(i<lastIndex-1) this.sidesLength.push(txtLength);
        }

        //edge number labels
        {
          let edgeNumberLabel = this.edgeNumberLabels[i];

          let center = new THREE.Vector3().add(point.position);
          center.add(nextPoint.position);
          center = center.multiplyScalar(0.5);

          edgeNumberLabel.position.copy(center);
          edgeNumberLabel.translateOnAxis(axisPerp, 5);
          edgeNumberLabel.setText(`${i + 1}`);
          edgeNumberLabel.visible =
            this.showEdgeNumbers &&
            (index < lastIndex || this.closed) &&
            this.points.length >= 2;
        }

        // angle labels
        {
          let angleLabel = this.angleLabels[i];
          let angle = this.getAngleFromNorth(point, nextPoint);

          let dir = nextPoint.position.clone().sub(previousPoint.position);
          dir.multiplyScalar(0.5);
          dir = previousPoint.position
            .clone()
            .add(dir)
            .sub(point.position)
            .normalize();

          let dist = Math.min(
            point.position.distanceTo(previousPoint.position),
            point.position.distanceTo(nextPoint.position)
          );
          dist = dist / 9;

          let labelPos = point.position.clone().add(dir.multiplyScalar(dist));
          angleLabel.position.copy(labelPos);

          let msg = (angle * (180.0 / Math.PI)).toFixed(1) + "°";
          angleLabel.setText(msg);

          angleLabel.visible =
            this.showAngles &&
            (index < lastIndex || this.closed) &&
            this.points.length >= 3 &&
            angle > 0;
        }
      }
    }
  }

  updateFinalDrawing(distanceFromGP) {
    if (this.points.length === 0) {
      return;
    } else if (this.points.length === 1) {
      return;
    }
    this.sidesLengthforQuote = [];
    let lastIndex = this.points.length - 1;
    this.drawing.visible = true;
    this.drawing.children.forEach((child) => this.drawing.remove(child));

    const edges = [];
    const dimensionLines = [];
    const cornerAngles = {};

    for (let i = 0; i <= lastIndex; i++) {
      let index = i;
      let nextIndex = i + 1 > lastIndex ? 0 : i + 1;
      let previousIndex = i === 0 ? lastIndex : i - 1;

      let point = this.points[index];
      let nextPoint = this.points[nextIndex];
      let previousPoint = this.points[previousIndex];

      if (i < lastIndex) {
        const axisPerp = new THREE.Vector3();
        const axisAlign = new THREE.Vector3()
          .add(nextPoint.position.clone())
          .sub(point.position.clone())
          .normalize();
        const axisY = new THREE.Vector3(0, 1, 0);
        axisPerp.crossVectors(axisY, axisAlign).normalize();
        const object1 = new THREE.Object3D();
        const object2 = new THREE.Object3D();

        //floor edge
        {
          const points = [];
          points.push(new THREE.Vector3(0, 0, 0));
          points.push(nextPoint.position.clone().sub(point.position));

          const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);

          lineGeometry.verticesNeedUpdate = true;
          lineGeometry.computeBoundingSphere();
          const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x000000,
            linewidth: 10,
          });
          const edge = new THREE.Line(lineGeometry, lineMaterial);

          edge.position.copy(point.position);
          edge.computeLineDistances();
          this.drawing.add(edge);
          edges.push(edge);
        }

        //dimensionLine
        //create dimension Lines
        {
          object1.position.copy(point.position.clone());
          object1.translateOnAxis(axisPerp, distanceFromGP >= 0 ? -1.5 : 1.5);
          object2.position.copy(nextPoint.position.clone());
          object2.translateOnAxis(axisPerp, distanceFromGP >= 0 ? -1.5 : 1.5);

          const point1 = new THREE.Vector3(0, 0, 0);
          point1.copy(object1.position);

          const point2 = new THREE.Vector3(0, 0, 0);
          point2.copy(object2.position);

          const lineGeometry1 = new THREE.BufferGeometry().setFromPoints([
            point1,
            point2,
          ]);
          const lineGeometry2 = new THREE.BufferGeometry().setFromPoints([
            point.position,
            point1,
          ]);
          const lineGeometry3 = new THREE.BufferGeometry().setFromPoints([
            nextPoint.position,
            point2,
          ]);

          const lineMaterial = new THREE.LineDashedMaterial({
            color: 0x0000ff,
            linewidth: 10,
            dashSize: 0.3,
            gapSize: 0.1,
          });

          const dimensionLine = new THREE.Line(lineGeometry1, lineMaterial);
          const dimensionSupportLine1 = new THREE.Line(
            lineGeometry2,
            lineMaterial
          );
          const dimensionSupportLine2 = new THREE.Line(
            lineGeometry3,
            lineMaterial
          );
          dimensionLine.computeLineDistances();
          dimensionSupportLine1.computeLineDistances();
          dimensionSupportLine2.computeLineDistances();

          this.drawing.add(
            dimensionLine,
            dimensionSupportLine1,
            dimensionSupportLine2
          );
          dimensionLines.push(
            dimensionLine,
            dimensionSupportLine1,
            dimensionSupportLine2
          );

          // dimension labels in ft and in
          {
            //label in ft 
            let edgeLabel = new TextSprite();
            edgeLabel.setBorderColor({ r: 255, g: 255, b: 255, a: 0.1 });
            edgeLabel.setBackgroundColor({ r: 255, g: 255, b: 255, a: 0.2 });
            edgeLabel.scale.set(7, 7, 7);
            edgeLabel.material.depthTest = false;
            edgeLabel.fontsize = 14;
            let edgeLabel2 = new TextSprite();
            edgeLabel2.setBorderColor({ r: 0, g: 0, b: 0, a: 0.001 });
            edgeLabel2.setTextColor({ r: 255, g: 255, b: 255, a: 1 });
            edgeLabel2.setBackgroundColor({ r: 255, g: 255, b: 255, a: 0.2 });
            edgeLabel2.scale.set(10, 10, 10);
            edgeLabel2.material.depthTest = false;
            edgeLabel2.fontsize = 12;

            let center = new THREE.Vector3().add(point1);
            center.add(point2);
            center = center.multiplyScalar(0.5);
            let distance = point1.distanceTo(point2);

            //
          let txtLength = distance;
          let quaterInchString;

          let quaterNumber8 = Math.round((((txtLength%1)*12)%1)*8);
          let inchNumber =  Math.floor((txtLength%1)*12);
          
          if(quaterNumber8 === 0){
            quaterInchString = '';
          }else if(quaterNumber8%2 === 1){
            quaterInchString = `-${quaterNumber8}/8`;
          }else{
            if(quaterNumber8 === 8){
              quaterInchString = '';
              inchNumber += 1;
            }else if(quaterNumber8 === 4){
              quaterInchString = '-1/2';
            }else{
              quaterInchString = `-${quaterNumber8/2}/4`;
            }
          }
            let suffix = this.unit;
            //label in ft
            edgeLabel.position.copy(center.clone());

            edgeLabel.setText(`${Math.floor(txtLength)}' ${inchNumber}${quaterInchString}"`)
            this.drawing.add(edgeLabel);

            // label in in

            let objectSupportforInLabel = new THREE.Object3D();
            objectSupportforInLabel.position.copy(center.clone());
            objectSupportforInLabel.translateOnAxis(axisPerp, -8);

            edgeLabel2.position.copy(objectSupportforInLabel.position.clone());
            // edgeLabel2.setText(`${(distance * 12).toFixed(2)}"`);
            edgeLabel2.setText(`${Math.floor(txtLength) * 12 + inchNumber}${quaterInchString}"`)
            this.drawing.add(edgeLabel2);
          }
        }

        //create edge number labels
        {
          object1.position.copy(point.position.clone());
          object1.translateOnAxis(axisPerp, 5);
          object2.position.copy(nextPoint.position.clone());
          object2.translateOnAxis(axisPerp, 5);

          const point1 = new THREE.Vector3(0, 0, 0);
          point1.copy(object1.position);

          const point2 = new THREE.Vector3(0, 0, 0);
          point2.copy(object2.position);

          let edgeLabel = new TextSprite();
          edgeLabel.setBorderColor({ r: 255, g: 0, b: 0, a: 1 });
          edgeLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 0 });
          // edgeLabel.setTextColor({ r: 0, g: 0, b: 0, a: 1 })
          edgeLabel.setBorderThickness(3);
          edgeLabel.scale.set(8, 8, 8);
          edgeLabel.material.depthTest = false;
          edgeLabel.fontsize = 16;

          let center = new THREE.Vector3().add(point1);
          center.add(point2);
          center = center.multiplyScalar(0.5);

          edgeLabel.position.copy(center);

          edgeLabel.setText(`${index + 1}`);
          this.drawing.add(edgeLabel);
        }

        //finding corner angles details
        {
          let prevIndex = index === 0 ? previousIndex - 1 : previousIndex;
          const nextVector = new THREE.Vector3().subVectors(
            nextPoint.position,
            point.position
          );
          const previousVector = new THREE.Vector3().subVectors(
            previousPoint.position,
            point.position
          );

          //angle diff is inside or outside corner angle
          const angleDiff = nextVector.angleTo(previousVector);

          const previousVectorfromNextVector = nextVector
            .clone()
            .applyAxisAngle(new THREE.Vector3(0, 1, 0), angleDiff);
          const alignedAngle =
            (previousVectorfromNextVector.angleTo(previousVector) * 180) /
            Math.PI;

          if (index === 0) {
            cornerAngles[prevIndex] = { start: {}, end: {} };
          }
          if (index !== lastIndex - 1) {
            cornerAngles[index] = { start: {}, end: {} };
          }

          cornerAngles[index].start.angle =
            index === 0 ? 0 : Math.round((angleDiff * 180) / Math.PI/SNAP_ANGLE_DEGREE)*SNAP_ANGLE_DEGREE;

          cornerAngles[index].start.type =
            index === 0 ? "none" : alignedAngle === 0 ? "inside" : "outside";

          cornerAngles[prevIndex].end = cornerAngles[index].start;
        }
      }

      //make previous drawing invisible
      if (i < lastIndex) {
        //original sphere invisible
        let sphere = this.spheres[index];
        sphere.visible = false;
        // edges
        let edge = this.edges[index];
        edge.visible = false;
        //angle support line from north
        let angleEdge = this.angleEdges[index];
        angleEdge.visible = false;
        //angle arcs
        let angleArc = this.angleArcs[index];
        angleArc.visible = false;
        // edge labels
        let edgeLabel = this.edgeLabels[i];
        edgeLabel.visible = false;
        //edge number labels
        let edgeNumberLabel = this.edgeNumberLabels[i];
        edgeNumberLabel.visible = false;
        // angle labels
        let angleLabel = this.angleLabels[i];
        angleLabel.visible = false;
      }
    }

    // creating updated glass panels and angles arc
    for (let i = 0; i <= lastIndex; i++) {
      let index = i;
      let nextIndex = i + 1 > lastIndex ? 0 : i + 1;
      let previousIndex = i === 0 ? lastIndex : i - 1;

      let point = this.points[index];
      let nextPoint = this.points[nextIndex];
      let previousPoint = this.points[previousIndex];

      if (i < lastIndex) {
        const axisPerp = new THREE.Vector3();
        const axisAlign = new THREE.Vector3()
          .add(nextPoint.position.clone())
          .sub(point.position.clone())
          .normalize();
        const axisY = new THREE.Vector3(0, 1, 0);
        axisPerp.crossVectors(axisY, axisAlign).normalize();

        //create glass panels
        {
          const sideLength = point.position.distanceTo(nextPoint.position); //always in ft

          const snapAngle = SNAP_ANGLE_DEGREE;

          const sideLengthinInches = Math.round(sideLength * 12/SNAP_DISTANCE)*SNAP_DISTANCE; //snapped to 1/8th inch


          const cornerAnglesInfo = cornerAngles[i];

          const adjustedSideLength =
            sideLengthinInches +
            11 - SPIGOT_DISTANCES[cornerAnglesInfo.start.type][
              Math.round(cornerAnglesInfo.start.angle / snapAngle) * snapAngle
            ] / 2 +
            11 - SPIGOT_DISTANCES[cornerAnglesInfo.end.type][ Math.round(cornerAnglesInfo.end.angle / snapAngle) * snapAngle] / 2;
          
          

          this.sidesLengthforQuote.push([sideLengthinInches, adjustedSideLength.toFixed(1)]);
          
          const panelPositions = this.calculatePanelPositions(
            adjustedSideLength,
            SPIGOT_DISTANCES[cornerAnglesInfo.start.type][
              Math.round(cornerAnglesInfo.start.angle / snapAngle) * snapAngle
            ]/2 - 10

          );

          for (let i = 0; i < panelPositions.length; i++) {
            const panelPos = panelPositions[i];

            const panelGeometry = new THREE.BoxGeometry(
              panelPos.width,
              0.000001,
              PANEL_HEIGHT
            );
            const panelMaterial = new THREE.MeshBasicMaterial({
              color: index % 2 === 0 ? 0xaddef0 : 0xaddefe,
              transparent: true,
              opacity: 0.8,
            });

            const panel = new THREE.Mesh(panelGeometry, panelMaterial);
            //align the panel in edge's direction
            panel.quaternion.setFromUnitVectors(
              new THREE.Vector3(1, 0, 0),
              axisAlign
            );
            //move to start point of edge
            panel.position.copy(point.position.clone());
            //move the panel along edge to closer position
            panel.translateOnAxis(new THREE.Vector3(1, 0, 0), panelPos.x);
            //move the panel's edge to near line's edge
            panel.translateOnAxis(
              new THREE.Vector3(0, 0, -1),
              distanceFromGP !== 0
                ? ((PANEL_HEIGHT / 2) * distanceFromGP) /
                    Math.abs(distanceFromGP) +
                    distanceFromGP / 12
                : PANEL_HEIGHT / 2
            );

            this.drawing.add(panel);

            //panel label
            {
              var panelLabel = new TextSprite();
              panelLabel.setBorderColor({ r: 255, g: 255, b: 255, a: 0.01 });
              panelLabel.setBackgroundColor({
                r: 255,
                g: 255,
                b: 255,
                a: 0.02,
              });
              panelLabel.scale.set(8, 8, 8);
              panelLabel.material.depthTest = false;
              panelLabel.fontsize = 12;
              panelLabel.setText(`${panelPos.width * 12}"`);
              panel.add(panelLabel);
            }

            //create spigot edges
            {
              const spigotFirstGeometry = new THREE.BoxGeometry(
              0.05,
              0.000001,
              SPIGOT_LENGTH
            );
              const spigotMaterial = new THREE.MeshBasicMaterial({
                color: 0x000000,
                transparent: true,
                opacity: 0.6,
              });
              const spigotMeshFirst = new THREE.Mesh(spigotFirstGeometry, spigotMaterial);

              panel.add(spigotMeshFirst);
              spigotMeshFirst.position.set(panelPos.width/2 - 10/12, 0.01, -PANEL_HEIGHT / 2 + SPIGOT_LENGTH/4);
              const spigotMeshSecond = new THREE.Mesh(spigotFirstGeometry, spigotMaterial);
              panel.add(spigotMeshSecond);
              spigotMeshSecond.position.set(-panelPos.width/2 + 10/12, 0.01, -PANEL_HEIGHT / 2 + SPIGOT_LENGTH/4);
            }
          }
        }

        //create angle arcs
        if (index > 0) {
          const cornerAnglesInfo = cornerAngles[i].start;

          const northAngleNext = this.getAngleFromNorth(point, nextPoint);
          const northAnglePrevious = this.getAngleFromNorth(
            point,
            previousPoint
          );
          const angleDiffInside = northAnglePrevious - northAngleNext;

          const arcGeometry = new THREE.TorusGeometry(
            5,
            0.025,
            12,
            100,
            this.getAngleBetweenLines(point, previousPoint, nextPoint)
          );
          const arcMaterial = new THREE.MeshBasicMaterial({
            color: this.angleLineColor,
            linewidth: 2,
          });
          const angleArc = new THREE.Mesh(arcGeometry, arcMaterial);

          angleArc.rotation.x = Math.PI / 2;
          if (cornerAnglesInfo.type === "outside") {
            angleArc.rotation.z = northAngleNext - Math.PI / 2;
          } else {
            angleArc.rotation.z = northAnglePrevious - Math.PI / 2;
          }

          angleArc.position.copy(point.position);

          angleArc.geometry.verticesNeedUpdate = true;
          angleArc.geometry.computeBoundingSphere();

          // this.drawing.add(angleArc);

          //angle label
          {
            let edgeNextAlignment = new THREE.Vector3()
              .add(nextPoint.position.clone())
              .sub(point.position.clone())
              .normalize();
            let edgePreviousAlignment = new THREE.Vector3()
              .add(previousPoint.position.clone())
              .sub(point.position.clone())
              .normalize();
            let angleCenterAlignment = new THREE.Vector3()
              .add(edgeNextAlignment)
              .add(edgePreviousAlignment)
              .normalize();

            //angle label
            var angleLabel = new TextSprite();
            angleLabel.setBorderColor({ r: 255, g: 255, b: 255, a: 0.01 });
            angleLabel.setBackgroundColor({ r: 255, g: 255, b: 255, a: 0.02 });
            angleLabel.setTextColor({ r: 255, g: 248, b: 220, a: 1 });
            angleLabel.scale.set(10, 10, 10);
            angleLabel.material.depthTest = false;
            angleLabel.fontsize = 12;
            angleLabel.setText(
              `( ${cornerAnglesInfo.type} ${cornerAnglesInfo.angle}° )`
            );
            angleLabel.position.copy(point.position.clone());
            angleLabel.translateOnAxis(angleCenterAlignment, -5);
            // this.drawing.add(angleLabel);
          }
        }
      }
    }
  }

  getPointInBetweenByPerc(pointA, pointB, percentage) {
    var dir = pointB.clone().sub(pointA);
    var len = dir.length();
    dir = dir.normalize().multiplyScalar(len * percentage);
    return pointA.clone().add(dir);
  }

  calculatePanelPositions(sideLengthinInches, firstGap) {
    const panelInfo = glassCalculator(sideLengthinInches);
    const smallPanelWidth = panelInfo[0];
    const largePanelWidth = panelInfo[0] + 2;

    const noOfSmallPanels = panelInfo[1];
    const noOfLargePanels = panelInfo[2];
    const totalPanels = panelInfo[3];

    const availableGap =
      sideLengthinInches -
      smallPanelWidth * noOfSmallPanels -
      largePanelWidth * noOfLargePanels -
      totalPanels -
      1;

    let xPos = smallPanelWidth / 2; //the rectangle is centered need to move by width/2

    xPos += firstGap; //add first gap value

    const panelPositions = [];
    for (let i = 1; i <= noOfSmallPanels; i++) {
      if (i !== totalPanels) {
        const smallPanelInfo = { x: xPos / 12, width: smallPanelWidth / 12 };

        panelPositions.push(smallPanelInfo);
        xPos += smallPanelWidth;
        xPos += 1;
      }
    }

    if (noOfLargePanels > 0) {
      //account for larger width
      xPos += 1;
    }

    for (let i = 1; i <= noOfLargePanels; i++) {
      if (i !== totalPanels - noOfSmallPanels) {
        const largePanelInfo = { x: xPos / 12, width: largePanelWidth / 12 };
        panelPositions.push(largePanelInfo);
        xPos += largePanelWidth;
        xPos += 1; //add 1 inch for the gap
      }
    }

    const lastPanelWidth =
      noOfLargePanels > 0 ? largePanelWidth : smallPanelWidth;
    {
      xPos += availableGap;
      const lastPanelInfo = { x: xPos / 12, width: lastPanelWidth / 12 };
      panelPositions.push(lastPanelInfo);
      xPos += lastPanelWidth;
      xPos += 1;
    }

    return panelPositions;
  }

  updateEdgeLabels(sidesLength, northAngles) {
    this.updateLabels(sidesLength, northAngles);
  }

  updateAngleLabels(sidesLength, northAngles) {
    this.updateLabels(sidesLength, northAngles);
  }

  updateLabels(sidesLength, northAngles) {
    const points = [];
    points.push(this.points[0]);
    for (let i = 0; i < sidesLength.length; i++) {
      const point = points[points.length - 1];
      const length = sidesLength[i];
      const angle = northAngles[i];
      const newPoint = this.getNewPoint(point, length, angle);
      points.push(newPoint);
    }
    this.points = points;
    this.update();
  }

  getNewPoint(point, length, angle) {
    const newPoint = new THREE.Object3D();
    newPoint.position.set(point.position.x, point.position.y, point.position.z);

    const newAxis = new THREE.Vector3(0, 0, -1);
    const quaternion = new THREE.Quaternion();
    quaternion.setFromAxisAngle(
      new THREE.Vector3(0, -1, 0),
      (angle / 180) * Math.PI
    );
    newAxis.applyQuaternion(quaternion);

    newPoint.translateOnAxis(newAxis, length);

    return newPoint;
  }

  getOffestForPanel() {
    //when outside corner
    /*
    when it is outside corner thwn we need 2in extra gap on that corner
    when it is inside corner then we can give extra 1.25in + 1 to the panel length 
    */
  }
}




ThreeFC.jsx (./src/components/Canvas/ThreeFC.jsx)


import React, { useEffect, useState, useRef } from "react";
import {ThreeAppClass} from "./ThreeAppClass.jsx";
import { appViewContainer } from "../Context/sceneContext.jsx";

const ThreeScene = () => {

    const mount = useRef(null);

    const windowSize = useWindowSize();

    const {threeScene, setThreeScene, numberOfSides, setNumberOfSides, setSidesLength, setNorthAngles, setShouldDraw, shouldDraw, isUnitFt, setCanChangeUnit} = appViewContainer();


    useEffect(() => {
        if(windowSize.width === undefined) return;
        if(threeScene !== null) {
            threeScene.resize({ width: windowSize.width, height: windowSize.height });
            return;}
        setThreeScene(new ThreeAppClass({ 
          size: { width: windowSize.width, height: windowSize.height },
          onSetNumberOfSides: (numberOfSides) => setNumberOfSides(numberOfSides),
          onSetSidesLength: (sidesLength) => setSidesLength(sidesLength), 
          onSetNorthAngles: (northAngles) => setNorthAngles(northAngles),
          onIsUnitFt: () => isUnitFt,
          onSetCanChangeUnit: (canChangeUnit) => setCanChangeUnit(canChangeUnit),
          }));
    }, [windowSize]);

    
    const renderViewport = () => {
        if(!threeScene) return;
        setTimeout(() => {
            threeScene.renderViewport(mount);
            }, 100);
    };

    useEffect(renderViewport, [threeScene, mount]);

    return <div ref={mount} />;

};

function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
    height: undefined,
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    
    // Add event listener
    window.addEventListener("resize", handleResize);
     
    // Call handler right away so state gets updated with initial window size
    handleResize();
    
    // Remove event listener on cleanup
    return () => window.removeEventListener("resize", handleResize);
  }, []); // Empty array ensures that effect is only run on mount
  return windowSize;
}

export default ThreeScene;



ThreeAppClass.jsx (./src/components/Canvas/ThreeAppClass.jsx)

import React, { Component } from "react";
import * as THREE from "three";
import { Measure } from "./DrawTool.js";
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'


export class ThreeAppClass {
  constructor(settings) {
    this.settings = settings;
    this.init();
  }

  init() {
    this.size = this.settings.size;

    this.onSetNumberOfSides = this.settings.onSetNumberOfSides;
    this.onSetSidesLength = this.settings.onSetSidesLength;
    this.onSetNorthAngles = this.settings.onSetNorthAngles;
    this.onIsUnitFt = this.settings.onIsUnitFt;
    this.onSetCanChangeUnit = this.settings.onSetCanChangeUnit;

    this.scene = new THREE.Scene();
    this.shouldDraw = true;
    this.measure = null;

    this.addRenderer();

    this.addCamera();

    this.addLight();

    this.addContent();

    this.renderScene();

    this.start();

    this.setMouseEventListeners();
  }

  addRenderer() {
    //Add Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setClearColor("#f1f5f9");//"#263238");
    this.renderer.setSize(this.size.width, this.size.height);

    this.renderer.setPixelRatio(window.devicePixelRatio);
  }

  addCamera() {
    //add Camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      this.size.width / this.size.height,
      0.1,
      1000
    );
    this.camera.position.y = 50;
    this.camera.lookAt(new THREE.Vector3(0, 0, -1));
    this.cameraAspect = (this.size.width / this.size.height).toFixed(4);
  }

  addLight() {
    //LIGHTS
    var lights = [];
    lights[0] = new THREE.PointLight(0x304ffe, 1, 0);
    lights[1] = new THREE.PointLight(0xffffff, 1, 0);
    lights[2] = new THREE.PointLight(0xffffff, 1, 0);
    lights[0].position.set(0, 200, 0);
    lights[1].position.set(100, 200, 100);
    lights[2].position.set(-100, -200, -100);
    this.scene.add(lights[0]);
    this.scene.add(lights[1]);
    this.scene.add(lights[2]);
  }

  addContent() {
    this.gridHelperFt = new THREE.GridHelper(1000, 1000, "#373f44", "#373f44");
    // this.gridHelperFt.position.y = -0.01;
    this.gridHelperFt.material.transparent = true;
    this.gridHelperFt.material.opacity = 0.1;

    this.gridHelperIn = new THREE.GridHelper(1000, 1000*12, "#373f44", "#373f44");
    // this.gridHelperIn.position.y = -0.01;
    this.gridHelperIn.material.transparent = true;
    this.gridHelperIn.material.opacity = 0.1;

    this.scene.add(this.gridHelperFt, this.gridHelperIn);

    let axesHelper = new THREE.AxesHelper( 1000 );
    // this.scene.add( axesHelper );

  }

  renderScene = () => {
    if (this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }
  };

  start = () => {
    if (!this.frameId) {
      this.frameId = requestAnimationFrame(this.animate);
      this.controls = new OrbitControls(this.camera, this.renderer.domElement)
      this.controls.enableRotate = false;
      // controls.enablePan = false;
    }
  };

  restartCanvas = (isUnitFt) => {
    this.gridHelperFt.visible = true;
    
    this.onSetNumberOfSides(0);
    this.onSetSidesLength([]);
    this.onSetNorthAngles([]);
    this.onSetCanChangeUnit(false);

    // this.onIsUnitFt = isUnitFt

    this.shouldDraw = true;
    this.scene.children.forEach(child => {
      if (child.name === "measure") {
        this.scene.remove(child);
      }
    })
    this.measure = null;
    this.renderScene();
  }

  setMouseEventListeners() {
    this.renderer.domElement.addEventListener("mousemove", (e) => {
      this.onMouseMove(e);
    });

    this.renderer.domElement.addEventListener("mouseup", (e) => {
      this.onMouseUp(e);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.shouldDraw) {
        this.shouldDraw = false;
        this.measure.removeMarker(this.measure.points.length - 1);
        this.onSetCanChangeUnit(true);
      }
      this.renderScene();
    });
  }
  onMouseMove(e) {
    if (!this.shouldDraw) return;
    const mousePos = this.getMousePos(e);

    if (this.measure === null) {
      this.measure = new Measure();
      const unit = this.onIsUnitFt() ? "ft" : "in";
      this.measure.init(this.scene, unit);
      // this.measure.updateInitialUnit(this.onIsUnitFt);
      this.measure.addMarker(mousePos);
      this.measure.setPosition(this.measure.points.length - 1, mousePos)
      return;
    }
    this.measure.setPosition(this.measure.points.length - 1, mousePos);
    
    this.renderScene();
  }
  onMouseUp(e) {
    if (!this.shouldDraw) return;

    if (e.button === 0) {
      const mousePos = this.getMousePos(e);
      this.measure.addMarker(mousePos);
      this.measure.setPosition(this.measure.points.length - 1, mousePos);
      if(this.measure.points.length > 2) {
        this.onSetNumberOfSides(this.measure.points.length - 2);
        this.onSetSidesLength(this.measure.sidesLength);
        this.onSetNorthAngles(this.measure.northAngles)

      }
    } else {
      this.measure.removeMarker(this.measure.points.length - 1);
      this.shouldDraw = false;
    }
    this.renderScene();
  }

  getMousePos(e) {
    const canvas = this.renderer.domElement;

    const { top, left } = this.getOffset(canvas);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    var vector = new THREE.Vector2();
    vector.set(
      ((e.clientX - left) / width) * 2 - 1,
      -((e.clientY - top) / height) * 2 + 1
    );

    var raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    raycaster.setFromCamera(vector, this.camera);

    var mouseVectorOnPlane = new THREE.Vector3();
    var planeXZ = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    raycaster.ray.intersectPlane(planeXZ, mouseVectorOnPlane);
    return mouseVectorOnPlane;
  }

  getOffset = (el) => {
    let x = 0;
    let y = 0;
    while (el && !Number.isNaN(el.offsetLeft) && !Number.isNaN(el.offsetTop)) {
      x += el.offsetLeft - el.scrollLeft;
      y += el.offsetTop - el.scrollTop;
      el = el.offsetParent;
    }
    return { top: y, left: x };
  };

  animate = () => {
    this.renderScene();
    this.gridHelperIn.visible = this.camera.position.y < 20;
    this.frameId = window.requestAnimationFrame(this.animate);
  };

  resize(size) {
    this.size = size;
    const width = this.size.width;
    const height = this.size.height;
    this.camera.aspect = width / height;
    this.cameraAspect = (width / height).toFixed(4);

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
  }

  renderViewport = (mount) => {
    if (mount.current && !this.mount) {
      this.mount = mount.current;
      this.mount.appendChild(this.renderer.domElement);
    }
  };

  generateFinalDrawing = ( distanceFromGP) => {
    this.gridHelperFt.visible = false;
    this.measure.updateFinalDrawing(distanceFromGP);

    this.renderer.setPixelRatio(window.devicePixelRatio);
  }

}




LineSegmentsGeometry.js (./src/components/Canvas/lines/LineSegmentsGeometry.js)

import {
	Box3,
	Float32BufferAttribute,
	InstancedBufferGeometry,
	InstancedInterleavedBuffer,
	InterleavedBufferAttribute,
	Sphere,
	Vector3,
	WireframeGeometry
} from 'three';

var LineSegmentsGeometry = function () {

	InstancedBufferGeometry.call( this );

	this.type = 'LineSegmentsGeometry';

	var positions = [ - 1, 2, 0, 1, 2, 0, - 1, 1, 0, 1, 1, 0, - 1, 0, 0, 1, 0, 0, - 1, - 1, 0, 1, - 1, 0 ];
	var uvs = [ - 1, 2, 1, 2, - 1, 1, 1, 1, - 1, - 1, 1, - 1, - 1, - 2, 1, - 2 ];
	var index = [ 0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5, 6, 7, 5 ];

	this.setIndex( index );
	this.setAttribute( 'position', new Float32BufferAttribute( positions, 3 ) );
	this.setAttribute( 'uv', new Float32BufferAttribute( uvs, 2 ) );

};

LineSegmentsGeometry.prototype = Object.assign( Object.create( InstancedBufferGeometry.prototype ), {

	constructor: LineSegmentsGeometry,

	isLineSegmentsGeometry: true,

	applyMatrix4: function ( matrix ) {

		var start = this.attributes.instanceStart;
		var end = this.attributes.instanceEnd;

		if ( start !== undefined ) {

			start.applyMatrix4( matrix );

			end.applyMatrix4( matrix );

			start.needsUpdate = true;

		}

		if ( this.boundingBox !== null ) {

			this.computeBoundingBox();

		}

		if ( this.boundingSphere !== null ) {

			this.computeBoundingSphere();

		}

		return this;

	},

	setPositions: function ( array ) {

		var lineSegments;

		if ( array instanceof Float32Array ) {

			lineSegments = array;

		} else if ( Array.isArray( array ) ) {

			lineSegments = new Float32Array( array );

		}

		var instanceBuffer = new InstancedInterleavedBuffer( lineSegments, 6, 1 ); // xyz, xyz

		this.setAttribute( 'instanceStart', new InterleavedBufferAttribute( instanceBuffer, 3, 0 ) ); // xyz
		this.setAttribute( 'instanceEnd', new InterleavedBufferAttribute( instanceBuffer, 3, 3 ) ); // xyz

		//

		this.computeBoundingBox();
		this.computeBoundingSphere();

		return this;

	},

	setColors: function ( array ) {

		var colors;

		if ( array instanceof Float32Array ) {

			colors = array;

		} else if ( Array.isArray( array ) ) {

			colors = new Float32Array( array );

		}

		var instanceColorBuffer = new InstancedInterleavedBuffer( colors, 6, 1 ); // rgb, rgb

		this.setAttribute( 'instanceColorStart', new InterleavedBufferAttribute( instanceColorBuffer, 3, 0 ) ); // rgb
		this.setAttribute( 'instanceColorEnd', new InterleavedBufferAttribute( instanceColorBuffer, 3, 3 ) ); // rgb

		return this;

	},

	fromWireframeGeometry: function ( geometry ) {

		this.setPositions( geometry.attributes.position.array );

		return this;

	},

	fromEdgesGeometry: function ( geometry ) {

		this.setPositions( geometry.attributes.position.array );

		return this;

	},

	fromMesh: function ( mesh ) {

		this.fromWireframeGeometry( new WireframeGeometry( mesh.geometry ) );

		// set colors, maybe

		return this;

	},

	fromLineSegments: function ( lineSegments ) {

		var geometry = lineSegments.geometry;

		if ( geometry.isGeometry ) {

			this.setPositions( geometry.vertices );

		} else if ( geometry.isBufferGeometry ) {

			this.setPositions( geometry.attributes.position.array ); // assumes non-indexed

		}

		// set colors, maybe

		return this;

	},

	computeBoundingBox: function () {

		var box = new Box3();

		return function computeBoundingBox() {

			if ( this.boundingBox === null ) {

				this.boundingBox = new Box3();

			}

			var start = this.attributes.instanceStart;
			var end = this.attributes.instanceEnd;

			if ( start !== undefined && end !== undefined ) {

				this.boundingBox.setFromBufferAttribute( start );

				box.setFromBufferAttribute( end );

				this.boundingBox.union( box );

			}

		};

	}(),

	computeBoundingSphere: function () {

		var vector = new Vector3();

		return function computeBoundingSphere() {

			if ( this.boundingSphere === null ) {

				this.boundingSphere = new Sphere();

			}

			if ( this.boundingBox === null ) {

				this.computeBoundingBox();

			}

			var start = this.attributes.instanceStart;
			var end = this.attributes.instanceEnd;

			if ( start !== undefined && end !== undefined ) {

				var center = this.boundingSphere.center;

				this.boundingBox.getCenter( center );

				var maxRadiusSq = 0;

				for ( var i = 0, il = start.count; i < il; i ++ ) {

					vector.fromBufferAttribute( start, i );
					maxRadiusSq = Math.max( maxRadiusSq, center.distanceToSquared( vector ) );

					vector.fromBufferAttribute( end, i );
					maxRadiusSq = Math.max( maxRadiusSq, center.distanceToSquared( vector ) );

				}

				this.boundingSphere.radius = Math.sqrt( maxRadiusSq );

				if ( isNaN( this.boundingSphere.radius ) ) {

					console.error( 'THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.', this );

				}

			}

		};

	}(),

	toJSON: function () {

		// todo

	},

	applyMatrix: function ( matrix ) {

		console.warn( 'THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4().' );

		return this.applyMatrix4( matrix );

	}

} );

export { LineSegmentsGeometry };




LineGeometry.js (./src/components/Canvas/lines/LineGeometry.js)

import { LineSegmentsGeometry } from '../lines/LineSegmentsGeometry.js';

var LineGeometry = function () {

	LineSegmentsGeometry.call( this );

	this.type = 'LineGeometry';

};

LineGeometry.prototype = Object.assign( Object.create( LineSegmentsGeometry.prototype ), {

	constructor: LineGeometry,

	isLineGeometry: true,

	setPositions: function ( array ) {

		// converts [ x1, y1, z1,  x2, y2, z2, ... ] to pairs format

		var length = array.length - 3;
		var points = new Float32Array( 2 * length );

		for ( var i = 0; i < length; i += 3 ) {

			points[ 2 * i ] = array[ i ];
			points[ 2 * i + 1 ] = array[ i + 1 ];
			points[ 2 * i + 2 ] = array[ i + 2 ];

			points[ 2 * i + 3 ] = array[ i + 3 ];
			points[ 2 * i + 4 ] = array[ i + 4 ];
			points[ 2 * i + 5 ] = array[ i + 5 ];

		}

		LineSegmentsGeometry.prototype.setPositions.call( this, points );

		return this;

	},

	setColors: function ( array ) {

		// converts [ r1, g1, b1,  r2, g2, b2, ... ] to pairs format

		var length = array.length - 3;
		var colors = new Float32Array( 2 * length );

		for ( var i = 0; i < length; i += 3 ) {

			colors[ 2 * i ] = array[ i ];
			colors[ 2 * i + 1 ] = array[ i + 1 ];
			colors[ 2 * i + 2 ] = array[ i + 2 ];

			colors[ 2 * i + 3 ] = array[ i + 3 ];
			colors[ 2 * i + 4 ] = array[ i + 4 ];
			colors[ 2 * i + 5 ] = array[ i + 5 ];

		}

		LineSegmentsGeometry.prototype.setColors.call( this, colors );

		return this;

	},

	fromLine: function ( line ) {

		var geometry = line.geometry;

		if ( geometry.isGeometry ) {

			this.setPositions( geometry.vertices );

		} else if ( geometry.isBufferGeometry ) {

			this.setPositions( geometry.attributes.position.array ); // assumes non-indexed

		}

		// set colors, maybe

		return this;

	},

	copy: function ( /* source */ ) {

		// todo

		return this;

	}

} );

export { LineGeometry };




Wireframe.js (./src/components/Canvas/lines/Wireframe.js)

import {
	InstancedInterleavedBuffer,
	InterleavedBufferAttribute,
	Mesh,
	Vector3
} from 'three';
import { LineSegmentsGeometry } from '../lines/LineSegmentsGeometry.js';
import { LineMaterial } from '../lines/LineMaterial.js';

var Wireframe = function ( geometry, material ) {

	Mesh.call( this );

	this.type = 'Wireframe';

	this.geometry = geometry !== undefined ? geometry : new LineSegmentsGeometry();
	this.material = material !== undefined ? material : new LineMaterial( { color: Math.random() * 0xffffff } );

};

Wireframe.prototype = Object.assign( Object.create( Mesh.prototype ), {

	constructor: Wireframe,

	isWireframe: true,

	computeLineDistances: ( function () { // for backwards-compatability, but could be a method of LineSegmentsGeometry...

		var start = new Vector3();
		var end = new Vector3();

		return function computeLineDistances() {

			var geometry = this.geometry;

			var instanceStart = geometry.attributes.instanceStart;
			var instanceEnd = geometry.attributes.instanceEnd;
			var lineDistances = new Float32Array( 2 * instanceStart.data.count );

			for ( var i = 0, j = 0, l = instanceStart.data.count; i < l; i ++, j += 2 ) {

				start.fromBufferAttribute( instanceStart, i );
				end.fromBufferAttribute( instanceEnd, i );

				lineDistances[ j ] = ( j === 0 ) ? 0 : lineDistances[ j - 1 ];
				lineDistances[ j + 1 ] = lineDistances[ j ] + start.distanceTo( end );

			}

			var instanceDistanceBuffer = new InstancedInterleavedBuffer( lineDistances, 2, 1 ); // d0, d1

			geometry.setAttribute( 'instanceDistanceStart', new InterleavedBufferAttribute( instanceDistanceBuffer, 1, 0 ) ); // d0
			geometry.setAttribute( 'instanceDistanceEnd', new InterleavedBufferAttribute( instanceDistanceBuffer, 1, 1 ) ); // d1

			return this;

		};

	}() )

} );

export { Wireframe };




WireframeGeometry2.js (./src/components/Canvas/lines/WireframeGeometry2.js)

import {
	WireframeGeometry
} from 'three';
import { LineSegmentsGeometry } from '../lines/LineSegmentsGeometry.js';

var WireframeGeometry2 = function ( geometry ) {

	LineSegmentsGeometry.call( this );

	this.type = 'WireframeGeometry2';

	this.fromWireframeGeometry( new WireframeGeometry( geometry ) );

	// set colors, maybe

};

WireframeGeometry2.prototype = Object.assign( Object.create( LineSegmentsGeometry.prototype ), {

	constructor: WireframeGeometry2,

	isWireframeGeometry2: true

} );

export { WireframeGeometry2 };




Line2.js (./src/components/Canvas/lines/Line2.js)

import { LineSegments2 } from '../lines/LineSegments2.js';
import { LineGeometry } from '../lines/LineGeometry.js';
import { LineMaterial } from '../lines/LineMaterial.js';

var Line2 = function ( geometry, material ) {

	if ( geometry === undefined ) geometry = new LineGeometry();
	if ( material === undefined ) material = new LineMaterial( { color: Math.random() * 0xffffff } );

	LineSegments2.call( this, geometry, material );

	this.type = 'Line2';

};

Line2.prototype = Object.assign( Object.create( LineSegments2.prototype ), {

	constructor: Line2,

	isLine2: true

} );

export { Line2 };




LineMaterial.js (./src/components/Canvas/lines/LineMaterial.js)

import {
	ShaderLib,
	ShaderMaterial,
	UniformsLib,
	UniformsUtils,
	Vector2
} from 'three';

/**
 * parameters = {
 *  color: <hex>,
 *  linewidth: <float>,
 *  dashed: <boolean>,
 *  dashScale: <float>,
 *  dashSize: <float>,
 *  dashOffset: <float>,
 *  gapSize: <float>,
 *  resolution: <Vector2>, // to be set by renderer
 * }
 */

UniformsLib.line = {

	linewidth: { value: 1 },
	resolution: { value: new Vector2( 1, 1 ) },
	dashScale: { value: 1 },
	dashSize: { value: 1 },
	dashOffset: { value: 0 },
	gapSize: { value: 1 }, // todo FIX - maybe change to totalSize
	opacity: { value: 1 }

};

ShaderLib[ 'line' ] = {

	uniforms: UniformsUtils.merge( [
		UniformsLib.common,
		UniformsLib.fog,
		UniformsLib.line
	] ),

	vertexShader:
		`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		varying vec2 vUv;

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		void trimSegment( const in vec4 start, inout vec4 end ) {

			// trim end segment so it terminates between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
			float nearEstimate = - 0.5 * b / a;

			float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

			end.xyz = mix( start.xyz, end.xyz, alpha );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			vUv = uv;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					trimSegment( start, end );

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					trimSegment( end, start );

				}

			}

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec2 ndcStart = clipStart.xy / clipStart.w;
			vec2 ndcEnd = clipEnd.xy / clipEnd.w;

			// direction
			vec2 dir = ndcEnd - ndcStart;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			// perpendicular to dir
			vec2 offset = vec2( dir.y, - dir.x );

			// undo aspect ratio adjustment
			dir.x /= aspect;
			offset.x /= aspect;

			// sign flip
			if ( position.x < 0.0 ) offset *= - 1.0;

			// endcaps
			if ( position.y < 0.0 ) {

				offset += - dir;

			} else if ( position.y > 1.0 ) {

				offset += dir;

			}

			// adjust for linewidth
			offset *= linewidth;

			// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
			offset /= resolution.y;

			// select end
			vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

			// back to clip space
			offset *= clip.w;

			clip.xy += offset;

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,

	fragmentShader:
		`
		uniform vec3 diffuse;
		uniform float opacity;

		#ifdef USE_DASH

			uniform float dashSize;
			uniform float dashOffset;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		varying vec2 vUv;

		void main() {

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			if ( abs( vUv.y ) > 1.0 ) {

				float a = vUv.x;
				float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
				float len2 = a * a + b * b;

				if ( len2 > 1.0 ) discard;

			}

			vec4 diffuseColor = vec4( diffuse, opacity );

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, diffuseColor.a );

			#include <tonemapping_fragment>
			#include <encodings_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`
};

var LineMaterial = function ( parameters ) {

	ShaderMaterial.call( this, {

		type: 'LineMaterial',

		uniforms: UniformsUtils.clone( ShaderLib[ 'line' ].uniforms ),

		vertexShader: ShaderLib[ 'line' ].vertexShader,
		fragmentShader: ShaderLib[ 'line' ].fragmentShader,

		clipping: true // required for clipping support

	} );

	this.dashed = false;

	Object.defineProperties( this, {

		color: {

			enumerable: true,

			get: function () {

				return this.uniforms.diffuse.value;

			},

			set: function ( value ) {

				this.uniforms.diffuse.value = value;

			}

		},

		linewidth: {

			enumerable: true,

			get: function () {

				return this.uniforms.linewidth.value;

			},

			set: function ( value ) {

				this.uniforms.linewidth.value = value;

			}

		},

		dashScale: {

			enumerable: true,

			get: function () {

				return this.uniforms.dashScale.value;

			},

			set: function ( value ) {

				this.uniforms.dashScale.value = value;

			}

		},

		dashSize: {

			enumerable: true,

			get: function () {

				return this.uniforms.dashSize.value;

			},

			set: function ( value ) {

				this.uniforms.dashSize.value = value;

			}

		},

		dashOffset: {

			enumerable: true,

			get: function () {

				return this.uniforms.dashOffset.value;

			},

			set: function ( value ) {

				this.uniforms.dashOffset.value = value;

			}

		},

		gapSize: {

			enumerable: true,

			get: function () {

				return this.uniforms.gapSize.value;

			},

			set: function ( value ) {

				this.uniforms.gapSize.value = value;

			}

		},

		opacity: {

			enumerable: true,

			get: function () {

				return this.uniforms.opacity.value;

			},

			set: function ( value ) {

				this.uniforms.opacity.value = value;

			}

		},

		resolution: {

			enumerable: true,

			get: function () {

				return this.uniforms.resolution.value;

			},

			set: function ( value ) {

				this.uniforms.resolution.value.copy( value );

			}

		}

	} );

	this.setValues( parameters );

};

LineMaterial.prototype = Object.create( ShaderMaterial.prototype );
LineMaterial.prototype.constructor = LineMaterial;

LineMaterial.prototype.isLineMaterial = true;

export { LineMaterial };




LineSegments2.js (./src/components/Canvas/lines/LineSegments2.js)

import {
	InstancedInterleavedBuffer,
	InterleavedBufferAttribute,
	Line3,
	MathUtils,
	Matrix4,
	Mesh,
	Vector3,
	Vector4
} from 'three';
import { LineSegmentsGeometry } from '../lines/LineSegmentsGeometry.js';
import { LineMaterial } from '../lines/LineMaterial.js';

var LineSegments2 = function ( geometry, material ) {

	if ( geometry === undefined ) geometry = new LineSegmentsGeometry();
	if ( material === undefined ) material = new LineMaterial( { color: Math.random() * 0xffffff } );

	Mesh.call( this, geometry, material );

	this.type = 'LineSegments2';

};

LineSegments2.prototype = Object.assign( Object.create( Mesh.prototype ), {

	constructor: LineSegments2,

	isLineSegments2: true,

	computeLineDistances: ( function () { // for backwards-compatability, but could be a method of LineSegmentsGeometry...

		var start = new Vector3();
		var end = new Vector3();

		return function computeLineDistances() {

			var geometry = this.geometry;

			var instanceStart = geometry.attributes.instanceStart;
			var instanceEnd = geometry.attributes.instanceEnd;
			var lineDistances = new Float32Array( 2 * instanceStart.data.count );

			for ( var i = 0, j = 0, l = instanceStart.data.count; i < l; i ++, j += 2 ) {

				start.fromBufferAttribute( instanceStart, i );
				end.fromBufferAttribute( instanceEnd, i );

				lineDistances[ j ] = ( j === 0 ) ? 0 : lineDistances[ j - 1 ];
				lineDistances[ j + 1 ] = lineDistances[ j ] + start.distanceTo( end );

			}

			var instanceDistanceBuffer = new InstancedInterleavedBuffer( lineDistances, 2, 1 ); // d0, d1

			geometry.setAttribute( 'instanceDistanceStart', new InterleavedBufferAttribute( instanceDistanceBuffer, 1, 0 ) ); // d0
			geometry.setAttribute( 'instanceDistanceEnd', new InterleavedBufferAttribute( instanceDistanceBuffer, 1, 1 ) ); // d1

			return this;

		};

	}() ),

	raycast: ( function () {

		var start = new Vector4();
		var end = new Vector4();

		var ssOrigin = new Vector4();
		var ssOrigin3 = new Vector3();
		var mvMatrix = new Matrix4();
		var line = new Line3();
		var closestPoint = new Vector3();

		return function raycast( raycaster, intersects ) {

			if ( raycaster.camera === null ) {

				console.error( 'LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2.' );

			}

			var threshold = ( raycaster.params.Line2 !== undefined ) ? raycaster.params.Line2.threshold || 0 : 0;

			var ray = raycaster.ray;
			var camera = raycaster.camera;
			var projectionMatrix = camera.projectionMatrix;

			var geometry = this.geometry;
			var material = this.material;
			var resolution = material.resolution;
			var lineWidth = material.linewidth + threshold;

			var instanceStart = geometry.attributes.instanceStart;
			var instanceEnd = geometry.attributes.instanceEnd;

			// pick a point 1 unit out along the ray to avoid the ray origin
			// sitting at the camera origin which will cause "w" to be 0 when
			// applying the projection matrix.
			ray.at( 1, ssOrigin );

			// ndc space [ - 1.0, 1.0 ]
			ssOrigin.w = 1;
			ssOrigin.applyMatrix4( camera.matrixWorldInverse );
			ssOrigin.applyMatrix4( projectionMatrix );
			ssOrigin.multiplyScalar( 1 / ssOrigin.w );

			// screen space
			ssOrigin.x *= resolution.x / 2;
			ssOrigin.y *= resolution.y / 2;
			ssOrigin.z = 0;

			ssOrigin3.copy( ssOrigin );

			var matrixWorld = this.matrixWorld;
			mvMatrix.multiplyMatrices( camera.matrixWorldInverse, matrixWorld );

			for ( var i = 0, l = instanceStart.count; i < l; i ++ ) {

				start.fromBufferAttribute( instanceStart, i );
				end.fromBufferAttribute( instanceEnd, i );

				start.w = 1;
				end.w = 1;

				// camera space
				start.applyMatrix4( mvMatrix );
				end.applyMatrix4( mvMatrix );

				// clip space
				start.applyMatrix4( projectionMatrix );
				end.applyMatrix4( projectionMatrix );

				// ndc space [ - 1.0, 1.0 ]
				start.multiplyScalar( 1 / start.w );
				end.multiplyScalar( 1 / end.w );

				// skip the segment if it's outside the camera near and far planes
				var isBehindCameraNear = start.z < - 1 && end.z < - 1;
				var isPastCameraFar = start.z > 1 && end.z > 1;
				if ( isBehindCameraNear || isPastCameraFar ) {

					continue;

				}

				// screen space
				start.x *= resolution.x / 2;
				start.y *= resolution.y / 2;

				end.x *= resolution.x / 2;
				end.y *= resolution.y / 2;

				// create 2d segment
				line.start.copy( start );
				line.start.z = 0;

				line.end.copy( end );
				line.end.z = 0;

				// get closest point on ray to segment
				var param = line.closestPointToPointParameter( ssOrigin3, true );
				line.at( param, closestPoint );

				// check if the intersection point is within clip space
				var zPos = MathUtils.lerp( start.z, end.z, param );
				var isInClipSpace = zPos >= - 1 && zPos <= 1;

				var isInside = ssOrigin3.distanceTo( closestPoint ) < lineWidth * 0.5;

				if ( isInClipSpace && isInside ) {

					line.start.fromBufferAttribute( instanceStart, i );
					line.end.fromBufferAttribute( instanceEnd, i );

					line.start.applyMatrix4( matrixWorld );
					line.end.applyMatrix4( matrixWorld );

					var pointOnLine = new Vector3();
					var point = new Vector3();

					ray.distanceSqToSegment( line.start, line.end, point, pointOnLine );

					intersects.push( {

						point: point,
						pointOnLine: pointOnLine,
						distance: ray.origin.distanceTo( point ),

						object: this,
						face: null,
						faceIndex: i,
						uv: null,
						uv2: null,

					} );

				}

			}

		};

	}() )

} );

export { LineSegments2 };




NumberOfSides.jsx (./src/components/ConfiguratorSections/NumberOfSides.jsx)

import React from "react";
import { appViewContainer } from "../Context/sceneContext";

const NumberOfSides = ({ incompleFormPrompt }) => {
  const { numberOfSides, setNumberOfSides, sidesLength, setSidesLength } =
    appViewContainer();

  return (
    <div className="py-4 flex gap-4 border-t-2 border-[#a9a9a9]">
      <label className="text-lg">No of Sides: {numberOfSides}</label>
      {/* {incompleFormPrompt && (
        <div className="text-red-500 text-sm italic">{incompleFormPrompt}</div>
      )} */}
    </div>
  );
};

export default NumberOfSides;




DistaceOfGlass.jsx (./src/components/ConfiguratorSections/DistaceOfGlass.jsx)

import React, { useState } from "react";
import { appViewContainer } from "../Context/sceneContext";

let SelectedCss =
  "bg-slate-300  py-2 px-2 text-sm rounded hover:rounded-lg cursor-pointer";
let NotSelectedCss =
  "bg-slate-200 py-2 px-2 text-sm rounded hover:rounded-lg cursor-pointer";

const DistaceOfGlass = () => {
  const { distanceFromGP, setDistanceFromGP, isFormEnabled } = appViewContainer();

  const handleClickDistanceOfGlass = (value) => {
    if (!isFormEnabled) return;
    setDistanceFromGP(value);
  };

  return (
    <div className="py-4 flex flex-col gap-4 border-t-2 border-[#a9a9a9]">
      <label className="text-lg">Distance of glass panel from edge:</label>
      <div className="flex flex-wrap gap-5">
        <p
          onClick={() => handleClickDistanceOfGlass(1)}
          className={distanceFromGP === 1 ? SelectedCss : NotSelectedCss}
        >
          1" outside
        </p>
        <p
          onClick={() => handleClickDistanceOfGlass(-2.25)}
          className={distanceFromGP === -2.25 ? SelectedCss : NotSelectedCss}
        >
          2.25" inside
        </p>
        <p
          onClick={() => handleClickDistanceOfGlass(0)}
          className={distanceFromGP === 0 ? SelectedCss : NotSelectedCss}
        >
          on edge
        </p>
      </div>
    </div>
  );
};

export default DistaceOfGlass;




Angles.jsx (./src/components/ConfiguratorSections/Angles.jsx)

import React from "react";
import { appViewContainer } from "../Context/sceneContext";

const Angles = () => {
  const { northAngles, setNorthAngles, threeScene, sidesLength,
    isFormEnabled, 
    setIsFormEnabled } =
    appViewContainer();

  const handleChangeAngleValue = (value, index) => {
    if (!isFormEnabled) return;
    // const newNorthAngles = [...northAngles];
    // newNorthAngles[index] = Number(value);
    // setNorthAngles(newNorthAngles);

    // if (threeScene !== null) {
    //   threeScene.measure.updateAngleLabels(sidesLength, newNorthAngles);
    // }
  };

  return (
    <div className="py-4 flex flex-col border-t-2 border-[#a9a9a9]">
      <label className="text-lg">Angle from North</label>
      <div className="flex flex-wrap gap-5 pt-5">
        {northAngles.map((object, index) => (
          <span key={index} className="flex items-center gap-2">
            <p className="text-xs">{index + 1}.</p>
            <input
              class="shadow appearance-none border rounded w-16 py-1 px-1 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
              id="angleNorth"
              type="number"
              placeholder=""
              value={object}
              max={360}
              min={0}
              onChange={(e) => handleChangeAngleValue(e.target.value, index)}
            />
          </span>
        ))}
      </div>
    </div>
  );
};

export default Angles;




SidesLength.jsx (./src/components/ConfiguratorSections/SidesLength.jsx)

import React, { useContext } from 'react'
import { appViewContainer } from '../Context/sceneContext'

const SIDE_STEP = 1/8;

const SidesLength = ({ incompleFormSidesPrompt }) => {
    const { sidesLength, setSidesLength, threeScene, isUnitFt, northAngles,isFormEnabled,  } = appViewContainer();

    const handleChangeSideLengthValue = (value, index) => {
        if(!isFormEnabled) return;
        const newSidesLength = [...sidesLength];
        newSidesLength[index] = isUnitFt ? Number(value) : Number(value) / 12;
        setSidesLength(newSidesLength);

        if(threeScene !== null) {
            threeScene.measure.updateEdgeLabels(newSidesLength, northAngles);
        }
    }

    return (
        <div className="py-5 flex flex-col border-t-2 border-[#a9a9a9]">
            <label className="text-lg">Sides Length</label>

            {incompleFormSidesPrompt && (<div className="text-red-500 text-sm italic">
                {incompleFormSidesPrompt}
            </div>)}
            
            <div className="flex flex-wrap gap-5 pt-5">
                {sidesLength.map((object, index) => {
                    return (
                        <span className="flex items-center gap-2" key={index}>
                            <p className="text-xs">{index + 1}. </p>
                            <input class="shadow appearance-none border rounded w-16 py-1 px-1 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm" id="sideLength" 
                            type="number" 
                            placeholder=""
                            value={isUnitFt ? object : object * 12} 
                            min = {0}
                            max = {isUnitFt ? 120 : 1500}
                            step= {isUnitFt ? SIDE_STEP/12 : SIDE_STEP}
                            onChange={(e) => handleChangeSideLengthValue(e.target.value, index)} />
                        </ span>
                    )
                })}
            </div>
        </div>
    )
}

export default SidesLength



SpigotsAndScrew.jsx (./src/components/ConfiguratorSections/SpigotsAndScrew.jsx)

import React from "react";

const SpigotsAndScrew = ({
  blackMattOption,
  setBlackMattOption,
  screwType,
  setScrewType,
}) => {
  return (
    <div className="py-4 flex flex-col gap-4 border-t-2 border-[#a9a9a9]">
      <label className="text-lg my-2">
        Please choose finish for your spigots and screw types:
      </label>
      <div className="flex flex-wrap gap-5">
        <div>
          <input
            type="checkbox"
            id="sp1"
            name="sp1"
            value="matt_black_spigots"
            checked={blackMattOption}
            onChange={() => {
              setBlackMattOption(true);
            }}
          />
          <label for="sp1"> Matt Black Spigots</label>
        </div>
        <div>
          <input
            type="checkbox"
            id="sp3"
            name="sp3"
            value="satin_spigots"
            checked={!blackMattOption}
            onChange={() => {
              setBlackMattOption(false);
            }}
          />
          <label for="sp3"> Satin Spigots</label>
        </div>
        <div>
          <input
            type="checkbox"
            id="sp2"
            name="sp2"
            value="caliburn_concrete_screws"
            checked={screwType}
            onChange={() => {
              setScrewType(true);
            }}
          />
          <label for="sp2"> Caliburn Concrete Screws</label>
        </div>
        <div>
          <input
            type="checkbox"
            id="sp4"
            name="sp4"
            value="GRK_wood_structural_screws"
            checked={!screwType}
            onChange={() => {
              setScrewType(false);
            }}
          />
          <label for="sp4"> GRK Wood Structural Screws</label>
        </div>
      </div>
    </div>
  );
};

export default SpigotsAndScrew;




FinishOptions.jsx (./src/components/FinishOptions/FinishOptions.jsx)

function FinishOptions({
  blackMattOption,
  setBlackMattOption,
  screwType,
  setScrewType,
}) {
  return (
    <div>
      <h1 className="text-xl font-bold py-4 text-center">
        Please choose finish for your spigots and screw types
      </h1>
      <div className="flex-row md:flex justify-around ">
        <div className="p-4">
          <div className="flex space-x-4 items-center py-4">
            <input
              type="checkbox"
              className="w-4 h-4"
              value="Black Matt"
              checked={blackMattOption}
              onChange={() => {
                setBlackMattOption(true);
              }}
            />
            <label className="text-base"> Matt Black Spigots</label>
          </div>
          <div className="flex space-x-4 items-center">
            <input
              type="checkbox"
              className="w-4 h-4"
              value="Black Matt"
              checked={!blackMattOption}
              onChange={() => {
                setBlackMattOption(false);
              }}
            />

            <label className="text-base"> Satin Spigots</label>
          </div>
        </div>

        <div className="p-4">
          <div className="flex space-x-4 items-center py-4">
            <input
              type="checkbox"
              className="w-4 h-4"
              value="Black Matt"
              checked={screwType}
              onChange={() => {
                setScrewType(true);
              }}
            />
            <label className="text-base"> Caliburn Concrete Screws</label>
          </div>
          <div className="flex space-x-4 items-center">
            <input
              type="checkbox"
              className="w-4 h-4"
              value="Black Matt"
              checked={!screwType}
              onChange={() => {
                setScrewType(false);
              }}
            />
            <label className="text-base"> GRK Wood Structural Screws</label>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FinishOptions;




sendEmail.js (./src/lib/sendEmail.js)

async function sendEmailMsg() {
  const rawResponse = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.REACT_APP_SENDGRID_API_KEY}`,
    },
    data: JSON.stringify({ a: 1, b: "Textual content" }),
  });
  const content = await rawResponse.json();

  console.log(content);
}

export default sendEmailMsg;




supaBaseClient.jsx (./src/lib/supaBaseClient.jsx)

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
console.log(supabaseUrl);
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl ?? "", supabaseAnonKey ?? "");




auth.jsx (./src/lib/auth.jsx)

import { useRef, useState } from "react";
import { supabase } from "./supaBaseClient";
// import { Provider } from "@supabase/supabase-js";

const Auth = () => {
  const [helperText, setHelperText] = useState({
    error: null,
    text: null,
  });
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const handleLogin = async (type) => {
    const email = emailRef.current?.value;
    const password = passwordRef.current?.value;

    const { user, error } =
      type === "LOGIN"
        ? await supabase.auth.signIn({ email, password })
        : await supabase.auth.signUp({ email, password });

    if (error) {
      setHelperText({ error: true, text: error.message });
    } else if (!user && !error) {
      setHelperText({
        error: false,
        text: "An email has been sent to you for verification!",
      });
    }
  };

  // const handleOAuthLogin = async (provider: Provider) => {
  //   // You need to enable the third party auth you want in Authentication > Settings
  //   // Read more on: https://supabase.com/docs/guides/auth#third-party-logins
  //   let { error } = await supabase.auth.signIn({ provider });
  //   if (error) console.log("Error: ", error.message);
  // };

  const forgotPassword = async (e) => {
    // Read more on https://supabase.com/docs/reference/javascript/reset-password-email#notes
    e.preventDefault();
    const email = prompt("Please enter your email:");

    if (email === null || email === "") {
      setHelperText({ error: true, text: "You must enter your email." });
    } else {
      let { error } = await supabase.auth.api.resetPasswordForEmail(email);
      if (error) {
        console.error("Error: ", error.message);
      } else {
        setHelperText({
          error: false,
          text: "Password recovery email has been sent.",
        });
      }
    }
  };

  return (
    <div>
      <div
        className={
          "w-full h-full border-black border-2 mx-auto mt-32 sm:h-auto sm:w-2/5 max-w-sm p-5 bg-white shadow flex flex-col text-base flex justify-center"
        }
      >
        <span
          className={
            "font-sans text-4xl text-center pb-2 mb-1 border-b mx-4 align-center"
          }
        >
          Login
        </span>
        <label className={"mt-3 mb-2 font-medium text-lg"} htmlFor={"email"}>
          <span className={"font-mono mr-1 text-red-400 text-xs"}>*</span>Email:
        </label>
        <input
          className={"bg-gray-100 border py-1 px-3"}
          type={"email"}
          name={"email"}
          ref={emailRef}
          required
        />
        <label className={"mt-3 mb-2 font-medium text-lg"} htmlFor={"password"}>
          <span className={"font-mono mr-1 text-red-400 text-xs"}>*</span>
          Password:
        </label>
        <input
          className={"bg-gray-100 border py-1 px-3"}
          type={"password"}
          name={"password"}
          ref={passwordRef}
          required
        />
        <span
          className={"text-xs mt-2 cursor-pointer self-end my-2"}
          onClick={forgotPassword}
        >
          Forgot Password?
        </span>
        {!!helperText.text && (
          <div
            className={`border px-1 py-2 my-2 text-center text-sm ${
              helperText.error
                ? "bg-red-100 border-red-300 text-red-400"
                : "bg-green-100 border-green-300 text-green-500"
            }`}
          >
            {helperText.text}
          </div>
        )}
        <div className="mt-2 flex">
          {/* <span className="block mx-1.5 w-full rounded-md shadow-sm">
            <button
              type="submit"
              onClick={() => handleLogin("REGISTER").catch(console.error)}
              className={
                "border w-full border-blue-600 text-blue-600 flex justify-center py-2 px-4 text-sm font-medium rounded-md hover:bg-blue-200 focus:outline-none focus:border-blue-700 focus:shadow-outline-blue active:bg-blue-700 transition duration-150 ease-in-out"
              }
            >
              Sign Up
            </button>
          </span> */}
          <span className="block w-full mx-1.5 rounded-md shadow-sm">
            <button
              onClick={() => handleLogin("LOGIN")}
              type="button"
              className="flex w-full justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-black hover:bg-gray-700 focus:outline-none focus:border-blue-700 focus:shadow-outline-blue active:bg-blue-700 transition duration-150 ease-in-out"
            >
              Sign In
            </button>
          </span>
        </div>
        <div className="mt-3">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full mx-1.5 border-t border-gray-300" />
            </div>
            {/* <div className="relative flex justify-center text-sm leading-5">
              <span className="px-2 bg-white text-gray-500">
                Or continue with
              </span>
            </div> */}
          </div>

          {/* <div>
            <div className="mt-3">
              <span className="block rounded-md shadow-sm">
                <button
                  onClick={() => handleOAuthLogin("github")}
                  type="button"
                  className="w-3/4 mx-auto flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:border-blue-700 focus:shadow-outline-blue active:bg-blue-700 transition duration-150 ease-in-out"
                >
                  GitHub
                </button>
              </span>
            </div>
            <div className="mt-3">
              <span className="block rounded-md shadow-sm">
                <button
                  onClick={() => handleOAuthLogin("google")}
                  type="button"
                  className="w-3/4 mx-auto flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:border-blue-700 focus:shadow-outline-blue active:bg-blue-700 transition duration-150 ease-in-out"
                >
                  Google
                </button>
              </span>
            </div>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default Auth;
