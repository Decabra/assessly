import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const initialState = {
    isTourActive: false,
    run: false,
    stepIndex: 0,
};

export const journeySlice = createSlice({
    name: 'journey',
    initialState,
    reducers: {
        resetJourney: (state) => {
            state.isTourActive = false;
            state.run = false;
            state.stepIndex = 0;
        },
        setJourney: (state, action) => {
            state.isTourActive = action.payload.isTourActive;
            state.run = action.payload.run;
            state.stepIndex = action.payload.stepIndex;
        },
    },
});
export const { resetJourney, setJourney } = journeySlice.actions;
export default journeySlice.reducer;
