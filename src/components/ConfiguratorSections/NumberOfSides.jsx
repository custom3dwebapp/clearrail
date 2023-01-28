import React from "react";
import { appViewContainer } from "../Context/sceneContext";

const NumberOfSlides = ({ incompleFormPrompt }) => {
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

export default NumberOfSlides;
