"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useSceneStore } from "./elements/SceneContext";
import {
  SidesLength,
  Angles,
  DistanceOfGlass,
  GlassPanelHeight,
  SpigotsAndScrew,
} from "./elements/ConfigSections";
import ConnectorPicker from "./elements/ConnectorPicker";
import Quote from "./elements/Quote";
import TextAnnotationPopup from "./elements/TextAnnotationPopup";
import DashboardHeader from "../elements/DashboardHeader";
import type { Pricing } from "@/lib/pricing";
import {
  type ConnectorData,
  type ConnectorSelection,
  EMPTY_CONNECTOR_SELECTION,
} from "@/lib/connectors";
import {
  FileText,
  ImagePlus,
  Pencil,
  Move,
  Type,
  Eraser,
  FileCheck,
  Save,
  ArrowLeft,
  GlassWater,
} from "lucide-react";

const ThreeScene = dynamic(() => import("./elements/ThreeScene"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#f1f5f9",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <p style={{ color: "#666" }}>Loading 3D Canvas...</p>
    </div>
  ),
});

export default function CanvasConfigurator({
  pricing,
  connectors,
}: {
  pricing: Pricing;
  connectors: ConnectorData;
}) {
  const [show, setShow] = useState(true);
  const [email, setEmail] = useState("");
  const [emailValidMessage, setEmailValidMessage] = useState("");
  const [incompleteFormPrompt, setIncompleteFormPrompt] = useState("");
  const [incompleteSidesPrompt, setIncompleteSidesPrompt] = useState("");
  const [blackMattOption, setBlackMattOption] = useState(false);
  const [screwType, setScrewType] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [connectorSelection, setConnectorSelection] = useState<ConnectorSelection>(
    EMPTY_CONNECTOR_SELECTION
  );

  const {
    numberOfSides,
    sidesLength,
    threeScene,
    isUnitFt,
    setIsUnitFt,
    canChangeUnit,
    setCanChangeUnit,
    distanceFromGP,
    isFormEnabled,
    setIsFormEnabled,
    transformControlActive,
    setTransformControlActive,
    setTextAnnotations,
    setImageAsBase64String,
    isglassHeight42,
  } = useSceneStore();

  const onClickUnitChange = () => {
    if (!canChangeUnit) return;
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    if (!isFormEnabled) return;
    threeScene.measure.updateUnit(!isUnitFt);
    setIsUnitFt(!isUnitFt);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageAsBase64String(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const onClickRestart = () => {
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    setCanChangeUnit(false);
    setIsUnitFt(true);
    setIsFormEnabled(true);
    threeScene.restartCanvas(isUnitFt);
  };

  const onClickGenerateDrawing = () => {
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    setIsFormEnabled(false);
    threeScene.generateFinalDrawing(distanceFromGP);
  };

  const onClickDownloadDrawing = () => {
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    setIsFormEnabled(false);
    threeScene.generateFinalDrawing(distanceFromGP);
    threeScene.downloadDrawing(distanceFromGP);
  };

  const onClickUploadDrawing = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!threeScene?.shouldDraw) return;
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      const contents = e.target?.result as string;
      const jsonData = JSON.parse(contents);
      threeScene.generateDrawingWithJson(jsonData);
    };
    reader.readAsText(file);
  };

  const getHighlightIconClass = (base: string, active: boolean) =>
    active ? `${base} text-blue-700` : base;

  const nextButton = () => {
    if (isFormEnabled) {
      onClickGenerateDrawing();
    }

    const sidesLengthInInches = threeScene?.measure?.sidesLengthforQuote;

    if (show) {
      if (numberOfSides <= 0 || !numberOfSides) {
        setIncompleteSidesPrompt(
          "Please make sure number of all sides greater than 0"
        );
        return;
      } else if (sidesLength.includes(undefined as any)) {
        setIncompleteSidesPrompt(
          "Please fill in correct length for all sides !"
        );
        return;
      } else if (sidesLengthInInches && !sidesLengthInInches.every((e: any) => e[0] >= 10)) {
        setIncompleteSidesPrompt(
          "Please make sure all sides are greater or equal to 10 inches in value"
        );
        return;
      } else {
        setIncompleteSidesPrompt("");
        setIncompleteFormPrompt("");
        setShow(!show);
      }
    } else {
      const emailValidation = String(email)
        .toLowerCase()
        .match(
          /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        );

      if (emailValidation === null) {
        setEmailValidMessage("Please enter a correct email address");
        return;
      } else {
        setEmailValidMessage("");
      }
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <DashboardHeader />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Canvas part */}
        {showPopup && (
          <TextAnnotationPopup
            setShowPopup={setShowPopup}
            setTextAnnotations={setTextAnnotations}
          />
        )}

        <div className="relative flex-1 bg-slate-200 border-2 overflow-hidden">
          <ThreeScene />

            {/* Buttons */}
            <div className="absolute top-0 left-0 flex gap-2 m-4 z-10 w-3/4 justify-between">
              <div className="flex flex-col">
                <div className="flex flex-row mb-2">
                  <div className="bg-white rounded-md flex justify-center items-center px-4 shadow-md font-bold mr-2">
                    CLEARRAIL
                  </div>
                  <button
                    className="bg-white p-3 rounded-md shadow-md mr-2"
                    onClick={() => {
                      /* PDF generation - placeholder */
                    }}
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                  <div className="bg-white p-3 rounded-md shadow-md mr-2">
                    <input
                      type="file"
                      id="file-upload"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: "none" }}
                    />
                    <label
                      htmlFor="file-upload"
                      className="bg-white flex rounded-md shadow-md cursor-pointer"
                    >
                      <ImagePlus className="w-4 h-4" />
                    </label>
                  </div>
                  <button
                    className={getHighlightIconClass(
                      "bg-white p-3 rounded-md shadow-md mr-2",
                      !transformControlActive
                    )}
                    onClick={() => setTransformControlActive(false)}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    className={getHighlightIconClass(
                      "bg-white p-3 rounded-md shadow-md mr-2",
                      transformControlActive
                    )}
                    onClick={() => setTransformControlActive(true)}
                  >
                    <Move className="w-4 h-4" />
                  </button>
                  <button
                    className="bg-white p-3 rounded-md shadow-md mr-2"
                    onClick={() => setShowPopup(true)}
                  >
                    <Type className="w-4 h-4" />
                  </button>
                  <button
                    className="bg-white p-3 rounded-md shadow-md mr-2"
                    onClick={onClickRestart}
                  >
                    <Eraser className="w-4 h-4" />
                  </button>
                </div>
                <div className="bg-white rounded-md shadow-md p-3 text-xs flex-row w-28">
                  <div className="mb-1 hover:bg-gray-200 rounded-md">
                    <input
                      type="file"
                      id="settings-upload"
                      accept=".json"
                      onChange={onClickUploadDrawing}
                      style={{ display: "none" }}
                    />
                    <label
                      htmlFor="settings-upload"
                      className="bg-white flex rounded-md cursor-pointer hover:bg-gray-200"
                    >
                      <FileCheck className="w-4 h-4 text-neutral-400 mr-1" />
                      Open File
                    </label>
                  </div>
                  <div className="mb-1 hover:bg-gray-200 rounded-md">
                    <button
                      className="flex items-center"
                      onClick={onClickDownloadDrawing}
                    >
                      <Save className="w-4 h-4 text-neutral-400 mr-1" />
                      Save File
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex h-10">
                <button
                  className="bg-white py-2 px-3 w-10 rounded-md shadow-md mr-2"
                  onClick={onClickUnitChange}
                >
                  {isUnitFt ? "ft" : "in"}
                </button>
                <button
                  className="bg-white px-2 py-3 rounded-md shadow-md"
                  onClick={onClickGenerateDrawing}
                >
                  <GlassWater className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>

        {/* Configuration part */}
        <div
          className="bg-white w-1/4 min-w-[300px] border-l border-[#373f44] px-4 overflow-y-auto shadow-lg"
          id="quote_id_0"
        >
            <div className="mt-4">
              {show ? (
                <div className="flex flex-col space-y-4 mb-2">
                  <div className="flex justify-between">
                    <div className="flex gap-6"></div>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setShow(!show)}
                  className="h-8 text-xl rounded-lg cursor-pointer py-1 text-black hover:text-blue-600"
                >
                  <ArrowLeft className="w-6 h-6" />
                </div>
              )}
              {show ? (
                <>
                  <div>
                    <SidesLength
                      incompleteSidesPrompt={incompleteSidesPrompt}
                    />
                  </div>
                  <div>
                    <Angles />
                  </div>
                  <div>
                    <DistanceOfGlass />
                  </div>
                  <div>
                    <GlassPanelHeight />
                  </div>
                  <div>
                    <SpigotsAndScrew
                      blackMattOption={String(blackMattOption)}
                      setBlackMattOption={(v: string) =>
                        setBlackMattOption(v === "true")
                      }
                      screwType={String(screwType)}
                      setScrewType={(v: string) => setScrewType(v === "true")}
                    />
                  </div>
                  <div>
                    <ConnectorPicker
                      data={connectors}
                      onChange={setConnectorSelection}
                    />
                  </div>
                  {incompleteSidesPrompt && (
                    <div className="text-red-500 text-sm italic px-2">
                      {incompleteSidesPrompt}
                    </div>
                  )}
                  <div className="flex flex-col bottom-0 py-1 px-2 border-t border-[#DBDBDB] mt-4">
                    <button
                      onClick={nextButton}
                      className="bg-blue-600 text-white hover:bg-blue-800 font-bold py-2 px-4 rounded-xl my-2"
                    >
                      Generate Quote
                    </button>
                  </div>
                </>
              ) : (
                <div className="pt-2">
                  <Quote
                    pricing={pricing}
                    lengthOfSidesArray={
                      threeScene?.measure?.sidesLengthforQuote ?? []
                    }
                    blackMattOption={String(blackMattOption)}
                    screwType={String(screwType)}
                    isglassHeight42={isglassHeight42}
                    email=""
                    connectorSelection={connectorSelection}
                  />
                  <div className="pt-4">
                    <label className="text-xl font-bold">
                      Type your email
                    </label>
                    {emailValidMessage && (
                      <div className="text-xs text-red-500 px-2 italic">
                        {emailValidMessage}
                      </div>
                    )}
                    <div className="mt-2">
                      <input
                        className="shadow appearance-none border rounded w-full h-10 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        type="text"
                        placeholder="Email..."
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col bottom-0 py-1 px-2 border-t border-[#DBDBDB] mt-4">
                    <button
                      onClick={() => console.log("submit")}
                      className="bg-blue-600 text-white hover:bg-blue-800 font-bold py-2 px-4 rounded-xl my-2"
                    >
                      Submit
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
}
