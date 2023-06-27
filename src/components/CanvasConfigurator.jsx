import React, { useState } from "react";
import { Link } from "react-router-dom";
import ThreeScene from "./Canvas/ThreeFC.jsx";
//COMPONENTS
import Angles from "./ConfiguratorSections/Angles";
import NumberOfSides from "./ConfiguratorSections/NumberOfSides";
import SidesLength from "./ConfiguratorSections/SidesLength";
import DistaceOfGlass from "./ConfiguratorSections/DistaceOfGlass";
import SpigotsAndScrew from "./ConfiguratorSections/SpigotsAndScrew";
import Quote from "./Quote";
//CONTEXT API
import { appViewContainer } from "./Context/sceneContext.jsx";
import { useEffect } from "react";

const CanvasConfigurator = () => {
  const [show, setShow] = useState(true);
  const [email, setEmail] = useState(null);
  const [emailValidMessage, setEmailValidMessage] = useState("");
  const [incompleFormPrompt, setIncompleteFormPromt] = useState("");
  const [incompleFormSidesPrompt, setIncompleteFormSidesPromt] = useState("");
  const [blackMattOption, setBlackMattOption] = useState(false);
  const [screwType, setScrewType] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [newAnnotation, setNewAnnotation] = useState("");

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
    spigotVisible,
    setSpigotVisible,
    transformControlActive,
    setTransformControlActive,
    setTextAnnotations,
    setImageAsBase64String,
  } = appViewContainer();

  const onClickUnitChange = (e) => {
    if (!canChangeUnit) return;
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    if (!isFormEnabled) return;
    threeScene.measure.updateUnit(!isUnitFt);
    setIsUnitFt(!isUnitFt);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    const reader = new FileReader();

    reader.onloadend = () => {
      setImageAsBase64String(reader.result);
    };

    if (file) {
      reader.readAsDataURL(file);
    }
  };

  const onClickRestart = () => {
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    setCanChangeUnit(false);
    setIsUnitFt(true);
    setIsFormEnabled(true);
    threeScene.restartCanvas(isUnitFt);
  };

  const onClickSpigotVisibile = () => {
    console.log("spigot clicked", spigotVisible);
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    if (!isFormEnabled) return;
    setSpigotVisible(!spigotVisible);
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
    threeScene.downloadDrawing(distanceFromGP);
  };

  const onClickUploadDrawing = () => {
    console.log("upload initiated");

    if (!threeScene.shouldDraw) {
      console.log("upload not allowed");
      return;
    }
    console.log("upload allowed");

    const fileInput = document.getElementById("jsonFileInput");
    const file = fileInput.files[0];

    if (file) {
      const reader = new FileReader();

      reader.onload = function (e) {
        const contents = e.target.result;
        const jsonData = JSON.parse(contents);

        // Handle the uploaded JSON data
        // console.log(jsonData.points);
        threeScene.generateDrawingWithJson(jsonData);
      };

      reader.readAsText(file);
      console.log("upload completed");
      // console.log(file, fileInput.files[0], fileInput.files, reader, reader.result);
    } else {
      console.log("No file or currupted file");
    }
  };

  // useEffect(() => {
  //   if (threeScene === null) return;
  //   if (threeScene.measure === null) return;
  // }, [isUnitFt]);

  const nextButton = () => {
    if (isFormEnabled) {
      onClickGenerateDrawing();
    }

    let sidesLengthInInches = threeScene.measure.sidesLengthforQuote;

    if (show) {
      if (numberOfSides <= 0 || !numberOfSides) {
        setIncompleteFormSidesPromt(
          "Please make sure number of all sides greater than 0"
        );
        return;
      } else if (sidesLength.includes(undefined)) {
        setIncompleteFormSidesPromt(
          "Please fill in correct length for all sides !"
        );
        return;
      } else if (!sidesLengthInInches.every((e) => e[0] >= 14)) {
        setIncompleteFormSidesPromt(
          "Please make sure all sides are greater or equal to 14 inches in value"
        );
        return;
      } else {
        setIncompleteFormSidesPromt("");
        setIncompleteFormPromt("");
        setShow(!show);
      }
    } else {
      let emailValidation = String(email)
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
    <div className="px-1 py-1 h-screen">
      <div className="relative h-full flex justify-between">
        <div className="flex flex-row absolute w-[98.5vw] h-[99vh]">
          {/* Canvas part */}

          <div className="w-fit bg-slate-200 grow border-2 overflow-hidden">
            <ThreeScene />

            {/* Buttons */}
            <div className="absolute top-0 left-0 flex gap-2 m-4 z-10">
              <input type="file" id="jsonFileInput" accept=".json"></input>
              <button
                className="bg-blue-500 text-white px-4 py-2 rounded-md"
                onClick={onClickUploadDrawing}
              >
                Upload
              </button>
              <button
                className="bg-green-500 text-white px-4 py-2 rounded-md"
                onClick={onClickDownloadDrawing}
              >
                Download
              </button>
              <div>
                <input type="file" onChange={handleImageUpload} />
                <p>Image</p>
              </div>
              <button
                className="bg-yellow-500 text-white px-4 py-2 rounded-md"
                onClick={() => setShowPopup(true)}
              >
                Add Text
              </button>
              {showPopup && (
                <div className="absolute z-50 w-full h-full flex items-center justify-center bg-opacity-50 bg-black">
                  <div className="bg-white p-5 rounded-md">
                    <h2 className="text-2xl mb-2">Add New Annotation</h2>
                    <input
                      type="text"
                      className="border-2 border-gray-200 p-2 w-full"
                      value={newAnnotation}
                      onChange={(e) => setNewAnnotation(e.target.value)}
                    />
                    <div className="flex justify-end mt-3">
                      <button
                        className="mr-2 px-4 py-2 bg-blue-500 text-white rounded-md"
                        onClick={() => {
                          setTextAnnotations((prev) => [
                            ...prev,
                            newAnnotation,
                          ]);
                          setNewAnnotation("");
                          setShowPopup(false);
                        }}
                      >
                        Add
                      </button>
                      <button
                        className="px-4 py-2 bg-red-500 text-white rounded-md"
                        onClick={() => setShowPopup(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Configuration part */}
          <div className=" bg-slate-100 w-1/4 grow min-w-[300px] border-[#373f44]  px-4 h-[99vh] overflow-y-scroll shadow-lg">
            <div className="mt-4">
              {show ? (
                <div className="flex flex-col space-y-4 mb-2">
                  <div className="flex justify-between ">
                    {/* Units button */}
                    <div className="flex gap-6 ">
                      {/* <label className="text-lg">Units</label> */}
                      <p
                        className="p-1 px-2 bg-slate-300 text-center rounded-md cursor-pointer"
                        onClick={onClickUnitChange}
                      >
                        {isUnitFt ? "ft" : "in"}
                      </p>
                    </div>
                    {/* Edit button */}
                    <div className="flex gap-6 ">
                      {/* <label className="text-lg">Units</label> */}
                      <p
                        className="p-1 px-2 bg-slate-300 text-center rounded-md cursor-pointer"
                        onClick={() =>
                          setTransformControlActive((state) => !state)
                        }
                      >
                        {transformControlActive ? "Select" : "Draw"}
                      </p>
                    </div>
                    {/* restart button */}
                    <div
                      onClick={onClickRestart}
                      className="p-1 hover:bg-slate-300 cursor-pointer rounded-md"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="w-6 h-6"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                        />
                      </svg>
                    </div>
                    {/* Spigots button */}
                    {/* <div
                      onClick={onClickSpigotVisibile}
                      className={`${"p-1 cursor-pointer rounded-md"}${
                        spigotVisible ? " bg-slate-300" : ""
                      }`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke-width="1.5"
                        stroke="currentColor"
                        class="w-6 h-6"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M21.75 6.75a4.5 4.5 0 01-4.884 4.484c-1.076-.091-2.264.071-2.95.904l-7.152 8.684a2.548 2.548 0 11-3.586-3.586l8.684-7.152c.833-.686.995-1.874.904-2.95a4.5 4.5 0 016.336-4.486l-3.276 3.276a3.004 3.004 0 002.25 2.25l3.276-3.276c.256.565.398 1.192.398 1.852z"
                        />
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M4.867 19.125h.008v.008h-.008v-.008z"
                        />
                      </svg>
                    </div> */}
                    {/* Generate Drawing button */}
                    <div
                      onClick={onClickGenerateDrawing}
                      className="p-1 hover:bg-slate-300 cursor-pointer rounded-md"
                    >
                      <svg
                        fill="#000000"
                        version="1.1"
                        id="Capa_1"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 48.956 48.955"
                        className="w-6 h-6"
                      >
                        <g>
                          <path
                            d="M24.698,19.041l4.338,4.336l-1.065,1.066l-4.338-4.336L24.698,19.041z M32.826,14.269c-0.927-0.928-2.427-0.928-3.354,0
		l-3.604,3.603l4.338,4.337l3.604-3.604c0.928-0.928,0.928-2.429,0-3.354L32.826,14.269z M0.696,43.043
		c-0.928,0.926-0.928,2.43,0,3.354l0.98,0.98c0.927,0.928,2.429,0.928,3.354,0l21.655-21.655l-4.337-4.339L0.696,43.043z
		 M42.708,13.878l-0.803,2.113l-2.112,0.802l2.112,0.804l0.803,2.112l0.803-2.112l2.112-0.804l-2.112-0.802L42.708,13.878z
		 M35.958,4.718l-1.455-3.835l-1.453,3.835l-3.836,1.455l3.836,1.455l1.453,3.836l1.455-3.836l3.835-1.455L35.958,4.718z
		 M46.689,6.856l-0.857-2.267l-0.857,2.267l-2.266,0.857l2.266,0.86l0.857,2.265l0.857-2.265l2.267-0.86L46.689,6.856z"
                          />
                        </g>
                      </svg>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setShow(!show)}
                  className="border h-8 w-1/5 rounded-lg cursor-pointer px-4 py-1 bg-cyan-500 text-white hover:bg-cyan-600"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                    class="w-6 h-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
                    />
                  </svg>
                </div>
              )}
              {show ? (
                <>
                  {/* <NumberOfSides /> */}
                  <div className="">
                    <SidesLength
                      incompleFormSidesPrompt={incompleFormSidesPrompt}
                    />
                  </div>
                  <div className="">
                    <Angles />
                  </div>
                  <div className="">
                    <DistaceOfGlass />
                  </div>
                  <div className="">
                    <SpigotsAndScrew
                      blackMattOption={blackMattOption}
                      setBlackMattOption={setBlackMattOption}
                      screwType={screwType}
                      setScrewType={setScrewType}
                    />
                  </div>
                </>
              ) : (
                <div className="pt-2">
                  <Quote
                    lengthOfSidesArray={threeScene.measure.sidesLengthforQuote}
                    blackMattOption={blackMattOption}
                    screwType={screwType}
                    email=""
                  />
                  <div className="pt-4">
                    <label className="text-xl font-bold ">
                      Type your email
                    </label>
                    {emailValidMessage && (
                      <div className="tex-xs text-red-500 px-2 italic">
                        {emailValidMessage}
                      </div>
                    )}
                    <div className="mt-2">
                      <input
                        class="shadow appearance-none border rounded w-full h-10 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="noOfSlides"
                        type="text"
                        placeholder="Email..."
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col bottom-0 py-1 px-2 border-t-2 border-[#a9a9a9] mt-4">
              {show ? (
                <button
                  onClick={nextButton}
                  className="bg-cyan-500 text-white hover:bg-cyan-600 font-bold py-2 px-4 rounded-full my-2 "
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={nextButton}
                  className="bg-cyan-500 text-white hover:bg-cyan-600 font-bold py-2 px-4 rounded-full my-2"
                >
                  Submit
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CanvasConfigurator;
