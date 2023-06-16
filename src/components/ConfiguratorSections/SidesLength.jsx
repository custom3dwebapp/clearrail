import React, { useContext } from 'react'
import { appViewContainer } from '../Context/sceneContext'
import {RxRulerHorizontal} from 'react-icons/rx'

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
        <div className="pb-5 flex flex-col">
            <label className="text-md flex flex-row items-center font-bold"><RxRulerHorizontal className='mr-2'/>Sides Length</label>

            {incompleFormSidesPrompt && (<div className="text-red-500 text-sm italic">
                {incompleFormSidesPrompt}
            </div>)}
            
            <div className="flex flex-wrap gap-5 pt-4 pb-2">
                {sidesLength.map((object, index) => {
                    return (
                        <span className="flex items-center gap-2" key={index}>
                            <p className="text-xs font-bold">{index + 1}. </p>
                            <input class="text-sm w-16 py-1 px-1 bg-none text-gray-700 leading-tight appearance-none border-b border-solid border-black focus:outline-none " id="sideLength" 
                            // <input class="shadow appearance-none border rounded w-16 py-1 px-1 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm" id="sideLength" 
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