import React, { useContext } from 'react'
import { GlobalContext } from '../../context/GlobalState'

const SidesLength = ({ incompleFormSidesPrompt }) => {
    const { sidesLength, AddSidesLength } = useContext(GlobalContext);

    const handleChnageSIdeLengthValue = (value, index) => {
        sidesLength[index] = Number(value);
        AddSidesLength(sidesLength)
        console.log(sidesLength);
    }

    return (
        <div className="py-5 flex flex-col border-t-2 border-[#a9a9a9]">
            <label className="text-lg">Sides Length</label>

            {incompleFormSidesPrompt && (<div className="text-red-500 text-sm italic">
                {incompleFormSidesPrompt}
            </div>)}
            <div className="pt-5 flex flex-wrap  gap-5">
                {sidesLength.map((object, index) => {
                    return (
                        <span className="flex items-center gap-2" key={index}>
                            <p className="text-xs">{index + 1}. </p>
                            <input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder=""
                                value={object} onChange={(e) => handleChnageSIdeLengthValue(e.target.value, index)} />
                        </span>
                    )
                })}
            </div>
        </div>
    )
}

export default SidesLength