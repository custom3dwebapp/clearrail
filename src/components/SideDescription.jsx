import React from "react";
import DescriptionImage from "./SideDescriptions.png";

function SideDescription() {
  return (
    <div>
      <img src={DescriptionImage} alt="Choose a side"></img>
      {/* <div className=" p-4 bg-white">
        <div className="w-full border-2"></div>
        <div className=" text-xl p-4 ">What does it mean ?</div>
        <div className="bg-white p-4">
          For example, if you have a pool, you most likely have 4 sides. If you
          want an L shape, that will be 2 sides.
        </div>
      </div> */}
    </div>
  );
}

export default SideDescription;
