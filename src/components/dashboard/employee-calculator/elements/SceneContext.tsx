"use client";

import { create } from "zustand";
import type { ThreeAppClass } from "./ThreeAppClass";
import type { ReactNode } from "react";

interface SceneState {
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

export const useSceneStore = create<SceneState>((set) => ({
  threeScene: null,
  setThreeScene: (v) => set({ threeScene: v }),
  numberOfSides: 0,
  setNumberOfSides: (n) => set({ numberOfSides: n }),
  sidesLength: [],
  setSidesLength: (s) => set({ sidesLength: s }),
  northAngles: [],
  setNorthAngles: (a) => set({ northAngles: a }),
  isUnitFt: true,
  setIsUnitFt: (v) => set({ isUnitFt: v }),
  canChangeUnit: false,
  setCanChangeUnit: (v) => set({ canChangeUnit: v }),
  distanceFromGP: -2.25,
  setDistanceFromGP: (v) => set({ distanceFromGP: v }),
  isFormEnabled: true,
  setIsFormEnabled: (v) => set({ isFormEnabled: v }),
  spigotVisible: true,
  setSpigotVisible: (v) => set({ spigotVisible: v }),
  transformControlActive: false,
  setTransformControlActive: (v) => set({ transformControlActive: v }),
  textAnnotations: "",
  setTextAnnotations: (v) => set({ textAnnotations: v }),
  imageAsBase64String: null,
  setImageAsBase64String: (v) => set({ imageAsBase64String: v }),
  isglassHeight42: true,
  setIsGlassHeight42: (v) => set({ isglassHeight42: v }),
  shouldDraw: true,
  setShouldDraw: (v) => set({ shouldDraw: v }),
}));

// Keep backward compat — just renders children, no provider needed with zustand
export function SceneProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

// Alias for components that used the old hook name
export const useSceneContext = () => useSceneStore();
