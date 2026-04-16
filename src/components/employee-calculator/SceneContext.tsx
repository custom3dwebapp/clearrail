"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { ThreeAppClass } from "./ThreeAppClass";

interface SceneContextType {
  threeScene: ThreeAppClass | null;
  setThreeScene: (v: ThreeAppClass | null) => void;
  numberOfSides: number;
  setNumberOfSides: (n: number) => void;
  sidesLength: number[];
  setSidesLength: (s: number[]) => void;
  northAngles: number[];
  setNorthAngles: (a: number[]) => void;
  isUnitFt: boolean;
  setIsUnitFt: (v: boolean) => void;
  canChangeUnit: boolean;
  setCanChangeUnit: (v: boolean) => void;
  distanceFromGP: number;
  setDistanceFromGP: (v: number) => void;
  isFormEnabled: boolean;
  setIsFormEnabled: (v: boolean) => void;
  spigotVisible: boolean;
  setSpigotVisible: (v: boolean) => void;
  transformControlActive: boolean;
  setTransformControlActive: (v: boolean) => void;
  textAnnotations: string;
  setTextAnnotations: (v: string) => void;
  imageAsBase64String: string | null;
  setImageAsBase64String: (v: string | null) => void;
  isglassHeight42: boolean;
  setIsGlassHeight42: (v: boolean) => void;
  shouldDraw: boolean;
  setShouldDraw: (v: boolean) => void;
}

const SceneContext = createContext<SceneContextType | null>(null);

export function useSceneContext() {
  const ctx = useContext(SceneContext);
  if (!ctx) throw new Error("useSceneContext must be used within SceneProvider");
  return ctx;
}

export function SceneProvider({ children }: { children: ReactNode }) {
  const [threeScene, setThreeScene] = useState<ThreeAppClass | null>(null);
  const [numberOfSides, setNumberOfSides] = useState(0);
  const [sidesLength, setSidesLength] = useState<number[]>([]);
  const [northAngles, setNorthAngles] = useState<number[]>([]);
  const [isUnitFt, setIsUnitFt] = useState(true);
  const [canChangeUnit, setCanChangeUnit] = useState(false);
  const [distanceFromGP, setDistanceFromGP] = useState(-2.25);
  const [isFormEnabled, setIsFormEnabled] = useState(true);
  const [spigotVisible, setSpigotVisible] = useState(true);
  const [transformControlActive, setTransformControlActive] = useState(false);
  const [textAnnotations, setTextAnnotations] = useState("");
  const [imageAsBase64String, setImageAsBase64String] = useState<string | null>(null);
  const [isglassHeight42, setIsGlassHeight42] = useState(true);
  const [shouldDraw, setShouldDraw] = useState(true);

  return (
    <SceneContext.Provider
      value={{
        threeScene, setThreeScene,
        numberOfSides, setNumberOfSides,
        sidesLength, setSidesLength,
        northAngles, setNorthAngles,
        isUnitFt, setIsUnitFt,
        canChangeUnit, setCanChangeUnit,
        distanceFromGP, setDistanceFromGP,
        isFormEnabled, setIsFormEnabled,
        spigotVisible, setSpigotVisible,
        transformControlActive, setTransformControlActive,
        textAnnotations, setTextAnnotations,
        imageAsBase64String, setImageAsBase64String,
        isglassHeight42, setIsGlassHeight42,
        shouldDraw, setShouldDraw,
      }}
    >
      {children}
    </SceneContext.Provider>
  );
}
