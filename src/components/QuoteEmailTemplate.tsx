import glassCalculator, { spigotCalculator } from "@/utils/glassCalculator";
import { TAX_RATE } from "@/lib/constants";

interface QuoteEmailTemplateProps {
  lengthOfSidesArray: number[];
  blackMattOption: boolean;
  screwType: boolean;
  email: string;
  glassPanelCost: number;
  spigotsCost: number;
  fastnerCost: number;
}

export default function QuoteEmailTemplate({
  lengthOfSidesArray,
  blackMattOption,
  screwType,
  glassPanelCost,
  spigotsCost,
  fastnerCost,
}: QuoteEmailTemplateProps) {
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
            <h2
              style={{
                marginTop: "16px",
                textAlign: "center",
                padding: "8px",
                backgroundColor: "LightSkyBlue",
                fontWeight: "700",
              }}
            >
              Side {number + 1} ( {length} inches )
            </h2>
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
                  <td>Glass panel cost - </td>
                  <td> $ {(length * glassPanelCost).toFixed(2)}</td>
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
                  <td>Spigots cost ( {spigotCalculator(length)} pcs ) - </td>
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
                  <td>
                    Fasteners cost ( {spigotCalculator(length) * 4} pcs ) -{" "}
                  </td>
                  <td>
                    ${" "}
                    {(spigotCalculator(length) * 4 * fastnerCost).toFixed(2)}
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
                TAX_RATE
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
                (totalPanelCost + totalSpigotCost + totalFastnerCost) * TAX_RATE
              ).toFixed(2)}{" "}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
