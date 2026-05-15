import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import deathMatchService from './deathMatchService';

const initialState = {
    isSuccess: false,
    isError: false,
    isLoading: false,
    message: '',
    deathMatchDetails: {},
};

export const attemptDeathMatch = createAsyncThunk(
    'deathMatch/attempt',
    async (data, thunkAPI) => {
        try {
            return await deathMatchService.attemptDeathMatch(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const deathMatchSlice = createSlice({
    name: 'deathMatch',
    initialState,
    reducers: {
        resetDeathMatch: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(attemptDeathMatch.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(attemptDeathMatch.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
                state.deathMatchDetails = action.payload.data;
            })
            .addCase(attemptDeathMatch.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.message = action.payload.message;
                state.deathMatchDetails = null;
            });
    },
});

export const { resetDeathMatch } = deathMatchSlice.actions;
export default deathMatchSlice.reducer;
