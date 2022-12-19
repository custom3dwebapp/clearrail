// eslint-disable-next-line import/no-anonymous-default-export
export default (state, action) => {
    switch (action.type) {
        case 'ADD_ANGLE':
            return {
                ...state,
                angle: state.angle
            }
        // eslint-disable-next-line no-duplicate-case
        case 'NUMBER_OF_SLIDES':
            return {
                ...state,
                numberOfSlides: action.numberOfSlides
            }
        // eslint-disable-next-line no-duplicate-case
        case 'SIDES_LENGTH':
            return {
                ...state,
                sidesLength: action.sidesLength
            }
        default:
            return state;
    }
}