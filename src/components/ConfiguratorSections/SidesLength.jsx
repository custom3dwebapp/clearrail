import React, { useContext } from 'react'
import { appViewContainer } from '../Context/sceneContext'

const SidesLength = ({ incompleFormSidesPrompt }) => {
    const { sidesLength, setSidesLength } = appViewContainer();

    const handleChangeSideLengthValue = (value, index) => {
        sidesLength[index] = Number(value);
        setSidesLength(sidesLength)
    }

    return (
        <div className="py-5 flex flex-col border-t-2 border-[#a9a9a9]">
            <label className="text-lg">Sides Length</label>

            {incompleFormSidesPrompt && (<div className="text-red-500 text-sm italic">
                {incompleFormSidesPrompt}
            </div>)}
            
            <div className="flex flex-wrap gap-5 pt-5">
                {sidesLength.map((object, index) => {
                    return (
                        <span className="flex items-center gap-2" key={index}>
                            <p className="text-xs">{index + 1}. </p>
                            <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="sideLength" type="number" placeholder=""
                            value={object} 
                            onChange={(e) => handleChangeSideLengthValue(e.target.value, index)} />
                        </span>
                    )
                })}
            </div>
        </div>
    )
}

export default SidesLength