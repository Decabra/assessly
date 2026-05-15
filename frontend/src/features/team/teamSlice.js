import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import teamService from './teamService';

const initialState = {
    teams: [],
    teamData: {},
    isSuccess: false,
    isError: false,
    isLoading: false,
    message: '',
    teamList: [],
    tournaments: [],
    teamStats: [],
};

export const createTeam = createAsyncThunk(
    'team/create',
    async (name, thunkAPI) => {
        try {
            return await teamService.createTeam(name);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);
export const getTeam = createAsyncThunk('team/get', async (id, thunkAPI) => {
    try {
        return await teamService.getTeam(id);
    } catch (e) {
        const message = e?.response?.data?.message || e?.message || e.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const userTeams = createAsyncThunk(
    'team/userTeams',
    async (userId, thunkAPI) => {
        try {
            return await teamService.userTeams(userId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);
export const getTournamentsforTeam = createAsyncThunk(
    'team/getTournamentsforTeam',
    async (teamId, thunkAPI) => {
        try {
            return await teamService.getTournamentsforTeam(teamId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getAllTeams = createAsyncThunk(
    'team/getAllTeams',
    async (teamData, thunkAPI) => {
        try {
            return await teamService.getAllTeams();
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const teamSlice = createSlice({
    name: 'team',
    initialState,
    reducers: {
        resetTeam: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(createTeam.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createTeam.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.teamData = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(createTeam.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(userTeams.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(userTeams.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.teamStats = action.payload.data;
            })
            .addCase(userTeams.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.teamStats = null;
            })
            .addCase(getTournamentsforTeam.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getTournamentsforTeam.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = false;
                state.isSuccess = true;
                state.message = action.payload.message;
                state.tournaments = action.payload.data;
            })
            .addCase(getTournamentsforTeam.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.message = action.payload;
                state.tournaments = null;
            })
            .addCase(getAllTeams.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getAllTeams.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.teams = action.payload.data;
            })
            .addCase(getAllTeams.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.teams = null;
            })
            .addCase(getTeam.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getTeam.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.teamData = action.payload.data;
            })
            .addCase(getTeam.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});
export const { resetTeam } = teamSlice.actions;
export default teamSlice.reducer;
