"use client";

import { useState, useEffect } from "react";
import { useSceneStore } from "./SceneContext";
import { Ruler, Compass, AlignHorizontalSpaceAround, RectangleHorizontal, Wrench, Plug } from "lucide-react";

const SIDE_STEP = 1 / 8;

// ---- Sides Length ----
export function SidesLength({
  incompleteSidesPrompt,
}: {
  incompleteSidesPrompt: string;
}) {
  const { sidesLength, setSidesLength, threeScene, isUnitFt, northAngles, isFormEnabled } = useSceneStore();

  const handleChange = (value: string, index: number) => {
    if (!isFormEnabled) return;
    const newSidesLength = [...sidesLength];
    newSidesLength[index] = isUnitFt ? Number(value) : Number(value) / 12;
    setSidesLength(newSidesLength);
    if (threeScene !== null) {
      threeScene.measure.updateEdgeLabels(newSidesLength, northAngles);
    }
  };

  return (
    <div className="pb-5 flex flex-col">
      <label className="text-md flex flex-row items-center font-bold">
        <Ruler className="w-4 h-4 mr-2" />
        Sides Length
      </label>
      {incompleteSidesPrompt && (
        <div className="text-red-500 text-sm italic">{incompleteSidesPrompt}</div>
      )}
      <div className="flex flex-wrap gap-5 pt-4 pb-2">
        {sidesLength.map((length, index) => (
          <span className="flex items-center gap-2" key={index}>
            <p className="text-xs font-bold">{index + 1}.</p>
            <input
              className="text-sm w-16 py-1 px-1 bg-none text-gray-700 leading-tight appearance-none border-b border-solid border-black focus:outline-none"
              type="number"
              value={isUnitFt ? length : length * 12}
              min={0}
              max={isUnitFt ? 120 : 1500}
              step={isUnitFt ? SIDE_STEP / 12 : SIDE_STEP}
              onChange={(e) => handleChange(e.target.value, index)}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

// ---- Angles ----
export function Angles() {
  const { northAngles, setNorthAngles, threeScene, sidesLength, isFormEnabled } = useSceneStore();

  const handleChange = (value: string, index: number) => {
    if (!isFormEnabled) return;
    const newNorthAngles = [...northAngles];
    newNorthAngles[index] = Number(value);
    setNorthAngles(newNorthAngles);
    if (threeScene !== null) {
      threeScene.measure.updateAngleLabels(sidesLength, newNorthAngles);
    }
  };

  return (
    <div className="py-6 flex flex-col border-t border-[#DBDBDB]">
      <label className="text-md flex flex-row items-center font-bold">
        <Compass className="w-4 h-4 mr-2" />
        Angle from North
      </label>
      <div className="flex flex-wrap gap-5 pt-5">
        {northAngles.map((angle, index) => (
          <span key={index} className="flex items-center gap-2">
            <p className="text-xs font-bold">{index + 1}.</p>
            <input
              className="text-sm w-16 py-1 px-1 bg-none text-gray-700 leading-tight appearance-none border-b border-solid border-black focus:outline-none"
              type="number"
              value={angle}
              max={360}
              min={0}
              step={22.5}
              onChange={(e) => handleChange(e.target.value, index)}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

// ---- Distance of Glass ----
const SelectedCss = "bg-blue-600 py-2 px-2 text-sm rounded-lg cursor-pointer flex flex-col justify-center items-center text-white";
const NotSelectedCss = "border border-solid border-gray-300 py-2 px-2 text-sm rounded-lg cursor-pointer flex flex-col justify-center items-center";

export function DistanceOfGlass() {
  const { distanceFromGP, setDistanceFromGP, isFormEnabled } = useSceneStore();

  const handleClick = (value: number) => {
    if (!isFormEnabled) return;
    setDistanceFromGP(value);
  };

  return (
    <div className="py-6 flex flex-col gap-4 border-t border-[#DBDBDB]">
      <label className="text-md flex flex-row items-center font-bold">
        <AlignHorizontalSpaceAround className="w-4 h-4 mr-2" />
        Glass panel distance from edge
      </label>
      <div className="flex flex-wrap gap-3">
        <div
          onClick={() => handleClick(-2.25)}
          className={distanceFromGP === -2.25 ? SelectedCss : NotSelectedCss}
        >
          <span>Standard</span>
          <span>Wood Deck</span>
        </div>
        <div
          onClick={() => handleClick(0)}
          className={distanceFromGP === 0 ? SelectedCss : NotSelectedCss}
        >
          <p>Center</p>
          <p>Line</p>
        </div>
      </div>
    </div>
  );
}

// ---- Glass Panel Height ----
const SelectedCssW = "bg-blue-600 py-2 px-2 text-sm rounded-lg cursor-pointer flex flex-col justify-center items-center w-20 text-white";
const NotSelectedCssW = "border border-solid border-gray-300 py-2 px-2 text-sm rounded-lg cursor-pointer flex flex-col justify-center items-center w-20";

export function GlassPanelHeight() {
  const { isFormEnabled, isglassHeight42, setIsGlassHeight42 } = useSceneStore();

  const handleClick = (value: boolean) => {
    if (!isFormEnabled) return;
    setIsGlassHeight42(value);
  };

  return (
    <div className="py-6 flex flex-col gap-4 border-t border-[#DBDBDB]">
      <label className="text-md flex flex-row items-center font-bold">
        <RectangleHorizontal className="w-4 h-4 mr-2" />
        Glass panel Height
      </label>
      <div className="flex flex-wrap gap-3">
        <div onClick={() => handleClick(true)} className={isglassHeight42 ? SelectedCssW : NotSelectedCssW}>
          <p>42&quot;</p>
        </div>
        <div onClick={() => handleClick(false)} className={!isglassHeight42 ? SelectedCssW : NotSelectedCssW}>
          <p>36&quot;</p>
        </div>
      </div>
    </div>
  );
}

// ---- Spigots and Screw ----
export function SpigotsAndScrew({
  blackMattOption,
  setBlackMattOption,
  screwType,
  setScrewType,
}: {
  blackMattOption: string;
  setBlackMattOption: (v: string) => void;
  screwType: string;
  setScrewType: (v: string) => void;
}) {
  return (
    <div className="py-4 flex flex-col gap-4 border-t border-[#DBDBDB]">
      <div>
        <label className="text-md my-2 flex flex-row font-bold items-center">
          <Wrench className="w-4 h-4 mr-2" />
          Spigot Type
        </label>
        <select
          className={`block w-full px-4 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            blackMattOption ? "text-blue-500" : "text-gray-700"
          }`}
          value={blackMattOption}
          onChange={(e) => setBlackMattOption(e.target.value)}
        >
          <option value="">Select an option</option>
          <option value="true">Matt Black Spigots</option>
          <option value="false">Satin Spigots</option>
        </select>
      </div>
      <div className="mt-2">
        <label className="text-md my-2 flex flex-row font-bold items-center">
          <Wrench className="w-4 h-4 mr-2" />
          Screw Type
        </label>
        <select
          className={`block w-full px-4 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            screwType ? "text-blue-500" : "text-gray-700"
          }`}
          value={screwType}
          onChange={(e) => setScrewType(e.target.value)}
        >
          <option value="">Select an option</option>
          <option value="true">Caliburn Concrete Screws</option>
          <option value="false">GRK Wood Structural Screws</option>
        </select>
      </div>
    </div>
  );
}

// ---- Connector Type ----
import {
  CONNECTOR_PRICES,
  CONNECTOR_LABELS,
  CONNECTOR_IDS,
  type ConnectorFinish,
} from "@/lib/constants";

const connectorOptions: Record<ConnectorFinish, { id: string; label: string; price: number }[]> = {
  satin: CONNECTOR_IDS.map((id) => ({
    id,
    label: CONNECTOR_LABELS[id],
    price: CONNECTOR_PRICES.satin[id],
  })),
  black: CONNECTOR_IDS.map((id) => ({
    id,
    label: CONNECTOR_LABELS[id],
    price: CONNECTOR_PRICES.black[id],
  })),
};

export function ConnectorType({
  connectorType,
  setConnectorType,
  blackMattOption,
}: {
  connectorType: Record<string, number>;
  setConnectorType: (v: Record<string, number>) => void;
  blackMattOption: string;
}) {
  const [finishType, setFinishType] = useState(
    blackMattOption === "true" ? "black" : "satin"
  );
  const [selectedConnectors, setSelectedConnectors] = useState<Record<string, number>>({});

  const currentOptions = connectorOptions[finishType as keyof typeof connectorOptions];

  // Update finishType when blackMattOption changes
  useEffect(() => {
    setFinishType(blackMattOption === "true" ? "black" : "satin");
  }, [blackMattOption]);

  // Update parent state whenever selections or finishType change
  useEffect(() => {
    const connectorData: Record<string, number> = {};
    Object.entries(selectedConnectors).forEach(([type, quantity]: [string, number]) => {
      if (quantity > 0) {
        connectorData[`${finishType}${type}`] = quantity;
      }
    });
    setConnectorType(connectorData);
  }, [selectedConnectors, finishType, setConnectorType]);

  const handleQuantityChange = (connectorId: string, value: string) => {
    const newValue = parseInt(value) || 0;
    if (newValue >= 0) {
      setSelectedConnectors((prev) => ({
        ...prev,
        [connectorId]: newValue,
      }));
    }
  };

  return (
    <div className="py-4 flex flex-col gap-4 border-t border-[#DBDBDB]">
      <div>
        <label className="text-md my-2 flex flex-row font-bold items-center">
          <Plug className="w-4 h-4 mr-2" />
          Connector Types (if applicable)
        </label>

        <div className="mb-4">
          <select
            className={`block w-full px-4 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              finishType ? "text-blue-500" : "text-gray-700"
            }`}
            onChange={(e) => setFinishType(e.target.value)}
            value={finishType}
          >
            <option value="satin">Satin Finish</option>
            <option value="black">Matt Black Finish</option>
          </select>
        </div>

        <div className="space-y-4 mt-4">
          {currentOptions.map((option) => (
            <div key={option.id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">
                  {option.label} (${option.price})
                </label>
                <input
                  type="number"
                  min="0"
                  value={selectedConnectors[option.id] || 0}
                  onChange={(e) =>
                    handleQuantityChange(option.id, e.target.value)
                  }
                  className="w-24 px-2 py-1 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Qty"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
