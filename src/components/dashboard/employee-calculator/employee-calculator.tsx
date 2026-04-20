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
import DashboardHeader from "../elements/DashboardHeader";
import AnnotationOverlay from "./elements/AnnotationOverlay";
import {
  type Annotation,
  type ArrowAnnotation,
  type TextAnnotation,
  newId,
} from "./elements/annotations";
import type { Pricing } from "@/lib/pricing";
import {
  type ConnectorData,
  type ConnectorSelection,
  EMPTY_CONNECTOR_SELECTION,
} from "@/lib/connectors";
import {
  ImagePlus,
  Type,
  FileCheck,
  Save,
  ArrowLeft,
  ArrowRight,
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
  const [connectorSelection, setConnectorSelection] = useState<ConnectorSelection>(
    EMPTY_CONNECTOR_SELECTION
  );
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);

  const {
    numberOfSides,
    setNumberOfSides,
    sidesLength,
    setSidesLength,
    setNorthAngles,
    threeScene,
    isUnitFt,
    setIsUnitFt,
    canChangeUnit,
    setCanChangeUnit,
    distanceFromGP,
    setDistanceFromGP,
    isFormEnabled,
    setIsFormEnabled,
    isglassHeight42,
    setIsGlassHeight42,
  } = useSceneStore();

  const setUnit = (wantFt: boolean) => {
    if (isUnitFt === wantFt) return;
    if (!canChangeUnit) return;
    if (!threeScene?.measure) return;
    if (!isFormEnabled) return;
    threeScene.measure.updateUnit(wantFt);
    setIsUnitFt(wantFt);
  };

  const unitDisabled =
    !canChangeUnit || !threeScene?.measure || !isFormEnabled;

  const canCreateDrawing =
    numberOfSides > 0 &&
    sidesLength.length === numberOfSides &&
    !sidesLength.some(
      (l) => l === undefined || l === null || (l as unknown as string) === ""
    );

  // Compute a sensible world position for a new annotation: the current
  // ground-plane point the camera is looking at (roughly the canvas center).
  const currentWorldCenter = (): { x: number; y: number; z: number } => {
    if (!threeScene) return { x: 0, y: 0, z: 0 };
    return {
      x: threeScene.camera.position.x,
      y: 0,
      z: threeScene.camera.position.z,
    };
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const src = reader.result;
      if (typeof src !== "string") return;
      const id = newId();
      setAnnotations((prev) => [
        ...prev,
        {
          id,
          kind: "image",
          src,
          anchor: currentWorldCenter(),
          width: 240,
          height: 240,
          rotation: 0,
        },
      ]);
      setSelectedAnnotationId(id);
    };
    reader.onerror = (err) => {
      console.error("[image-upload] FileReader error", err);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const onClickRestart = () => {
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    setCanChangeUnit(false);
    setIsUnitFt(true);
    setIsFormEnabled(true);
    setAnnotations([]);
    setSelectedAnnotationId(null);
    threeScene.restartCanvas(isUnitFt);

    // Return the sidebar to the form view (not the quote view) and clear
    // the quote-related inputs and any validation prompts.
    setShow(true);
    setEmail("");
    setEmailValidMessage("");
    setIncompleteFormPrompt("");
    setIncompleteSidesPrompt("");

    // Reset the right-sidebar form's local state.
    setBlackMattOption(false);
    setScrewType(false);
    setConnectorSelection(EMPTY_CONNECTOR_SELECTION);

    // Reset the shared store fields driving the form + quote.
    setNumberOfSides(0);
    setSidesLength([]);
    setNorthAngles([]);
    setDistanceFromGP(-2.25);
    setIsGlassHeight42(true);
  };

  const addTextAnnotation = () => {
    const id = newId();
    const center = currentWorldCenter();
    const ann: TextAnnotation = {
      id,
      kind: "text",
      anchor: center,
      text: "",
      width: 320,
      height: 40,
      rotation: 0,
      fontSize: 16,
    };
    setAnnotations((prev) => [...prev, ann]);
    setSelectedAnnotationId(id);
    // Focus the editor on the next paint
    setTimeout(() => {
      document
        .querySelector<HTMLElement>(`[data-ann="${id}"] [contenteditable]`)
        ?.focus();
    }, 0);
  };

  const addArrowAnnotation = () => {
    if (!threeScene) return;
    const center = currentWorldCenter();
    // Default: 12-foot horizontal arrow centered on camera target
    const id = newId();
    const ann: ArrowAnnotation = {
      id,
      kind: "arrow",
      from: { x: center.x - 6, y: 0, z: center.z },
      to: { x: center.x + 6, y: 0, z: center.z },
    };
    setAnnotations((prev) => [...prev, ann]);
    setSelectedAnnotationId(id);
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
      setIsFormEnabled(false);
    };
    reader.readAsText(file);
    event.target.value = "";
  };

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
        <div className="relative flex-1 bg-slate-200 border-2 overflow-hidden">
          <ThreeScene />

          {threeScene && (
            <AnnotationOverlay
              threeScene={threeScene}
              annotations={annotations}
              setAnnotations={setAnnotations}
              selectedId={selectedAnnotationId}
              setSelectedId={setSelectedAnnotationId}
            />
          )}

          {/* Left cluster — toolbar (context-sensitive) */}
          <div className="absolute top-0 left-0 flex flex-col gap-2 m-4 z-10">
            {isFormEnabled ? (
              <div className="bg-white rounded-md shadow-md">
                <input
                  type="file"
                  id="settings-upload"
                  accept=".json"
                  onChange={onClickUploadDrawing}
                  style={{ display: "none" }}
                />
                <label
                  htmlFor="settings-upload"
                  className="flex items-center text-sm px-3 py-2 cursor-pointer hover:bg-gray-50 rounded-md"
                >
                  <FileCheck className="w-4 h-4 text-neutral-500 mr-2" />
                  Open File
                </label>
              </div>
            ) : (
              <>
                <div className="flex flex-row">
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
                      className="flex cursor-pointer"
                      title="Add image"
                    >
                      <ImagePlus className="w-4 h-4" />
                    </label>
                  </div>
                  <button
                    className="bg-white p-3 rounded-md shadow-md mr-2"
                    onClick={addTextAnnotation}
                    title="Add text"
                  >
                    <Type className="w-4 h-4" />
                  </button>
                  <button
                    className="bg-white p-3 rounded-md shadow-md"
                    onClick={addArrowAnnotation}
                    title="Add arrow"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="bg-white rounded-md shadow-md">
                  <button
                    className="flex items-center text-sm px-3 py-2 hover:bg-gray-50 rounded-md w-full"
                    onClick={onClickDownloadDrawing}
                  >
                    <Save className="w-4 h-4 text-neutral-500 mr-2" />
                    Save File
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Right cluster — units + primary action */}
          <div className="absolute top-0 right-0 flex gap-3 m-4 z-10 items-start">
            <div
              className={`flex rounded-md shadow-md overflow-hidden text-sm font-medium ${
                unitDisabled ? "opacity-50" : ""
              }`}
            >
              <button
                onClick={() => setUnit(true)}
                disabled={unitDisabled}
                className={`px-4 py-2 transition-colors ${
                  isUnitFt
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                } ${unitDisabled ? "cursor-not-allowed" : ""}`}
              >
                ft
              </button>
              <button
                onClick={() => setUnit(false)}
                disabled={unitDisabled}
                className={`px-4 py-2 transition-colors border-l border-gray-200 ${
                  !isUnitFt
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                } ${unitDisabled ? "cursor-not-allowed" : ""}`}
              >
                in
              </button>
            </div>

            {isFormEnabled && (
              <button
                onClick={onClickGenerateDrawing}
                disabled={!canCreateDrawing}
                title={
                  canCreateDrawing
                    ? "Create drawing from entered sides"
                    : "Enter number of sides and a length for each side first"
                }
                className={`text-sm font-medium px-4 py-2 rounded-md shadow-md transition-colors bg-blue-600 text-white hover:bg-blue-700 ${
                  !canCreateDrawing ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                Create Drawing
              </button>
            )}
          </div>

          {/* Bottom-right — Reset (only after drawing is created) */}
          {!isFormEnabled && (
            <button
              onClick={onClickRestart}
              className="absolute bottom-0 right-0 m-4 z-10 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium px-4 py-2 rounded-md shadow-md border border-gray-200"
              title="Clear the drawing and start over"
            >
              Reset
            </button>
          )}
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
