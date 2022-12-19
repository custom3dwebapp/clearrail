import React, { createContext, useReducer, useState } from 'react'
import CanvasConfigrator from '../components/CanvasConfigrator';
import AppReducer from './AppReducer';

// Initial state
const initialState = {
    angle: [],
    numberOfSlides: 1,
    sidesLength: [null]
}

// Create context
export const GlobalContext = createContext(initialState);

// Provider component
const GlobalProvider = ({ childern }) => {
    const [state, dispatch] = useReducer(AppReducer, initialState);

    // Actions
    function AddNumberOfSlides(numberSides) {
        dispatch({
            type: 'NUMBER_OF_SLIDES',
            numberOfSlides: numberSides
        })
    }

    function AddSidesLength(sidesLength) {
        dispatch({
            type: 'SIDES_LENGTH',
            sidesLength: sidesLength
        })
    }

    return (
        <GlobalContext.Provider value={{ angle: state.angle, numberOfSlides: state.numberOfSlides, sidesLength: state.sidesLength, AddNumberOfSlides, AddSidesLength }}>
            <CanvasConfigrator />
        </GlobalContext.Provider>
    )
}

export default GlobalProvider;