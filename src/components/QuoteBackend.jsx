import React, { useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supaBaseClient";
import GlassPanelDesign from "./GlassPanelDesign";
import glassCalculator, { spigotCalculator } from "../utils/glassCalculator";

function QuoteBackend({ lengthOfSidesArray, blackMattOption, email }) {
  const [pricing, setPricing] = useState();
  const [glassPanelCost, setGlassPanelCost] = useState(18.5);
  const [spigotsCost, setSpigotsCost] = useState(138.5);
  const [fastnerCost, setFastnerCost] = useState(1.55);
  const [fancyFastner, setFancyFastner] = useState(false);

  useEffect(() => {
    if (fancyFastner) {
      setFastnerCost(3.95);
    } else {
      setFastnerCost(1.95);
    }
  }, [fancyFastner]);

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

        setFastnerCost(
          clearrailpricing.filter((item) => item.id === 3)[0].cost
        );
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
      {/* <div>
        <div className="py-4 text-xl font-bold">
          Do yo want to add fastner type - Caliburn Concrete Screws ?
        </div>
        <div className="flex space-x-4 items-center">
          <input
            type="checkbox"
            className="w-4 h-4"
            value="Black Matt"
            checked={fancyFastner}
            onChange={() => {
              setFancyFastner((state) => !state);
            }}
          />
          <label className="text-base"> Yes, I would love that !</label>
        </div>
      </div> */}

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
        totalPanelCost = length * glassPanelCost + totalPanelCost;
        totalSpigotCost =
          totalSpigotCost + spigotCalculator(length) * spigotsCost;
        totalFastnerCost =
          totalFastnerCost + spigotCalculator(length) * 4 * fastnerCost;
        totalPanelNumbers = glassCalculator(length)[3] + totalPanelNumbers;

        return (
          <div
            key={number}
            style={{
              flexDirection: "column",
              marginTop: "16px",
            }}
          >
            <div
              style={{
                marginTop: "16px",
                textAlign: "center",
                padding: "8px",
                backgroundColor: "LightSkyBlue",
                fontWeight: "700",
              }}
            >
              Side {number + 1} ( {length} inches )
            </div>
            {/* <div className="">Photos</div> */}
            <h3
              style={{ marginTop: "16px", fontWeight: "700", fontSize: "16px" }}
            >
              Panel sizes
            </h3>
            <div>
              <GlassPanelDesign panelDetails={glassCalculator(length)} />
            </div>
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
              {glassPanelsStringFormatter(...glassCalculator(length))}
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
                  <td>Glass panel cost</td>
                  <td>$ {(length * glassPanelCost).toFixed(2)}</td>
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
                  <td>Spigots cost ( {spigotCalculator(length)} pcs )</td>
                  <td>
                    $ {(spigotCalculator(length) * spigotsCost).toFixed(2)}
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
                  <td>Fasteners cost ( {spigotCalculator(length) * 4} pcs )</td>
                  <td>
                    $ {(spigotCalculator(length) * 4 * fastnerCost).toFixed(2)}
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
                  <td>Total cost</td>
                  <td>
                    ${" "}
                    {(
                      length * glassPanelCost +
                      spigotCalculator(length) * spigotsCost +
                      spigotCalculator(length) * 4 * fastnerCost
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
            </td>
            <td>$ {totalPanelCost.toFixed(2)}</td>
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
              {` ${blackMattOption ? " (black matt finish)" : ""}`}
            </td>
            <td>$ {totalSpigotCost.toFixed(2)} </td>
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
            <td>Total Fasteners cost ({totalPanelNumbers * 8} pcs)</td>
            <td>$ {totalFastnerCost.toFixed(2)}</td>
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
            <td>Total </td>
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
            <td>HST ( 13% ) </td>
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
            <td>GRAND TOTAL </td>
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

export default QuoteBackend;
