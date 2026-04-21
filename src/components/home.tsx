"use client";

import { useState, useEffect } from "react";
import Quote from "./elements/Quote";
import SideDescription from "./elements/SideDescription";
import FinishOptions from "./elements/FinishOptions";
import type { Pricing } from "@/lib/pricing";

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

interface SelectSidesProps {
  setNoOfSidesCheck: (value: number) => void;
  noOfSideCheck: number;
  email: string;
  setEmail: (value: string) => void;
  emailValidMessage: string;
}

function SelectSides({
  setNoOfSidesCheck,
  noOfSideCheck,
  email,
  setEmail,
  emailValidMessage,
}: SelectSidesProps) {
  return (
    <div>
      <div className="justify-between">
        <div className="my-2 flex justify-center">
          <div className="w-5/6">
            <SideDescription />
          </div>
        </div>
        <section className="font-bold text-base mt-4">
          Number of Sides:
        </section>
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
        />
        <div className="tex-xs text-red-500 px-2 italic">
          {emailValidMessage}
        </div>
      </div>
    </div>
  );
}

interface SidesFormProps {
  side: number;
  lengthOfSidesArray: (number | undefined)[];
  setlengthOfSidesArray: (value: (number | undefined)[]) => void;
}

function SidesForm({
  side,
  lengthOfSidesArray,
  setlengthOfSidesArray,
}: SidesFormProps) {
  function settingArray(
    oldArray: (number | undefined)[],
    index: number,
    newIndexValue: string
  ) {
    const newArray = [...oldArray];
    newArray[index] = Number(newIndexValue);
    setlengthOfSidesArray(newArray);
  }

  return (
    <div>
      <div className="mt-8 text-xl">
        Please enter the full length of each sides in inches.
      </div>
      {Array.from({ length: side }).map((_, i) => (
        <div key={i} className="mt-8">
          <label className="font-bold text-xl">
            Side {i + 1} length in inches (between 10-1200):
            <input
              type="number"
              max="1200"
              min="10"
              className="w-full mt-2 text-base font-medium py-2 px-2 rounded-none p-2 hover:outline-cyan-500"
              value={lengthOfSidesArray[i] || ""}
              onChange={(e) =>
                settingArray(lengthOfSidesArray, i, e.target.value)
              }
            />
          </label>
        </div>
      ))}
    </div>
  );
}

export default function Home({ pricing }: { pricing: Pricing }) {
  const [noOfSideCheck, setNoOfSidesCheck] = useState(1);
  const [formState, setformState] = useState(1);
  const [lengthOfSidesArray, setlengthOfSidesArray] = useState<
    (number | undefined)[]
  >([]);
  const [email, setEmail] = useState("");
  const [emailValidMessage, setEmailValidMessage] = useState("");
  const [blackMattOption, setBlackMattOption] = useState(false);
  const [screwType, setScrewType] = useState(false);
  const [incompleFormPrompt, setIncompleteFormPromt] = useState("");

  useEffect(() => {
    const arraySize: (number | undefined)[] = [];
    for (let j = 0; j < noOfSideCheck; j++) {
      arraySize[j] = undefined;
    }
    setlengthOfSidesArray(arraySize);
  }, [noOfSideCheck]);

  async function nextButton() {
    if (formState === 1) {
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
    if (formState === 2) {
      if (lengthOfSidesArray.includes(undefined)) {
        setIncompleteFormPromt(
          "Please fill in correct length for all sides !"
        );
        return;
      } else if (!lengthOfSidesArray.every((e) => (e ?? 0) >= 14)) {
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
          &quot;CLEARRAIL&quot; GLASS RAILING CALCULATOR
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
          <FinishOptions
            blackMattOption={blackMattOption}
            setBlackMattOption={setBlackMattOption}
            screwType={screwType}
            setScrewType={setScrewType}
          />
        )}
        {formState === 4 && (
          <Quote
            pricing={pricing}
            lengthOfSidesArray={lengthOfSidesArray.filter(
              (v): v is number => v !== undefined
            )}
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
