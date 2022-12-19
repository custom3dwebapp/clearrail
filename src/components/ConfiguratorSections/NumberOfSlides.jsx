import React, { useContext } from 'react'
import { GlobalContext } from '../../context/GlobalState';

const NumberOfSlides = ({ incompleFormPrompt }) => {

    const { AddNumberOfSlides, AddSidesLength, numberOfSlides } = useContext(GlobalContext);
    //const { numberOfSlides, temp } = useContext(GlobalContext);

    const handleNumberOfSlides = (number) => {
        if (number) {
            let total = parseInt(number);
            AddNumberOfSlides(total);
            let arr = new Array(total).fill(null);
            console.log(arr)
            /*let arr = []
             for (let i = 0; i < total; i++) {
                arr.push(i + 1);
            } */
            AddSidesLength(arr);
        } else {
            AddNumberOfSlides(null);
            AddSidesLength([]);
        }
    }

    return (
        <div className="py-5 flex gap-4 border-t-2 border-black">
            <label className="text-lg">No of Slides</label>
            {incompleFormPrompt && (<div className="text-red-500 text-sm italic">
                {incompleFormPrompt}
            </div>)}
            <input class="shadow appearance-none border rounded w-full py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="noOfSlides" type="number" placeholder="" value={numberOfSlides} onChange={(e) => handleNumberOfSlides(e.target.value)} />
        </div>
    )
}

export default NumberOfSlides