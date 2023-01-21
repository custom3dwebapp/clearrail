import { createContainer } from "unstated-next";
import {  useState } from "react";

const AppViewState = () => {
  const [threeScene, setThreeScene] = useState(null);
  const [numberOfSides, setNumberOfSides] = useState(0);
  const [sidesLength, setSidesLength] = useState([]);
  const [angleType, setAngleType] = useState("type1");
  const [northAngles, setNorthAngles] = useState([]);

  return {
    threeScene,
    setThreeScene,
    numberOfSides,
    setNumberOfSides,
    sidesLength, 
    setSidesLength,
    angleType, 
    setAngleType,
    northAngles,
    setNorthAngles,
  };
};

const _appContainer = createContainer(AppViewState);

export const AppViewProvider = _appContainer.Provider;

export const appViewContainer = () => {
  return _appContainer.useContainer();
};