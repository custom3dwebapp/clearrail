import React from "react";
import { appViewContainer } from "../Context/sceneContext";

const NumberOfSlides = ({ incompleFormPrompt }) => {

  const { numberOfSides, setNumberOfSides, sidesLength, setSidesLength } = appViewContainer();

  return (
    <div className="py-5 flex gap-4 border-t-2 border-[#a9a9a9]">
      <label className="text-lg">No of Sides</label>
      {/* {incompleFormPrompt && (
        <div className="text-red-500 text-sm italic">{incompleFormPrompt}</div>
      )} */}
      <input
        class="shadow appearance-none border rounded w-full py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        id="noOfSlides"
        type="number"
        placeholder=""
        value={numberOfSides}
      />
    </div>
  );
};

export default NumberOfSlides;
