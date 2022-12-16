import React, { useContext } from 'react'
import { GlobalContext } from '../../context/GlobalState'

const SidesLength = () => {
    const { sidesLength } = useContext(GlobalContext);

    return (
        <div className="py-5 flex flex-col border-t-2 border-black">
            <label className="text-lg">Sides Length</label>
            <div className="pt-5 flex flex-wrap  gap-5">
                {sidesLength.map((object, index) => {
                    return (
                        <span className="flex items-center gap-2" key={index}><p className="text-xs">{object}. </p><input class="shadow appearance-none border rounded w-16 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" /></span>
                    )
                })}
            </div>
        </div>
    )
}

export default SidesLength