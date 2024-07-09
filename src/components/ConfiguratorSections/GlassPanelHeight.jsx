import React from "react";
import { appViewContainer } from "../Context/sceneContext";
import { RxSpaceEvenlyHorizontally } from "react-icons/rx";

let SelectedCss =
  "bg-blue-600  py-2 px-2 text-sm rounded-lg hover:rounded-lg cursor-pointer flex flex-col justify-center items-center w-20 text-white";
let NotSelectedCss =
  "border border-solid border-gray-300 py-2 px-2 text-sm rounded-lg hover:rounded-lg cursor-pointer flex flex-col justify-center items-center w-20";

const GlassPanelHeight = () => {
  const {isFormEnabled, isglassHeight42, setIsGlassHeight42 } =
    appViewContainer();

  const handleClickGlassHeight = (value) => {
    if (!isFormEnabled) return;
    setIsGlassHeight42(value);
  };

  return (
    <div className="py-6 flex flex-col gap-4 border-t border-[#DBDBDB]">
      <label className="text-md flex flex-row items-center font-bold">
        <RxSpaceEvenlyHorizontally className="mr-2" />
        Glass panel Height
      </label>
      <div className="flex flex-wrap gap-3">
        <div
          onClick={() => handleClickGlassHeight(true)}
          className={isglassHeight42 ? SelectedCss : NotSelectedCss}
        >
          <p>42"</p>
        </div>
        <div
          onClick={() => handleClickGlassHeight(false)}
          className={!isglassHeight42 ? SelectedCss : NotSelectedCss}
        >
          <p>36"</p>
        </div>
      </div>
    </div>
  );
};

export default GlassPanelHeight;
