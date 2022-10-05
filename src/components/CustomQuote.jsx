import React, { useState, useEffect } from "react";
import QuoteBackend from "./QuoteBackend";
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
      <section className="font-bold text-base mt-4">
        Number of Sides:
        <div
          className="cursor-pointer inline-block"
          onClick={() => setSidePrompt((state) => !state)}
        >
          ⓘ
        </div>
      </section>
      <div
        className="fixed shadow p-4 bg-white"
        style={{ visibility: `${sidePrompt ? "visible" : "hidden"}` }}
      >
        <div className="w-full border-2">
          <div
            className="absolute -top-4  -right-4 w-8 h-8  rounded-full bg-gray-300 hover:bg-gray-400 cursor-pointer flex justify-center items-center"
            onClick={() => setSidePrompt((state) => !state)}
          >
            <div className="flex text-center text-white">x</div>
          </div>
        </div>
        <div className="bg-gray-200 text-xl p-4 ">What does it mean ?</div>
        <div className="bg-white p-4">
          For example, if you have a pool, you most likely have 4 sides. If you
          want an L shape, that will be 2 sides.
        </div>
      </div>

      <div className="flex-row mt-4">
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
      {/* <div className=" py-2 px-2 justify-center rounded-none p-2 mt-8">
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
      </div> */}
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

//function of choosing the spigot finish

function SpigotFinish({ blackMattOption, setBlackMattOption }) {
  return (
    <div>
      <div className="py-4 text-xl font-bold">
        Do yo want to add new Black Matt Spigots for your glass Panels ?
      </div>
      <div className="flex space-x-4 items-center">
        <input
          type="checkbox"
          className="w-4 h-4"
          value="Black Matt"
          checked={blackMattOption}
          onChange={() => {
            setBlackMattOption((state) => !state);
          }}
        />
        <label className="text-base"> Yes, I would love that !</label>
      </div>
    </div>
  );
}

//form execution

function CustomQuote() {
  const [noOfSideCheck, setNoOfSidesCheck] = useState(1);
  const [formState, setformState] = useState(1);
  const [lengthOfSidesArray, setlengthOfSidesArray] = useState([]);
  const [email, setEmail] = useState("");
  const [emailValidMessage, setEmailValidMessage] = useState("");
  const [blackMattOption, setBlackMattOption] = useState(false);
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
    // if (formState === 1) {
    //   let emailValidation = String(email)
    //     .toLowerCase()
    //     .match(
    //       /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    //     );

    //   if (emailValidation === null) {
    //     setEmailValidMessage("Please enter a correct email address");
    //     return;
    //   } else {
    //     setEmailValidMessage("");
    //   }
    // }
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
          <SelectSides
            setNoOfSidesCheck={setNoOfSidesCheck}
            noOfSideCheck={noOfSideCheck}
            email={email}
            setEmail={setEmail}
            emailValidMessage={emailValidMessage}
          />
        )}
        {formState === 2 && (
          <SidesForm
            side={noOfSideCheck}
            lengthOfSidesArray={lengthOfSidesArray}
            setlengthOfSidesArray={setlengthOfSidesArray}
          />
        )}
        {formState === 3 && (
          <SpigotFinish
            blackMattOption={blackMattOption}
            setBlackMattOption={setBlackMattOption}
          />
        )}
        {formState === 4 && (
          <QuoteBackend
            lengthOfSidesArray={lengthOfSidesArray}
            blackMattOption={blackMattOption}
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

export default CustomQuote;
