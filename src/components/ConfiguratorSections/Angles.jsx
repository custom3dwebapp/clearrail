import React, { useState } from 'react'

const Angles = () => {

    const [angleType, setAngleType] = useState("type1");

    return (
        <>
            <div className="py-5 flex flex-col gap-4 border-t-2 border-[#a9a9a9]">
                <select name="angleType" id="angleType" class="shadow appearance-none border rounded w-50 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" value={angleType} onChange={(e) => setAngleType(e.target.value)}>
                    <option value="type1">Angle In North</option>
                    <option value="type2">Angle Between Slides</option>
                </select>
            </div>
            <div className="py-5 flex flex-col gap-4 border-t-2 border-[#a9a9a9]">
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
            </div></>
    )
}

export default Angles