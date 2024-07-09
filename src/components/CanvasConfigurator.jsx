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
import { generatePDF, generatePDFRenderTargets } from "../utils/generatePdf";
//CONTEXT API
import { appViewContainer } from "./Context/sceneContext.jsx";
import TextAnnotationPopup from "./TextAnnotationPopup.jsx";

import { HiTrash, HiPencil } from "react-icons/hi";
import {
  BsFillFileEarmarkCheckFill,
  BsFillImageFill,
  BsFiletypePdf,
  BsEraserFill,
} from "react-icons/bs";
import { LuTextCursor, LuGrab, LuImagePlus } from "react-icons/lu";
import { BiMove } from "react-icons/bi";
import { AiFillSave } from "react-icons/ai";
import glass from "../img/glass.png";
import { MdOutlineKeyboardBackspace } from "react-icons/md";
import GlassPanelHeight from "./ConfiguratorSections/GlassPanelHeight.jsx";

const CanvasConfigurator = () => {
  const [show, setShow] = useState(true);
  const [email, setEmail] = useState("");
  const [emailValidMessage, setEmailValidMessage] = useState("");
  const [incompleFormPrompt, setIncompleteFormPromt] = useState("");
  const [incompleFormSidesPrompt, setIncompleteFormSidesPromt] = useState("");
  const [blackMattOption, setBlackMattOption] = useState(false);
  const [screwType, setScrewType] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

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
    isglassHeight42,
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
    setIsFormEnabled(false);
    threeScene.generateFinalDrawing(distanceFromGP);
    threeScene.downloadDrawing(distanceFromGP);
  };

  const onClickUploadDrawing = (event) => {
    console.log("upload initiated");

    if (!threeScene.shouldDraw) {
      console.log("upload not allowed");
      return;
    }
    console.log("upload allowed");

    const file = event.target.files[0];

    if (file) {
      const reader = new FileReader();

      reader.onload = function (event) {
        const contents = event.target.result;
        const jsonData = JSON.parse(contents);

        // Handle the uploaded JSON data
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

  const getHighlightIconClass = (descr, state) =>
    state ? `${descr} text-blue-700` : descr;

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
      } else if (!sidesLengthInInches.every((e) => e[0] >= 10)) {
        setIncompleteFormSidesPromt(
          "Please make sure all sides are greater or equal to 10 inches in value"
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
          {showPopup && (
            <TextAnnotationPopup
              setShowPopup={setShowPopup}
              setTextAnnotations={setTextAnnotations}
            />
          )}

          <div className="w-fit bg-slate-200 grow border-2 overflow-hidden">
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
                    onClick={generatePDF}
                    //   () =>
                    //     generatePDFRenderTargets(
                    //       threeScene.scene,
                    //       threeScene.camera,
                    //       threeScene.renderer
                    //     )
                    // }
                  >
                    <BsFiletypePdf />
                  </button>
                  <div className="bg-white p-3 rounded-md shadow-md mr-2">
                    <input
                      type="file"
                      id="file-upload"
                      onChange={handleImageUpload}
                      style={{ display: "none" }}
                    />
                    <label
                      htmlFor="file-upload"
                      className="bg-white flex rounded-md shadow-md cursor-pointer"
                    >
                      <LuImagePlus />
                    </label>
                  </div>
                  <button
                    className={getHighlightIconClass(
                      "bg-white p-3 rounded-md shadow-md mr-2",
                      !transformControlActive
                    )}
                    onClick={() => setTransformControlActive(false)}
                  >
                    <HiPencil />
                  </button>
                  <button
                    className={getHighlightIconClass(
                      "bg-white p-3 rounded-md shadow-md mr-2",
                      transformControlActive
                    )}
                    onClick={() => setTransformControlActive(true)}
                  >
                    <BiMove />
                  </button>
                  <button
                    className="bg-white p-3 rounded-md shadow-md mr-2"
                    onClick={() => setShowPopup(true)}
                  >
                    <LuTextCursor />
                  </button>
                  <button
                    className="bg-white p-3 rounded-md shadow-md mr-2"
                    onClick={onClickRestart}
                  >
                    <BsEraserFill />
                  </button>
                </div>
                <div className="bg-white rounded-md shadow-md p-3 text-xs flex-row w-28">
                  <div className="mb-1 hover:bg-gray-200 rounded-md">
                    <input
                      type="file"
                      id="settings-upload"
                      onChange={onClickUploadDrawing}
                      style={{ display: "none" }}
                    />

                    <label
                      htmlFor="settings-upload"
                      className="bg-white flex rounded-md cursor-pointer hover:bg-gray-200"
                    >
                      <BsFillFileEarmarkCheckFill className="text-neutral-400 mr-1" />
                      Open File
                    </label>
                  </div>
                  <div className="mb-1 hover:bg-gray-200 rounded-md">
                    <button
                      className="flex items-center"
                      onClick={onClickDownloadDrawing}
                    >
                      <AiFillSave className="text-neutral-400 mr-1" />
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
                  <img src={glass} alt="glass view" className="w-6" />
                </button>
              </div>
            </div>
          </div>

          {/* Configuration part */}
          <div
            className=" bg-white w-1/4 grow min-w-[300px] border-[#373f44]  px-4 h-[99vh] overflow-y-scroll shadow-lg"
            id="quote_id_0"
          >
            <div className="mt-4">
              {show ? (
                <div className="flex flex-col space-y-4 mb-2">
                  <div className="flex justify-between ">
                    {/* Units button */}
                    <div className="flex gap-6 "></div>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setShow(!show)}
                  className=" h-8 text-xl rounded-lg cursor-pointer py-1  text-black hover:text-blue-600 "
                >
                  <MdOutlineKeyboardBackspace />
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
                    <GlassPanelHeight />
                  </div>
                  <div className="">
                    <SpigotsAndScrew
                      blackMattOption={blackMattOption}
                      setBlackMattOption={setBlackMattOption}
                      screwType={screwType}
                      setScrewType={setScrewType}
                    />
                  </div>
                  <div className="flex flex-col bottom-0 py-1 px-2 border-t border-[#DBDBDB] mt-4">
                    <button
                      onClick={nextButton}
                      className="bg-blue-600 text-white hover:bg-blue-800 font-bold py-2 px-4 rounded-xl my-2 "
                    >
                      Generate Quote
                    </button>
                  </div>
                </>
              ) : (
                <div className="pt-2">
                  <Quote
                    lengthOfSidesArray={threeScene.measure.sidesLengthforQuote}
                    blackMattOption={blackMattOption}
                    screwType={screwType}
                    isglassHeight42={isglassHeight42}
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
                        className="shadow appearance-none border rounded w-full h-10 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="noOfSlides"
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
                      className="bg-blue-600 text-white hover:bg-blue-800 font-bold py-2 px-4 rounded-xl my-2 "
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
    </div>
  );
};

export default CanvasConfigurator;
