import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import invitationService from './invitationService';

const initialState = {
    invitationsCount: '',
    invitations: [],
    invitation: {},
    isSuccess: false,
    isError: false,
    isLoading: false,
    message: '',
    accepted: false,
};

export const getInvitation = createAsyncThunk(
    'invitation/getInvitation',
    async (invitationId, thunkAPI) => {
        try {
            return await invitationService.getInvitation(invitationId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getUserInvitations = createAsyncThunk(
    'invitation/getUserInvitations',
    async (_, thunkAPI) => {
        try {
            return await invitationService.getUserInvitations();
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const sendInvitations = createAsyncThunk(
    'invitation/sendInvitations',
    async (data, thunkAPI) => {
        try {
            return await invitationService.sendInvitations(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const acceptInvitation = createAsyncThunk(
    'invitation/acceptInvitation',
    async (invitationId, thunkAPI) => {
        try {
            return await invitationService.acceptInvitation(invitationId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getUserInvitationsCountByStatus = createAsyncThunk(
    'invitation/getUserInvitationsCountByStatus',
    async (status, thunkAPI) => {
        try {
            return await invitationService.getUserInvitationsCountByStatus(status);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const invitationsSlice = createSlice({
    name: 'invitation',
    initialState,
    reducers: {
        resetInvitation: (state) => {
            state.invitation = {};
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getUserInvitations.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getUserInvitations.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.invitations = action.payload.data;
            })
            .addCase(getUserInvitations.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.invitations = [];
            })
            .addCase(sendInvitations.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(sendInvitations.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = false;
                state.isSuccess = true;
                state.message = action.payload.message;
            })
            .addCase(sendInvitations.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload;
            })
            .addCase(getInvitation.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getInvitation.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = !action.payload.success;
                state.isSuccess = action.payload.success;
                state.invitation = action.payload.data ? action.payload.data : {};
                state.message = action.payload.message;
            })
            .addCase(getInvitation.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload;
                state.invitation = {};
            })
            .addCase(acceptInvitation.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(acceptInvitation.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
                state.accepted = true;
            })
            .addCase(acceptInvitation.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.message = action.payload;
                state.accepted = false;
            })
            .addCase(getUserInvitationsCountByStatus.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getUserInvitationsCountByStatus.fulfilled, (state, action) => {
                state.isLoading = false;
                state.invitationsCount = action.payload.data;
            })
            .addCase(getUserInvitationsCountByStatus.rejected, (state, action) => {
                state.isLoading = false;
                state.invitationsCount = 0;
            });
    },
});

export const { resetInvitation } = invitationsSlice.actions;
export default invitationsSlice.reducer;
