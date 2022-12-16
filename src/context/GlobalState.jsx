import React, { createContext, useReducer, useState } from 'react'
import CanvasConfigrator from '../components/CanvasConfigrator';
import AppReducer from './AppReducer';

// Initial state
const initialState = {
    angle: [],
    numberOfSlides: 1,
    sidesLength: [1]
}

// Create context
export const GlobalContext = createContext(initialState);

// Provider component
const GlobalProvider = ({ childern }) => {
    const [state, dispatch] = useReducer(AppReducer, initialState);
    const [numberOfSlides, setNumberOFSlides] = useState(1);
    const [sidesLength, setSidesLength] = useState([1]);

    // Actions
    function AddNumberOfSlides(numberOfSlides) {
        console.log("global--- " + numberOfSlides)
        dispatch({
            type: 'NUMBER_OF_SLIDES',
            payload: numberOfSlides
        })
    }

    function AddSidesLength(sidesLength) {
        console.log("global--- " + sidesLength)
        dispatch({
            type: 'SIDES_LENGTH',
            payload: sidesLength
        })
    }

    function temp(number) {
        if (number) {
            let total = parseInt(number);
            setNumberOFSlides(total);
            let arr = []
            for (let i = 0; i < total; i++) {
                arr.push(i + 1);
            }
            setSidesLength(arr);
        } else {
            setNumberOFSlides(null);
            setSidesLength([]);
        }
    }


    return (
        <GlobalContext.Provider /* value={{ angle: state.angle, numberOfSlides: state.numberOfSlides, sidesLength: state.sidesLength, AddNumberOfSlides, AddSidesLength }} */ value={{ numberOfSlides, sidesLength, temp }}>
            <CanvasConfigrator />
        </GlobalContext.Provider>
    )
}

export default GlobalProvider;