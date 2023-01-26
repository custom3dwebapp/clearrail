import React, { useState } from 'react';
import { appViewContainer } from "../Context/sceneContext";

let SelectedCss = "bg-slate-400 border-[#06b6d4] py-2 px-2 text-sm rounded hover:rounded-lg cursor-pointer";
let NotSelectedCss = "bg-slate-200 py-2 px-2 text-sm rounded hover:rounded-lg cursor-pointer";

const DistaceOfGlass = () => {
    const {distanceFromGP, setDistanceFromGP} = appViewContainer();

    return (
        <div className="py-5 flex flex-col gap-4 border-t-2 border-[#a9a9a9]">
            <label className="text-lg">Distance of glass panel from edge:</label>
            <div className="flex flex-wrap gap-5">
                <p onClick={() => setDistanceFromGP(1)} className={distanceFromGP === 1 ? SelectedCss : NotSelectedCss}>1in outside</p>
                <p onClick={() => setDistanceFromGP(-2.25)} className={distanceFromGP === -2.25 ? SelectedCss : NotSelectedCss}>2.25 inside</p>
                <p onClick={() => setDistanceFromGP(0)} className={distanceFromGP === 0 ? SelectedCss : NotSelectedCss}>on edge</p>
            </div>
        </div>
    )
}

export default DistaceOfGlass