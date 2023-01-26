import React, { useState } from "react";
import { Link } from "react-router-dom";
import ThreeScene from "./Canvas/ThreeFC.jsx";
//COMPONENTS
import Angles from "./ConfiguratorSections/Angles";
import NumberOfSlides from "./ConfiguratorSections/NumberOfSides";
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

  const { numberOfSides, sidesLength, northAngles, threeScene, isUnitFt, setIsUnitFt, canChangeUnit, setCanChangeUnit, distanceFromGP } = appViewContainer();
  

  const onClickUnitChange = (e) => {
    if(!canChangeUnit) return;
    if(threeScene === null) return;
    if(threeScene.measure === null) return;
    threeScene.measure.updateUnit(!isUnitFt);
    setIsUnitFt(!isUnitFt);
  }

  const onClickRestart = () => {
    if(threeScene === null) return;
    if(threeScene.measure === null) return;
    setCanChangeUnit(false);
    setIsUnitFt(true);
    threeScene.restartCanvas(isUnitFt);
  }

  const onClickGenerateDrawing = () => {
    if(threeScene === null) return;
    if(threeScene.measure === null) return;
    threeScene.generateFinalDrawing( distanceFromGP)
  }

  useEffect(  () => {
    if(threeScene === null) return;
    if(threeScene.measure === null) return;
    // threeScene.measure.updateInitialUnit(isUnitFt);
  }, [isUnitFt]);

  const nextButton = () => {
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
      } else if (!sidesLength.every((e) => isUnitFt ? e >= 14/12 : e >= 14)) {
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
        <div className="flex flex-row absolute w-[100vw] ">
          <Link to="/" className="absolute">
            <div className="border h-8 w-1/5 rounded-full cursor-pointer  px-12  py-1 bg-cyan-500 text-white hover:bg-cyan-600">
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
                  d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
                />
              </svg>
            </div>
          </Link>

          {/* Canvas part */}
          <div className="w-3/4 bg-slate-200 grow border-2">
            <ThreeScene />
          </div>

          {/* Configuration part */}
          <div className="bg-slate-100 w-1/4 grow border-2 min-w-[300px] border-[#373f44] border-l-2 px-2">
            <div className="overflow-y-auto h-[80%]">
              {show ? (
                <div className="py-5 flex flex-row gap-20">
                  <div className="flex gap-6">
                    <label className="text-lg">Units</label>
                    <p className="p-1 px-2 bg-slate-300 text-center rounded-md cursor-pointer"
                    onClick={onClickUnitChange}
                    >{isUnitFt ? 'ft' : 'in'}</p>
                  </div>
                  {/* restart button */}
                  <div onClick={onClickRestart} className ="p-1 hover:bg-slate-300 cursor-pointer rounded-md">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                    </svg>
                  </div>
                  <div onClick={onClickGenerateDrawing} className ="p-1 hover:bg-slate-300 cursor-pointer rounded-md">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                    </svg>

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
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-6 h-6"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
                    />
                  </svg>
                </div>
              )}
              {show ? (
                <>
                  <NumberOfSlides />
                  <SidesLength
                    incompleFormSidesPrompt={incompleFormSidesPrompt}
                  />
                  <Angles />
                  <DistaceOfGlass />
                  <SpigotsAndScrew
                    blackMattOption={blackMattOption}
                    setBlackMattOption={setBlackMattOption}
                    screwType={screwType}
                    setScrewType={setScrewType}
                  />
                </>
              ) : (
                <div className="pt-5">
                  <Quote
                    lengthOfSidesArray={sidesLength}
                    blackMattOption={blackMattOption}
                    screwType={screwType}
                    email=""
                  />
                  <div className="pt-5">
                    <label className="text-xl font-bold">Type your email</label>
                    {emailValidMessage && (
                      <div className="tex-xs text-red-500 px-2 italic">
                        {emailValidMessage}
                      </div>
                    )}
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
              )}
            </div>
            <div className="fixed w-[22%] flex flex-col bottom-0 py-1 px-2 border-t-2 border-[#a9a9a9]">
              <p className="font-bold text-3xl text-end py-5">$0,000</p>
              {show ? (
                <button
                  onClick={nextButton}
                  className="bg-cyan-500 text-white hover:bg-cyan-600 font-bold py-2 px-4 rounded-full"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={nextButton}
                  className="bg-cyan-500 text-white hover:bg-cyan-600 font-bold py-2 px-4 rounded-full"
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
