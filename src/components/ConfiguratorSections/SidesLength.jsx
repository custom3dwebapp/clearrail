import React, { useContext } from 'react'
import { appViewContainer } from '../Context/sceneContext'

const SIDE_STEP = 1/8;

const SidesLength = ({ incompleFormSidesPrompt }) => {
    const { sidesLength, setSidesLength, threeScene, isUnitFt, northAngles,isFormEnabled,  } = appViewContainer();

    const handleChangeSideLengthValue = (value, index) => {
        if(!isFormEnabled) return;
        const newSidesLength = [...sidesLength];
        newSidesLength[index] = isUnitFt ? Number(value) : Number(value) / 12;
        setSidesLength(newSidesLength);

        if(threeScene !== null) {
            threeScene.measure.updateEdgeLabels(newSidesLength, northAngles);
        }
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
                            <input class="shadow appearance-none border rounded w-16 py-1 px-1 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm" id="sideLength" 
                            type="number" 
                            placeholder=""
                            value={isUnitFt ? object : object * 12} 
                            min = {0}
                            max = {isUnitFt ? 120 : 1500}
                            step= {isUnitFt ? SIDE_STEP/12 : SIDE_STEP}
                            onChange={(e) => handleChangeSideLengthValue(e.target.value, index)} />
                        </ span>
                    )
                })}
            </div>
        </div>
    )
}

export default SidesLength