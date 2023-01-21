import { createContainer } from "unstated-next";
import {  useState } from "react";

const AppViewState = () => {
  const [threeScene, setThreeScene] = useState(null);
  const [numberOfSides, setNumberOfSides] = useState(1);
  const [sidesLength, setSidesLength] = useState([null]);
  const [angleType, setAngleType] = useState("type1");

  return {
    threeScene,
    setThreeScene,
    numberOfSides,
    setNumberOfSides,
    sidesLength, 
    setSidesLength,
    angleType, 
    setAngleType,
  };
};

const _appContainer = createContainer(AppViewState);

export const AppViewProvider = _appContainer.Provider;

export const appViewContainer = () => {
  return _appContainer.useContainer();
};