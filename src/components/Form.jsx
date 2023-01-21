import React, { useState, useEffect } from "react";
import Quote from "./Quote";
import SideDescription from "./SideDescription";
import FinishOptions from "./FinishOptions/FinishOptions";
import { Link } from "react-router-dom";
const noOfSides = [
  { label: "One Side", value: 1 },
  { label: "Two Sides", value: 2 },
  { label: "Three Sides", value: 3 },
  { label: "Four Sides", value: 4 },
  { label: "Five Sides", value: 5 },
  { label: "Six Sides", value: 6 },
  { label: "Seven Sides", value: 7 },
  { label: "Eight Sides", value: 8 },
  { label: "Nine Sides", value: 9 },
  { label: "Ten Sides", value: 10 },
  { label: "Eleven Sides", value: 11 },
  { label: "Twelve Sides", value: 12 },
  { label: "Thirteen Sides", value: 13 },
  { label: "Fourteen Sides", value: 14 },
  { label: "Fifteen Sides", value: 15 },
  { label: "Sixteen Sides", value: 16 },
];

// First portion of the form select the number of sides

function SelectSides({
  setNoOfSidesCheck,
  noOfSideCheck,
  email,
  setEmail,
  emailValidMessage,
}) {
  const [sidePrompt, setSidePrompt] = useState(false);

  return (
    <div>
      {/* <div> */}
      <div className="justify-between">
        <div className="my-2 flex justify-center">
          <div className="w-5/6">
            <SideDescription />
          </div>
        </div>
        <section className="font-bold text-base mt-4">Number of Sides:</section>
        <div className="lg:grid grid-cols-4 mt-4">
          {noOfSides.map(({ label, value }) => (
            <div key={label} className="py-1">
              <label className="pt-2 px-4 text-base ml-4">
                <input
                  className="mr-4"
                  type="radio"
                  value={value}
                  name={label}
                  checked={noOfSideCheck === value}
                  onChange={() => setNoOfSidesCheck(value)}
                />
                {label}
              </label>
            </div>
          ))}
        </div>
      </div>
      <div className=" py-2 px-2 justify-center rounded-none p-2 mt-8">
        <input
          className="w-full text-xl py-2 px-2 rounded-none p-2 hover:outline-cyan-500"
          type="email"
          placeholder="Please enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        ></input>
        <div className="tex-xs text-red-500 px-2 italic">
          {emailValidMessage}
        </div>
      </div>
    </div>
  );
}

//second portion add sizes to the side

function SidesForm({ side, lengthOfSidesArray, setlengthOfSidesArray }) {
  function settingArray(oldArray, index, newIndexValue) {
    const newArray = [...oldArray];
    newArray[index] = Number(newIndexValue);
    setlengthOfSidesArray(newArray);
  }

  return (
    <div>
      <div className="mt-8 text-xl">
        Please enter the full length of each sides in inches.
      </div>
      {Array.apply(1, Array(side)).map((x, i) => {
        // setlengthOfSidesArray((ar) => [...ar, { i: 14 }]);
        return (
          <div key={i} className="mt-8">
            <label className="font-bold text-xl">
              Side {i + 1} length in inches (between 14-1200):
              <input
                type="number"
                max="1200"
                min="14"
                className="w-full mt-2 text-base font-medium py-2 px-2 rounded-none p-2 hover:outline-cyan-500"
                value={lengthOfSidesArray[i] || ""}
                onChange={(e) =>
                  settingArray(lengthOfSidesArray, i, e.target.value)
                }
              />
            </label>
          </div>
        );
      })}

      {/* <Quote lengthOfSidesArray={lengthOfSidesArray} /> */}
    </div>
  );
}

//form execution

function Form() {
  const [noOfSideCheck, setNoOfSidesCheck] = useState(1);
  const [formState, setformState] = useState(1);
  const [lengthOfSidesArray, setlengthOfSidesArray] = useState([]);
  const [email, setEmail] = useState("");
  const [emailValidMessage, setEmailValidMessage] = useState("");
  const [blackMattOption, setBlackMattOption] = useState(false);
  const [screwType, setScrewType] = useState(false);
  const [incompleFormPrompt, setIncompleteFormPromt] = useState("");

  useEffect(() => {
    const arraySize = [];
    for (let j = 0; j < noOfSideCheck; j++) {
      arraySize[j] = undefined;
    }
    setlengthOfSidesArray(arraySize);
    return setlengthOfSidesArray;
  }, [noOfSideCheck]);

  async function nextButton() {
    if (formState === 1) {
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
    if (formState === 2) {
      if (lengthOfSidesArray.includes(undefined)) {
        setIncompleteFormPromt("Please fill in correct length for all sides !");
        return;
      } else if (!lengthOfSidesArray.every((e) => e >= 14)) {
        setIncompleteFormPromt(
          "Please make sure all sides are greater or equal to 14 inches in value"
        );
        return;
      } else {
        setIncompleteFormPromt("");
      }
    }
    setformState((state) => (state === 4 ? 4 : state + 1));
  }

  return (
    <div className="md:px-32 md:pt-16 px-4">
      <div className="shadow-lg p-8 bg-gray-50">
        <h1 className="text-4xl pt-8 font-bold">
          "CLEARRAIL" GLASS RAILING CALCULATOR
        </h1>
        <h2 className="text-base pt-8">
          PLEASE NOTE: THIS CALCULATOR IS TO BE USED FOR ESTIMATING/BUDGETING
          REASONS ONLY. GLASS PANEL SIZES CAN CHANGE BASED ON INSIDE/OUTSIDE
          CORNERS (IF ANY) AND OTHER FACTORS. FOR A MORE FORMAL QUOTE, PLEASE
          CONTACT CLEARRAIL DIRECTLY VIA EMAIL OR TELEPHONE.
        </h2>
        {formState === 1 && (
          <div className="flex">
            <SelectSides
              setNoOfSidesCheck={setNoOfSidesCheck}
              noOfSideCheck={noOfSideCheck}
              email={email}
              setEmail={setEmail}
              emailValidMessage={emailValidMessage}
            />

            <Link to="/CanvasConfigurator">
              <div className="border h-10 cursor-pointer text-2xl px-16  py-2 bg-cyan-500 text-white hover:bg-cyan-600">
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
                    d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
            </Link>
          </div>
        )}
        {formState === 2 && (
          <SidesForm
            side={noOfSideCheck}
            lengthOfSidesArray={lengthOfSidesArray}
            setlengthOfSidesArray={setlengthOfSidesArray}
          />
        )}
        {formState === 3 && (
          <FinishOptions
            blackMattOption={blackMattOption}
            setBlackMattOption={setBlackMattOption}
            screwType={screwType}
            setScrewType={setScrewType}
          />
        )}
        {formState === 4 && (
          <Quote
            lengthOfSidesArray={lengthOfSidesArray}
            blackMattOption={blackMattOption}
            screwType={screwType}
            email={email}
          />
        )}
        {formState === 2 && (
          <div className="text-red-500 text-sm italic">
            {incompleFormPrompt}
          </div>
        )}
        <div className="flex justify-center space-x-4 cursor-pointer mt-8 ">
          {formState !== 1 && (
            <div
              className="border text-2xl px-16 py-2 flex bg-cyan-500 text-white hover:bg-cyan-600"
              onClick={() =>
                setformState((state) => (state === 1 ? 1 : state - 1))
              }
            >
              Back
            </div>
          )}
          {formState !== 4 && (
            <div
              className="border  text-2xl px-16  py-2 bg-cyan-500 text-white hover:bg-cyan-600"
              onClick={nextButton}
            >
              Next
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Form;
