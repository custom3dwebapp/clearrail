"use client";

interface FinishOptionsProps {
  blackMattOption: boolean;
  setBlackMattOption: (value: boolean) => void;
  screwType: boolean;
  setScrewType: (value: boolean) => void;
}

export default function FinishOptions({
  blackMattOption,
  setBlackMattOption,
  screwType,
  setScrewType,
}: FinishOptionsProps) {
  return (
    <div>
      <h1 className="text-xl font-bold py-4 text-center">
        Please choose finish for your spigots and screw types
      </h1>
      <div className="flex-row md:flex justify-around ">
        <div className="p-4">
          <div className="flex space-x-4 items-center py-4">
            <input
              type="checkbox"
              className="w-4 h-4"
              value="Black Matt"
              checked={blackMattOption}
              onChange={() => setBlackMattOption(true)}
            />
            <label className="text-base"> Matt Black Spigots</label>
          </div>
          <div className="flex space-x-4 items-center">
            <input
              type="checkbox"
              className="w-4 h-4"
              value="Black Matt"
              checked={!blackMattOption}
              onChange={() => setBlackMattOption(false)}
            />
            <label className="text-base"> Satin Spigots</label>
          </div>
        </div>

        <div className="p-4">
          <div className="flex space-x-4 items-center py-4">
            <input
              type="checkbox"
              className="w-4 h-4"
              value="Black Matt"
              checked={screwType}
              onChange={() => setScrewType(true)}
            />
            <label className="text-base"> Caliburn Concrete Screws</label>
          </div>
          <div className="flex space-x-4 items-center">
            <input
              type="checkbox"
              className="w-4 h-4"
              value="Black Matt"
              checked={!screwType}
              onChange={() => setScrewType(false)}
            />
            <label className="text-base"> GRK Wood Structural Screws</label>
          </div>
        </div>
      </div>
    </div>
  );
}
