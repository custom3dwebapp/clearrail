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
