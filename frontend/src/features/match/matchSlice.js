import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import matchService from './matchService';

const initialState = {
    schedules: [],
    matchDetails: '',
    matchWinner: [],
    isSuccess: '',
    isError: '',
    isLoading: '',
    message: '',
    question: '',
};

export const scheduleMatches = createAsyncThunk(
    'match/scheduleMatches',
    async (tournamentId, thunkAPI) => {
        try {
            return await matchService.scheduleMatches(tournamentId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const attemptMatch = createAsyncThunk(
    'match/getattemptMatch',
    async (data, thunkAPI) => {
        try {
            return await matchService.attemptMatch(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getAllMatches = createAsyncThunk(
    'match/getAllMatches',
    async (tournamentId, thunkAPI) => {
        try {
            return await matchService.getAllMatches(tournamentId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getMatchWinner = createAsyncThunk(
    'match/getMatchWinner',
    async (matchId, thunkAPI) => {
        try {
            return await matchService.getMatchWinner(matchId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const matchSlice = createSlice({
    name: 'match',
    initialState,
    reducers: {
        resetMatch: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(scheduleMatches.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(scheduleMatches.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = false;
                state.isSuccess = true;
            })
            .addCase(scheduleMatches.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload;
            })
            .addCase(attemptMatch.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(attemptMatch.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.matchDetails = action.payload.data;
            })
            .addCase(attemptMatch.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload.message;
                state.matchDetails = [];
            })
            .addCase(getAllMatches.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getAllMatches.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
                state.schedules = action.payload.data;
            })
            .addCase(getAllMatches.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload.message;
                state.schedules = [];
            })
            .addCase(getMatchWinner.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(getMatchWinner.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
                state.matchWinner = action.payload.data;
            })
            .addCase(getMatchWinner.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload.message;
                state.matchWinner = null;
            });
    },
});
export const { resetMatch } = matchSlice.actions;
export default matchSlice.reducer;
