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
