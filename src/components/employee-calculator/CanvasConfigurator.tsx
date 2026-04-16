"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { SceneProvider, useSceneContext } from "./SceneContext";
import {
  SidesLength,
  Angles,
  DistanceOfGlass,
  GlassPanelHeight,
  SpigotsAndScrew,
  ConnectorType,
} from "./ConfigSections";
import Quote from "./Quote";
import { RotateCcw, RulerIcon } from "lucide-react";

// Dynamic import ThreeScene to avoid SSR issues with Three.js
const ThreeScene = dynamic(() => import("./ThreeScene"), {
  ssr: false,
  loading: () => (
    <div style={{ width: "100%", height: "100%", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "#666" }}>Loading 3D Canvas...</p>
    </div>
  ),
});

function ConfiguratorInner() {
  const [show, setShow] = useState(true); // true = design, false = quote
  const [email, setEmail] = useState("");
  const [incompleteFormPrompt, setIncompleteFormPrompt] = useState("");
  const [incompleteSidesPrompt, setIncompleteSidesPrompt] = useState("");
  const [blackMattOption, setBlackMattOption] = useState("");
  const [screwType, setScrewType] = useState("");
  const [connectorType, setConnectorType] = useState<Record<string, number>>({});

  const {
    threeScene,
    numberOfSides,
    sidesLength,
    isUnitFt,
    setIsUnitFt,
    canChangeUnit,
    isglassHeight42,
    distanceFromGP,
    setIsFormEnabled,
    setNumberOfSides,
    setSidesLength,
    setNorthAngles,
    setCanChangeUnit,
    setShouldDraw,
  } = useSceneContext();

  const handleRestart = useCallback(() => {
    if (threeScene) {
      threeScene.restartCanvas(isUnitFt);
    }
    setShow(true);
    setIncompleteFormPrompt("");
    setIncompleteSidesPrompt("");
  }, [threeScene, isUnitFt]);

  const handleToggleUnit = useCallback(() => {
    if (!canChangeUnit) return;
    setIsUnitFt(!isUnitFt);
    if (threeScene && threeScene.measure) {
      threeScene.measure.updateUnit(!isUnitFt);
    }
  }, [canChangeUnit, isUnitFt, setIsUnitFt, threeScene]);

  const onClickGenerateDrawing = useCallback(() => {
    if (numberOfSides === 0) {
      setIncompleteFormPrompt("Please draw sides on the canvas first.");
      return;
    }
    if (sidesLength.some((s) => s === 0)) {
      setIncompleteSidesPrompt("All sides must have a length greater than 0.");
      return;
    }
    if (!blackMattOption) {
      setIncompleteFormPrompt("Please select a spigot type.");
      return;
    }
    if (!screwType) {
      setIncompleteFormPrompt("Please select a screw type.");
      return;
    }

    setIncompleteFormPrompt("");
    setIncompleteSidesPrompt("");
    setIsFormEnabled(false);

    if (threeScene) {
      threeScene.generateFinalDrawing(distanceFromGP);
    }
    setShow(false);
  }, [numberOfSides, sidesLength, blackMattOption, screwType, setIsFormEnabled, threeScene, distanceFromGP]);

  // Get sidesLengthForQuote from the measure object
  const sidesLengthForQuote = threeScene?.measure?.sidesLengthforQuote ?? [];

  return (
    <div className="flex overflow-hidden" style={{ height: "calc(100vh - 52px)" }}>
      {/* Left: Canvas */}
      <div className="relative" style={{ width: "75%", height: "100%" }}>
        {/* Toolbar */}
        <div className="absolute top-4 left-4 z-10 flex gap-2">
          <button
            onClick={handleRestart}
            className="bg-white p-2 rounded-md shadow-md hover:bg-gray-50 transition-colors"
            title="Restart"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            onClick={handleToggleUnit}
            className={`px-3 py-2 rounded-md shadow-md text-sm font-medium transition-colors ${
              canChangeUnit
                ? "bg-white hover:bg-gray-50 cursor-pointer"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
            title="Toggle units"
            disabled={!canChangeUnit}
          >
            <span className="flex items-center gap-1">
              <RulerIcon className="w-4 h-4" />
              {isUnitFt ? "ft" : "in"}
            </span>
          </button>
        </div>

        <ThreeScene />
      </div>

      {/* Right: Config panel */}
      <div className="overflow-y-auto bg-white border-l border-gray-200 p-4" style={{ width: "25%", height: "100%" }}>
        {show ? (
          <>
            <h2 className="text-lg font-bold mb-4">Configuration</h2>

            {numberOfSides > 0 && (
              <>
                <SidesLength incompleteSidesPrompt={incompleteSidesPrompt} />
                <Angles />
              </>
            )}

            <DistanceOfGlass />
            <GlassPanelHeight />
            <SpigotsAndScrew
              blackMattOption={blackMattOption}
              setBlackMattOption={setBlackMattOption}
              screwType={screwType}
              setScrewType={setScrewType}
            />
            <ConnectorType
              connectorType={connectorType}
              setConnectorType={setConnectorType}
              blackMattOption={blackMattOption}
            />

            {incompleteFormPrompt && (
              <div className="text-red-500 text-sm italic mt-2">{incompleteFormPrompt}</div>
            )}

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="customer@example.com"
              />
            </div>

            <button
              onClick={onClickGenerateDrawing}
              className="w-full mt-4 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors"
            >
              Generate Quote
            </button>
          </>
        ) : (
          <div id="quote_id_0">
            <button
              onClick={() => {
                setShow(true);
                setIsFormEnabled(true);
              }}
              className="mb-4 text-sm text-blue-600 hover:underline"
            >
              ← Back to Design
            </button>
            <Quote
              lengthOfSidesArray={sidesLengthForQuote}
              blackMattOption={blackMattOption}
              screwType={screwType}
              email={email}
              isglassHeight42={isglassHeight42}
              connectorType={connectorType}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function CanvasConfigurator() {
  return (
    <SceneProvider>
      <ConfiguratorInner />
    </SceneProvider>
  );
}
