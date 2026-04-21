"use client";

import React, { useState } from "react";

interface PointDistancePopupProps {
  setShowPopup: (show: boolean) => void;
  setPointDistance: (distance: number) => void;
}

function PointDistancePopup({
  setShowPopup,
  setPointDistance,
}: PointDistancePopupProps) {
  const [newDistance, setNewDistance] = useState<string>("");

  const validateDistance = (distance: string): boolean => {
    return parseFloat(distance) > 0.1;
  };

  return (
    <div className="absolute z-50 w-full h-full flex items-center justify-center bg-opacity-50 bg-black">
      <div className="bg-white p-5 rounded-md">
        <h2 className="text-xl mb-2">
          The Distance between the two points is
        </h2>
        <input
          type="number"
          step="0.01"
          className="border-2 border-gray-200 p-2 w-full"
          value={newDistance}
          onChange={(e) => setNewDistance(e.target.value)}
        />
        <div className="flex justify-end mt-3">
          <button
            className="mr-2 px-4 py-2 bg-blue-500 text-white rounded-md"
            disabled={!validateDistance(newDistance)}
            onClick={() => {
              setPointDistance(parseFloat(newDistance));
              setNewDistance("");
              setShowPopup(false);
            }}
          >
            Set
          </button>
          {/* <button
            className="px-4 py-2 bg-red-500 text-white rounded-md"
            onClick={() => setShowPopup(false)}
          >
            Cancel
          </button> */}
        </div>
      </div>
    </div>
  );
}

export default PointDistancePopup;
