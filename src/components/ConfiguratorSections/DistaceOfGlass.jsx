import React, { useState } from "react";
import { appViewContainer } from "../Context/sceneContext";
import { RxSpaceEvenlyHorizontally } from "react-icons/rx";

let SelectedCss =
  "bg-blue-600  py-2 px-2 text-sm rounded-lg hover:rounded-lg cursor-pointer flex flex-col justify-center items-center w-20 text-white";
let NotSelectedCss =
  "border border-solid border-gray-300 py-2 px-2 text-sm rounded-lg hover:rounded-lg cursor-pointer flex flex-col justify-center items-center w-20";

const DistaceOfGlass = () => {
  const { distanceFromGP, setDistanceFromGP, isFormEnabled } =
    appViewContainer();

  const handleClickDistanceOfGlass = (value) => {
    if (!isFormEnabled) return;
    setDistanceFromGP(value);
  };

  return (
    <div className="py-6 flex flex-col gap-4 border-t border-[#DBDBDB]">
      <label className="text-md flex flex-row items-center font-bold">
        <RxSpaceEvenlyHorizontally className="mr-2" />
        Glass panel distance from edge
      </label>
      <div className="flex flex-wrap gap-3">
        <div
          onClick={() => handleClickDistanceOfGlass(1)}
          className={distanceFromGP === 1 ? SelectedCss : NotSelectedCss}
        >
          <p>1"</p>
          <p>outside</p>
        </div>
        <div
          onClick={() => handleClickDistanceOfGlass(-2.25)}
          className={distanceFromGP === -2.25 ? SelectedCss : NotSelectedCss}
        >
          <p>2.25"</p>
          <p>inside</p>
        </div>
        <div
          onClick={() => handleClickDistanceOfGlass(0)}
          className={distanceFromGP === 0 ? SelectedCss : NotSelectedCss}
        >
          <p>On</p>
          <p>edge</p>
        </div>
      </div>
    </div>
  );
};

export default DistaceOfGlass;
