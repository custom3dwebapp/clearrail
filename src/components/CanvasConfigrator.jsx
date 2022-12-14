import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ThreeApp } from './Canvas';

let SelectedCss = "bg-slate-600 py-2 px-2 text-sm rounded hover:rounded-lg cursor-pointer";
let NotSelectedCss = "bg-slate-300 py-2 px-2 text-sm rounded hover:rounded-lg cursor-pointer";

const CanvasConfigrator = () => {
    const [numberOfSides, setNumberOFSides] = useState(1);
    const [angleType, setAngleType] = useState("type1");
    const [dgp, setDGP] = useState("1");
    const [sidesLength, setSidesLength] = useState([1]);
    const divRef = useRef(null);
    let addThreeApp = true;

    useEffect(() => {
        if (!divRef) return;
        if (addThreeApp) {
            const threeApp = new ThreeApp(divRef.current);
            addThreeApp = false;
        }
    }, [divRef])

    const handleNumberOfSlides = (number) => {
        if (number) {
            let total = parseInt(number);
            setNumberOFSides(total);
            let arr = [...sidesLength]
            for (let i = 0; i < total; i++) {
                arr.push(i + 1);
            }
            setSidesLength(arr);
        } else {
            setNumberOFSides(null);
            setSidesLength([]);
        }

    }

    return (
        <div className="px-1 py-1 h-screen">
            <div className="relative h-full flex justify-between">

                <Link to="/" className="absolute">
                    <div className="border h-10 w-10 rounded-full cursor-pointer text-2xl px-16  py-2 bg-cyan-500 text-white hover:bg-cyan-600">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                        </svg>
                    </div>
                </Link>


                {/* Canvas part */}
                <div className="w-4/5" ref={divRef}>
                    {/* <p className="pt-10">canvas</p> */}
                </div>

                {/* Configuration part */}
                <div className="relative w-1/5 border-l-2 border-black px-2">
                    <div className="overflow-y-auto h-[80%]">
                        <div className="py-5 flex gap-6">
                            <label className="text-lg">Unit</label>
                            <p className="w-10 bg-[#d9d9d9] text-center">in.</p>
                        </div>
                        <div className="py-5 flex gap-4 border-t-2 border-black">
                            <label className="text-lg">No of Slides</label>
                            <input class="shadow appearance-none border rounded w-full py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" value={numberOfSides} onChange={(e) => handleNumberOfSlides(e.target.value)} />
                        </div>
                        <div className="py-5 flex flex-col border-t-2 border-black">
                            <label className="text-lg">Sides Length</label>
                            <div className="pt-5 flex flex-wrap gap-5">
                                {sidesLength.map((object, index) => {
                                    return (
                                        <span key={index}>{object}. <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" /></span>
                                    )
                                })}
                            </div>
                        </div>
                        <div className="py-5 flex flex-col gap-4 border-t-2 border-black">
                            <select name="angleType" id="angleType" class="shadow appearance-none border rounded w-50 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" value={angleType} onChange={(e) => setAngleType(e.target.value)}>
                                <option value="type1">Angle In North</option>
                                <option value="type2">Angle Between Slides</option>
                            </select>
                        </div>
                        <div className="py-5 flex flex-col gap-4 border-t-2 border-black">
                            {angleType === "type1" ? <div className="flex flex-col gap-5">
                                <div className="flex gap-10">
                                    <p className="text-lg"></p>
                                    <p className="text-lg">Angle</p>
                                </div>
                                <span className="px-3 flex gap-6">1. <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" /></span>

                                <span className="px-3 flex gap-6">2. <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" /></span>

                                <span className="px-3 flex gap-6">3. <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" /></span>

                                <span className="px-3 flex gap-6">4. <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" /></span>
                            </div> : <div className="flex flex-col gap-5">
                                <div className="flex justify-end gap-10">
                                    <p className="text-lg">type 1</p>
                                    <p className="text-lg">type 2</p>
                                    <p className="text-lg">Angle</p>
                                </div>
                                <div className="flex justify-between pl-4">
                                    <p className="text-lg">1 - 2</p>
                                    <input type="radio" id="type1" name="angles_bt_sides1" checked value="type1" />
                                    <input type="radio" id="type2" name="angles_bt_sides1" value="type2" />
                                    <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" />
                                </div>
                                <div className="flex justify-between pl-4">
                                    <p className="text-lg">2 - 3</p>
                                    <input type="radio" id="type1" name="angles_bt_sides2" checked value="type1" />
                                    <input type="radio" id="type2" name="angles_bt_sides2" value="type2" />
                                    <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" />
                                </div>
                                <div className="flex justify-between pl-4">
                                    <p className="text-lg">3 - 4</p>
                                    <input type="radio" id="type1" name="angles_bt_sides3" checked value="type1" />
                                    <input type="radio" id="type2" name="angles_bt_sides3" value="type2" />
                                    <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" />
                                </div>
                            </div>}
                        </div>
                        <div className="py-5 flex flex-col gap-4 border-t-2 border-black">
                            <label className="text-lg">Distance of glass panel from edge:</label>
                            <div className="flex flex-wrap gap-5">
                                <p onClick={() => setDGP("1")} className={dgp === "1" ? SelectedCss : NotSelectedCss}>1in outside</p>
                                <p onClick={() => setDGP("2")} className={dgp === "2" ? SelectedCss : NotSelectedCss}>2.25 inside</p>
                                <p onClick={() => setDGP("3")} className={dgp === "3" ? SelectedCss : NotSelectedCss}>on edge</p>
                            </div>
                        </div>
                        <div className="py-5 flex flex-col gap-4 border-t-2 border-black">
                            <label className="text-lg">Please choose finish for your spigots and screw types:</label>
                            <div className="flex flex-wrap gap-5">
                                <div>
                                    <input type="checkbox" id="sp1" name="sp1" value="matt_black_spigots" />
                                    <label for="sp1"> Matt Black Spigots</label>
                                </div>
                                <div>
                                    <input type="checkbox" id="sp2" name="sp2" value="caliburn_concrete_screws" />
                                    <label for="sp2"> Caliburn Concrete Screws</label>
                                </div>
                                <div>
                                    <input type="checkbox" id="sp3" name="sp3" value="satin_spigots" />
                                    <label for="sp3"> Satin Spigots</label>
                                </div>
                                <div>
                                    <input type="checkbox" id="sp4" name="sp4" value="GRK_wood_structural_screws" />
                                    <label for="sp4"> GRK Wood Structural Screws</label>
                                </div>
                            </div>
                        </div>


                    </div>
                    <div className="fixed bottom-0 py-1 px-2 border-t-2 border-black">
                        <p className="font-bold text-3xl text-end py-5">$0,000</p>
                        <button className="w-72 bg-cyan-500 text-white hover:bg-cyan-600 font-bold py-2 px-4 rounded-full">
                            Next
                        </button>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default CanvasConfigrator