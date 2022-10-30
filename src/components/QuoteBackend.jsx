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
