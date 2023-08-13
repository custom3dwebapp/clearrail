import React, { useEffect, useState, useRef } from "react";
import { ThreeAppClass } from "./ThreeAppClass.jsx";
import { appViewContainer } from "../Context/sceneContext.jsx";
import { HiTrash } from "react-icons/hi";
import ImageAddNotification from "../ImageAddNotificatio.jsx";
import PointsDistancePopup from "../PointsDistancePopup.jsx";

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

const ThreeScene = () => {
  const mount = useRef(null);

  const [showImageAddNotification, setImageAddNotification] = useState(false);
  const [showPointDistancePrompt, setShowPointDistancePrompt] = useState(false);
  const [pointDistance, setPointDistance] = useState(null);
  const [objectAttributes, setObjectAttributes] = useState({});
  const [showObjectDeleteIcon, setShowObjectDeleteIcon] = useState(false);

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
    setTransformControlActive,
    transformControlActive,
    textAnnotations,
    setImageAsBase64String,
    imageAsBase64String,
  } = appViewContainer();

  useEffect(() => {
    if (!threeScene) return;
    threeScene.updateTransformControl(transformControlActive);
  }, [threeScene, transformControlActive]);

  useEffect(() => {
    if (!threeScene || !pointDistance || !Object.keys(objectAttributes).length)
      return;
    //console.log(Object.keys(objectAttributes).length);
    objectAttributes.plane.scale.x = pointDistance / objectAttributes.distance;
    objectAttributes.plane.scale.y = pointDistance / objectAttributes.distance;
    setObjectAttributes({});
    setPointDistance(null);
  }, [threeScene, pointDistance, objectAttributes]);

  useEffect(() => {
    if (!threeScene || !textAnnotations) return;
    threeScene.updateTextAnnotations(textAnnotations);
  }, [threeScene, textAnnotations]);

  useEffect(() => {
    if (!threeScene || !imageAsBase64String) return;
    threeScene.updateBackgroundImage(imageAsBase64String);
    setImageAsBase64String(null);
  }, [threeScene, imageAsBase64String, setImageAsBase64String]);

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
        onSetObjectDeleteIcon: (removeObject) =>
          setShowObjectDeleteIcon(() => removeObject),

        onSetShowPrompt: () => {
          setImageAddNotification(true);
          setTransformControlActive(true);
        },

        onGetPointsDistance: (attr) => {
          setShowPointDistancePrompt(true);
          // This will wait until the promise is resolved.
          setObjectAttributes(attr);
        },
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

  return (
    <div>
      {showImageAddNotification && (
        <ImageAddNotification
          setImageAddNotification={setImageAddNotification}
        />
      )}
      {showPointDistancePrompt && (
        <PointsDistancePopup
          setShowPopup={setShowPointDistancePrompt}
          setPointDistance={setPointDistance}
        />
      )}
      {showObjectDeleteIcon && (
        <div className="absolute top-36 left-4 z-100 cursor-pointer">
          <button
            className="bg-white p-3 rounded-md shadow-md"
            onClick={() => {
              showObjectDeleteIcon();
              setShowObjectDeleteIcon(false);
            }}
          >
            <HiTrash />
          </button>
        </div>
      )}
      <div ref={mount} id="printCanvasxx" />;
    </div>
  );
};

export default ThreeScene;
