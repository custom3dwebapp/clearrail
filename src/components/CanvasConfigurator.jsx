import React, { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ThreeScene from "./Canvas/ThreeScene.jsx";
//COMPONENTS
import Angles from "./ConfiguratorSections/Angles";
import NumberOfSlides from "./ConfiguratorSections/NumberOfSlides";
import SidesLength from "./ConfiguratorSections/SidesLength";
import DistaceOfGlass from "./ConfiguratorSections/DistaceOfGlass";
import SpigotsAndScrew from "./ConfiguratorSections/SpigotsAndScrew";
import Quote from "./Quote";
//CONTEXT API
import { GlobalContext } from "../context/GlobalState";

const CanvasConfigurator = () => {
  const [show, setShow] = useState(true);
  const [email, setEmail] = useState(null);
  const [emailValidMessage, setEmailValidMessage] = useState("");
  const [incompleFormPrompt, setIncompleteFormPromt] = useState("");
  const [incompleFormSidesPrompt, setIncompleteFormSidesPromt] = useState("");
  const { sidesLength, numberOfSlides } = useContext(GlobalContext);
  const [blackMattOption, setBlackMattOption] = useState(false);
  const [screwType, setScrewType] = useState(false);
  const [activateDraw, setActivateDraw] = useState(false);

  const nextButton = () => {
    if (show) {
      if (numberOfSlides <= 0 || !numberOfSlides) {
        setIncompleteFormSidesPromt(
          "Please make sure number of all sides greater than 0"
        );
        return;
      } else if (sidesLength.includes(undefined)) {
        setIncompleteFormSidesPromt(
          "Please fill in correct length for all sides !"
        );
        return;
      } else if (!sidesLength.every((e) => e >= 14)) {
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
        <div className="flex flex-row absolute w-[100vw] h-screen ">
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
          {/* <div className="w-4/5" >
            <ThreeScene />
          </div> */}

          {/* Canvas part */}
          <div className="w-4/5 bg-slate-200 grow border-2"> 
            <ThreeScene />
          </div>

          {/* Configuration part */}
          <div className="bg-slate-100 w-1/5 grow border-2 min-w-[300px]">
            
            <div className="w-auto border-l-2 border-[#373f44] px-2">
              <div className="overflow-y-auto h-[80%]">
                {show ? (
                  <div className="py-5 flex flex-row gap-20">
                    <div className="flex gap-6">
                      <label className="text-lg">Unit</label>
                      <p className="w-10 bg-[#d9d9d9] text-center">in.</p>
                    </div>
                    <div>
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
                          d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                        />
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
    </div>
  );
};

export default CanvasConfigurator;
