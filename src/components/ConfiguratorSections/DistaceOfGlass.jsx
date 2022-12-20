import React, { useState } from 'react'

let SelectedCss = "bg-slate-600 py-2 px-2 text-sm rounded hover:rounded-lg cursor-pointer";
let NotSelectedCss = "bg-slate-300 py-2 px-2 text-sm rounded hover:rounded-lg cursor-pointer";

const DistaceOfGlass = () => {
    const [dgp, setDGP] = useState("1");

    return (
        <div className="py-5 flex flex-col gap-4 border-t-2 border-[#a9a9a9]">
            <label className="text-lg">Distance of glass panel from edge:</label>
            <div className="flex flex-wrap gap-5">
                <p onClick={() => setDGP("1")} className={dgp === "1" ? SelectedCss : NotSelectedCss}>1in outside</p>
                <p onClick={() => setDGP("2")} className={dgp === "2" ? SelectedCss : NotSelectedCss}>2.25 inside</p>
                <p onClick={() => setDGP("3")} className={dgp === "3" ? SelectedCss : NotSelectedCss}>on edge</p>
            </div>
        </div>
    )
}

export default DistaceOfGlass