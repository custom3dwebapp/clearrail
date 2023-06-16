import React, {useState} from "react";
import { GiScrew, GiAbstract063 } from "react-icons/gi";

const SpigotsAndScrew = ({
  blackMattOption,
  setBlackMattOption,
  screwType,
  setScrewType,
}) => {

  const [selectedSpigot, setSelectedSpigot] = useState('');
  const [selectedScrew, setSelectedScrew] = useState('');

  const dropSelectSpigot = (value) => {
    setSelectedSpigot(value);
    setBlackMattOption(value)
    console.log(value)
  };

  const dropSelectScrew = (value) => {
    setSelectedScrew(value);
    setScrewType(value)
    console.log(value)
  };

  return (
    <div className="py-4 flex flex-col gap-4 border-t border-[#DBDBDB]">
      <div>
        <label className="text-md my-2 flex flex-row font-bold items-center">
          <GiAbstract063 className="mr-2" />
          Spigot Type
        </label>
        <div className="flex flex-wrap gap-2">
          <select
          className={`block w-full px-4 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            blackMattOption ? 'text-blue-500' : 'text-gray-700'
          }`}
            onChange={(e) => dropSelectSpigot(e.target.value)}
          >
            <option value="">
              Select an option
            </option>
            <option value="true" >Matt Black Spigots</option>
            <option value="false">Satin Spigots</option>
          </select>
          {/* <div>
            <input
              class="radio-button"
              type="radio"
              id="sp1"
              name="sp1"
              value="matt_black_spigots"
              checked={blackMattOption}
              onChange={() => {
                setBlackMattOption(true);
              }}
            />
            <label for="sp1"> Matt Black Spigots</label>
          </div>
          <div>
            <input
              type="radio"
              id="sp3"
              name="sp3"
              value="satin_spigots"
              checked={!blackMattOption}
              onChange={() => {
                setBlackMattOption(false);
              }}
            />

            <label for="sp3"> Satin Spigots</label>
          </div> */}
        </div>
      </div>
      <div className="mt-2">
        <label className="text-md my-2 flex flex-row font-bold items-center">
          <GiScrew className="mr-2" />
          Screw Type
        </label>
        <div className="flex flex-wrap gap-2">
        <select
          className={`block w-full px-4 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            screwType ? 'text-blue-500' : 'text-gray-700'
          }`}
            onChange={(e) => dropSelectScrew(e.target.value)}
          >
            <option value="">
              Select an option
            </option>
            <option value="true" >Calibutn Concrete Screws</option>
            <option value="false">GRK Wood Structural Screws</option>
          </select>
          {/* <div>
            <input
              type="radio"
              id="sp2"
              name="sp2"
              value="caliburn_concrete_screws"
              checked={screwType}
              onChange={() => {
                setScrewType(true);
              }}
            />

            <label for="sp2"> Caliburn Concrete Screws</label>
          </div>
          <div>
            <input
              type="radio"
              id="sp4"
              name="sp4"
              value="GRK_wood_structural_screws"
              checked={!screwType}
              onChange={() => {
                setScrewType(false);
              }}
            />
            <label for="sp4"> GRK Wood Structural Screws</label>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default SpigotsAndScrew;
