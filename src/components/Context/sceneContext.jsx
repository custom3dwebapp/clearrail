import { createContainer } from "unstated-next";
import { useState } from "react";

const AppViewState = () => {
  const [threeScene, setThreeScene] = useState(null);
  const [numberOfSides, setNumberOfSides] = useState(0);
  const [sidesLength, setSidesLength] = useState([]);
  const [angleType, setAngleType] = useState("type1");
  const [northAngles, setNorthAngles] = useState([]);
  const [isUnitFt, setIsUnitFt] = useState(true);
  const [canChangeUnit, setCanChangeUnit] = useState(false);
  const [isFormEnabled, setIsFormEnabled] = useState(true);
  const [distanceFromGP, setDistanceFromGP] = useState(-2.25);
  const [spigotVisible, setSpigotVisible] = useState(false);
  const [transformControlActive, setTransformControlActive] = useState(true);
  const [textAnnotations, setTextAnnotations] = useState([]);
  const [imageAsBase64String, setImageAsBase64String] = useState("");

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
    isUnitFt,
    setIsUnitFt,
    canChangeUnit,
    setCanChangeUnit,
    distanceFromGP,
    setDistanceFromGP,
    isFormEnabled,
    setIsFormEnabled,
    spigotVisible,
    setSpigotVisible,
    transformControlActive,
    setTransformControlActive,
    textAnnotations,
    setTextAnnotations,
    imageAsBase64String,
    setImageAsBase64String,
  };
};

const _appContainer = createContainer(AppViewState);

export const AppViewProvider = _appContainer.Provider;

export const appViewContainer = () => {
  return _appContainer.useContainer();
};
