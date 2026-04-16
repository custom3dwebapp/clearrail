"use client";

import React, { useEffect, useState, useRef } from "react";
import { ThreeAppClass } from "./ThreeAppClass";
import { useSceneContext } from "./SceneContext";
import { Trash2 } from "lucide-react";
import ImageAddNotification from "./ImageAddNotification";
import PointDistancePopup from "./PointDistancePopup";

function useContainerSize(containerRef: React.RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState<{
    width: number | undefined;
    height: number | undefined;
  }>({
    width: undefined,
    height: undefined,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function measure() {
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      // Only update if we have real dimensions
      if (w > 0 && h > 0) {
        setSize((prev) => {
          if (prev.width === w && prev.height === h) return prev;
          return { width: w, height: h };
        });
      }
    }

    // Measure after a brief delay to allow layout
    const timer = setTimeout(measure, 50);

    const observer = new ResizeObserver(measure);
    observer.observe(el);

    window.addEventListener("resize", measure);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef]);

  return size;
}

const ThreeScene = () => {
  const mount = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [showImageAddNotification, setImageAddNotification] =
    useState<boolean>(false);
  const [showPointDistancePrompt, setShowPointDistancePrompt] =
    useState<boolean>(false);
  const [pointDistance, setPointDistance] = useState<number | null>(null);
  const [objectAttributes, setObjectAttributes] = useState<any>({});
  const [showObjectDeleteIcon, setShowObjectDeleteIcon] = useState<any>(false);

  const containerSize = useContainerSize(containerRef);

  const {
    threeScene,
    setThreeScene,
    setNumberOfSides,
    setSidesLength,
    setNorthAngles,
    isUnitFt,
    setCanChangeUnit,
    setTransformControlActive,
    transformControlActive,
    textAnnotations,
    setImageAsBase64String,
    imageAsBase64String,
  } = useSceneContext();

  useEffect(() => {
    if (!threeScene) return;
    threeScene.updateTransformControl(transformControlActive);
  }, [threeScene, transformControlActive]);

  useEffect(() => {
    if (!threeScene || !pointDistance || !Object.keys(objectAttributes).length)
      return;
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

  // Create or resize Three.js scene
  useEffect(() => {
    if (containerSize.width === undefined || containerSize.height === undefined) return;

    if (threeScene !== null) {
      threeScene.resize({
        width: containerSize.width,
        height: containerSize.height,
      });
      return;
    }

    setThreeScene(
      new ThreeAppClass({
        size: { width: containerSize.width, height: containerSize.height },
        onSetNumberOfSides: (n: number) => setNumberOfSides(n),
        onSetSidesLength: (s: any) => setSidesLength(s),
        onSetNorthAngles: (a: any) => setNorthAngles(a),
        onIsUnitFt: () => isUnitFt,
        onSetObjectDeleteIcon: (removeObject: any) =>
          setShowObjectDeleteIcon(() => removeObject),
        onSetShowPrompt: () => {
          setImageAddNotification(true);
          setTransformControlActive(true);
        },
        onGetPointsDistance: (attr: any) => {
          setShowPointDistancePrompt(true);
          setObjectAttributes(attr);
        },
        onSetCanChangeUnit: (canChangeUnit: boolean) =>
          setCanChangeUnit(canChangeUnit),
        getTransformControlActive: transformControlActive,
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerSize]);

  // Mount renderer DOM element
  useEffect(() => {
    if (!threeScene) return;
    const timer = setTimeout(() => {
      threeScene.renderViewport(mount);
    }, 100);
    return () => clearTimeout(timer);
  }, [threeScene]);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "100%", position: "relative" }}
    >
      {showImageAddNotification && (
        <ImageAddNotification
          setImageAddNotification={setImageAddNotification}
        />
      )}
      {showPointDistancePrompt && (
        <PointDistancePopup
          setShowPopup={setShowPointDistancePrompt}
          setPointDistance={setPointDistance}
        />
      )}
      {showObjectDeleteIcon && (
        <div className="absolute top-36 left-4 z-50 cursor-pointer">
          <button
            className="bg-white p-3 rounded-md shadow-md"
            onClick={() => {
              showObjectDeleteIcon();
              setShowObjectDeleteIcon(false);
            }}
          >
            <Trash2 />
          </button>
        </div>
      )}
      <div
        ref={mount}
        id="printCanvasxx"
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
};

export default ThreeScene;
