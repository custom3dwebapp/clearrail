import React, { useEffect, useState, useRef } from "react";
import { ThreeAppClass } from "./ThreeAppClass.jsx";
import { appViewContainer } from "../Context/sceneContext.jsx";

const ThreeScene = () => {
  const mount = useRef(null);

  const windowSize = useWindowSize();

  const {
    threeScene,
    setThreeScene,
    numberOfSides,
    setNumberOfSides,
    setSidesLength,
    setNorthAngles,
    setShouldDraw,
    shouldDraw,
    isUnitFt,
    setCanChangeUnit,
    transformControlActive,
    textAnnotations,
    imageAsBase64String,
  } = appViewContainer();

  useEffect(() => {
    if (!threeScene) return;
    threeScene.updateTransformControl(transformControlActive);
  }, [threeScene, transformControlActive]);

  useEffect(() => {
    if (!threeScene) return;
    threeScene.updateTextAnnotations(textAnnotations);
  }, [threeScene, textAnnotations]);

  useEffect(() => {
    if (!threeScene) return;
    threeScene.updateBackgroundImage(imageAsBase64String);
  }, [threeScene, imageAsBase64String]);

  useEffect(() => {
    if (windowSize.width === undefined) return;
    if (threeScene !== null) {
      threeScene.resize({ width: windowSize.width, height: windowSize.height });
      return;
    }
    setThreeScene(
      new ThreeAppClass({
        size: { width: windowSize.width, height: windowSize.height },
        onSetNumberOfSides: (numberOfSides) => setNumberOfSides(numberOfSides),
        onSetSidesLength: (sidesLength) => setSidesLength(sidesLength),
        onSetNorthAngles: (northAngles) => setNorthAngles(northAngles),
        onIsUnitFt: () => isUnitFt,
        onSetCanChangeUnit: (canChangeUnit) => setCanChangeUnit(canChangeUnit),
        getTransformControlActive: transformControlActive,
      })
    );
  }, [windowSize]);

  const renderViewport = () => {
    if (!threeScene) return;
    setTimeout(() => {
      threeScene.renderViewport(mount);
    }, 100);
  };

  useEffect(renderViewport, [threeScene, mount]);

  return <div ref={mount} />;
};

function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
    height: undefined,
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Call handler right away so state gets updated with initial window size
    handleResize();

    // Remove event listener on cleanup
    return () => window.removeEventListener("resize", handleResize);
  }, []); // Empty array ensures that effect is only run on mount
  return windowSize;
}

export default ThreeScene;
