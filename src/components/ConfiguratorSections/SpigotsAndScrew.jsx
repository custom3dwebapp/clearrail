import React from "react";

const SpigotsAndScrew = ({
  blackMattOption,
  setBlackMattOption,
  screwType,
  setScrewType,
}) => {
  return (
    <div className="py-4 flex flex-col gap-4 border-t-2 border-[#a9a9a9]">
      <label className="text-lg my-2">
        Please choose finish for your spigots and screw types:
      </label>
      <div className="flex flex-wrap gap-5">
        <div>
          <input
            type="checkbox"
            id="sp1"
            name="sp1"
            value="matt_black_spigots"
            checked={blackMattOption}
            onChange={() => {
              setBlackMattOption(true);
            }}
          />
          <label htmlFor="sp1"> Matt Black Spigots</label>
        </div>
        <div>
          <input
            type="checkbox"
            id="sp3"
            name="sp3"
            value="satin_spigots"
            checked={!blackMattOption}
            onChange={() => {
              setBlackMattOption(false);
            }}
          />
          <label htmlFor="sp3"> Satin Spigots</label>
        </div>
        <div>
          <input
            type="checkbox"
            id="sp2"
            name="sp2"
            value="caliburn_concrete_screws"
            checked={screwType}
            onChange={() => {
              setScrewType(true);
            }}
          />
          <label htmlFor="sp2"> Caliburn Concrete Screws</label>
        </div>
        <div>
          <input
            type="checkbox"
            id="sp4"
            name="sp4"
            value="GRK_wood_structural_screws"
            checked={!screwType}
            onChange={() => {
              setScrewType(false);
            }}
          />
          <label htmlFor="sp4"> GRK Wood Structural Screws</label>
        </div>
      </div>
    </div>
  );
};

export default SpigotsAndScrew;
