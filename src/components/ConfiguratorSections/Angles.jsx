import React from 'react'
import { appViewContainer } from '../Context/sceneContext';

const Angles = () => {
    const { sidesLength, angleType, setAngleType } = appViewContainer();

    return (
        <>
            <div className="py-5 flex flex-col border-t-2 border-[#a9a9a9]">
                <label className="text-lg">Angle from North</label>
                    <div className="flex flex-wrap gap-5 pt-5">
                        {sidesLength.map((object, index) => (
                            <span className="flex items-center gap-2">
                                <p className="text-xs">
                                    {index + 1}.
                                </p>
                                <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="angleNorth" type="number" placeholder="" />
                            </span>
                        ))}
                </div>
            </div>
            
        </>
    )
}

export default Angles