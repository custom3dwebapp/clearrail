import React from "react";
import { appViewContainer } from "../Context/sceneContext";
import { RxAngle } from "react-icons/rx";

const Angles = () => {
  const {
    northAngles,
    setNorthAngles,
    threeScene,
    sidesLength,
    isFormEnabled,
    setIsFormEnabled,
  } = appViewContainer();

  const handleChangeAngleValue = (value, index) => {
    if (!isFormEnabled) return;
    const newNorthAngles = [...northAngles];
    newNorthAngles[index] = Number(value);
    setNorthAngles(newNorthAngles);

    if (threeScene !== null) {
      threeScene.measure.updateAngleLabels(sidesLength, newNorthAngles);
    }
  };

  return (
    <div className="py-6 flex flex-col border-t border-[#DBDBDB]">
      <label className="text-md flex flex-row items-center font-bold">
        <RxAngle className="mr-2" />
        Angle from North
      </label>
      <div className="flex flex-wrap gap-5 pt-5">
        {northAngles.map((object, index) => (
          <span key={index} className="flex items-center gap-2">
            <p className="text-xs font-bold">{index + 1}.</p>
            <input
              className="text-sm w-16 py-1 px-1 bg-none text-gray-700 leading-tight appearance-none border-b border-solid border-black focus:outline-none "
              id="angleNorth"
              type="number"
              placeholder=""
              value={object}
              max={360}
              min={0}
              step={22.5}
              onChange={(e) => handleChangeAngleValue(e.target.value, index)}
            />
          </span>
        ))}
      </div>
    </div>
  );
};

export default Angles;
