import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ThreeApp } from './Canvas';
import Angles from './ConfiguratorSections/Angles';
import NumberOfSlides from './ConfiguratorSections/NumberOfSlides';
import SidesLength from './ConfiguratorSections/SidesLength';
import DistaceOfGlass from './ConfiguratorSections/DistaceOfGlass';
import SpigotsAndScrew from './ConfiguratorSections/SpigotsAndScrew';

const CanvasConfigrator = () => {
    const [show, setShow] = useState(true);
    const [email, setEmail] = useState(null);
    /* const divRef = useRef(null);
    let addThreeApp = true;

    useEffect(() => {
        if (!divRef) return;
        if (addThreeApp) {
            const threeApp = new ThreeApp(divRef.current);
            addThreeApp = false;
        }
    }, [divRef]) */


    return (
        <div className="px-1 py-1 h-screen">
            <div className="relative h-full flex justify-between">

                <Link to="/" className="absolute">
                    <div className="border h-8 w-1/5 rounded-full cursor-pointer  px-12  py-1 bg-cyan-500 text-white hover:bg-cyan-600">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                        </svg>
                    </div>
                </Link>


                {/* Canvas part */}
                <div className="w-4/5" /* ref={divRef} */>
                    <p className="pt-10">canvas</p>
                </div>

                {/* Configuration part */}
                <div className="relative w-80 border-l-2 border-black px-2">
                    <div className="overflow-y-auto h-[80%]">
                        {show ? <div className="py-5 flex gap-6">
                            <label className="text-lg">Unit</label>
                            <p className="w-10 bg-[#d9d9d9] text-center">in.</p>
                        </div> : <div onClick={() => setShow(!show)} className="border h-8 w-1/5 rounded-lg cursor-pointer px-4 py-1 bg-cyan-500 text-white hover:bg-cyan-600">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                            </svg>
                        </div>}
                        {show ? <>
                            <NumberOfSlides />
                            <SidesLength />
                            <Angles />
                            <DistaceOfGlass />
                            <SpigotsAndScrew />
                        </> : <div className="pt-5">
                            <label className="text-lg">Type your email</label>
                            <input class="shadow appearance-none border rounded w-full h-10 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="text" placeholder="Email..." value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>}

                    </div>
                    <div className="fixed bottom-0 py-1 px-2 border-t-2 border-black">
                        <p className="font-bold text-3xl text-end py-5">$0,000</p>
                        {show ? <button onClick={() => setShow(!show)} className="w-72 bg-cyan-500 text-white hover:bg-cyan-600 font-bold py-2 px-4 rounded-full">
                            Next
                        </button> : <button onClick={() => setShow(!show)} className="w-72 bg-cyan-500 text-white hover:bg-cyan-600 font-bold py-2 px-4 rounded-full">
                            Submit
                        </button>}
                    </div>
                </div>

            </div>
        </div>
    )
}

export default CanvasConfigrator