import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import tournamentService from './tournamentService';
import helpers from '../../helpers/helpers';

const initialState = {
    tournament: '',
    tournaments: [],
    tournamentStandings: '',
    userResults: '',
    tournamentResults: '',
    participantResults: '',
    isSuccess: '',
    isError: '',
    isLoading: '',
    message: '',
    actionType: '',
};

export const createTournament = createAsyncThunk(
    'tournament/create',
    async (tournament, thunkAPI) => {
        try {
            return await tournamentService.createTournament(tournament);
        } catch (e) {
            if (e?.response?.data?.validationErrors) return helpers.checkValidationError(e, thunkAPI);
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const submitUserTournament = createAsyncThunk(
    'tournament/submit/user',
    async (data, thunkAPI) => {
        try {
            return await tournamentService.submitUserTournament(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const submitParticipantTournament = createAsyncThunk(
    'tournament/submit/participant',
    async (data, thunkAPI) => {
        try {
            return await tournamentService.submitParticipantTournament(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getTournamentResults = createAsyncThunk(
    'tournament/results',
    async (data, thunkAPI) => {
        try {
            return await tournamentService.getTournamentResults(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getHostsTournaments = createAsyncThunk(
    'tournament/all',
    async (data, thunkAPI) => {
        try {
            return await tournamentService.getHostsTournaments(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getUserTournaments = createAsyncThunk(
    'tournament/user/allTournaments',
    async (data, thunkAPI) => {
        try {
            return await tournamentService.getUserTournaments();
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const registerTeamInTournament = createAsyncThunk(
    'tournament/teams/register',
    async (data, thunkAPI) => {
        try {
            return await tournamentService.registerTeamInTournament(data);
        } catch (e) {
            if (e?.response?.data?.validationErrors) return helpers.checkValidationError(e, thunkAPI);
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getTournamentStandings = createAsyncThunk(
    'tournament/teams/standings',
    async (data, thunkAPI) => {
        try {
            return await tournamentService.getTournamentStandings(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const tournamentSlice = createSlice({
    name: 'tournament',
    initialState,
    reducers: {
        resetTournament: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
            state.actionType = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(createTournament.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createTournament.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.message = action.payload.message;
            })
            .addCase(createTournament.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(submitUserTournament.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(submitUserTournament.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.message = action.payload.message;
                state.userResults = action.payload.data;
            })
            .addCase(submitUserTournament.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.userResults = null;
            })
            .addCase(submitParticipantTournament.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(submitParticipantTournament.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.message = action.payload.message;
                state.participantResults = action.payload.data;
            })
            .addCase(submitParticipantTournament.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.tournamentResults = null;
            })
            .addCase(getTournamentResults.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getTournamentResults.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.message = action.payload.message;
                state.tournamentResults = action.payload.data;
            })
            .addCase(getTournamentResults.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.tournamentResults = null;
            })
            .addCase(getHostsTournaments.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getHostsTournaments.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.message = action.payload.message;
                state.tournaments = action.payload.data;
            })
            .addCase(getHostsTournaments.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.tournaments = null;
            })
            .addCase(getUserTournaments.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getUserTournaments.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
                state.tournaments = action.payload.data;
                state.actionType = action.type;
            })
            .addCase(getUserTournaments.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.message = action.payload;
                state.tournaments = null;
            })
            .addCase(registerTeamInTournament.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(registerTeamInTournament.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = false;
                state.isSuccess = true;
                state.tournament = action.payload.data;
                state.tournaments = helpers.updateArrayValue(state.tournaments, action.payload.data);
                state.message = action.payload.message;
            })
            .addCase(registerTeamInTournament.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.tournament = '';
                state.tournaments = [];
                state.message = action.payload;
            })
            .addCase(getTournamentStandings.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getTournamentStandings.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.message = action.payload.message;
                state.tournamentStandings = action.payload.data;
            })
            .addCase(getTournamentStandings.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.tournamentStandings = null;
            });
    },
});
export const { resetTournament } = tournamentSlice.actions;
export default tournamentSlice.reducer;
