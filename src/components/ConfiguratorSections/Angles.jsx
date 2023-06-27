import React from "react";
import { appViewContainer } from "../Context/sceneContext";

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
    <div className="py-4 flex flex-col border-t-2 border-[#a9a9a9]">
      <label className="text-lg">Angle from North</label>
      <div className="flex flex-wrap gap-5 pt-5">
        {northAngles.map((object, index) => (
          <span key={index} className="flex items-center gap-2">
            <p className="text-xs">{index + 1}.</p>
            <input
              className="shadow appearance-none border rounded w-16 py-1 px-1 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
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
