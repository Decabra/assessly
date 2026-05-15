import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import userService from './userService';

const initialState = {
    fetchedUser: '',
    isSuccess: '',
    isError: '',
    isLoading: '',
    message: '',
};

export const getUser = createAsyncThunk('/user/get', async (user, thunkAPI) => {
    try {
        return await userService.getUser(user);
    } catch (e) {
        const message = e?.response?.data?.message || e?.message || e.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const getUserDetails = createAsyncThunk('/user/getUserDetails', async (userId, thunkAPI) => {
    try {
        return await userService.getUserDetails(userId);
    } catch (e) {
        const message = e?.response?.data?.message || e?.message || e.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const updateUserDetails = createAsyncThunk(
    '/user/updateUserDetails',
    async (userId, thunkAPI) => {
        try {
            return await userService.updateUserDetails(userId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const registerHR = createAsyncThunk(
    'user/registerHR',
    async (data, thunkAPI) => {
        try {
            return await userService.registerHR(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getUser.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.fetchedUser = action.payload;
            })
            .addCase(getUser.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.fetchedUser = null;
            })
            .addCase(getUserDetails.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.isSuccess = false;
            })
            .addCase(getUserDetails.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.fetchedUser = action.payload;
            })
            .addCase(getUserDetails.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload;
                state.fetchedUser = null;
            })
            .addCase(updateUserDetails.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.isSuccess = false;
            })
            .addCase(updateUserDetails.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.fetchedUser = action.payload;
            })
            .addCase(updateUserDetails.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload;
                state.fetchedUser = null;
            })
            .addCase(registerHR.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.isSuccess = false;
            })
            .addCase(registerHR.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.fetchedUser = action.payload;
            })
            .addCase(registerHR.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload;
                state.fetchedUser = null;
            });
    },
});
export const { reset } = userSlice.actions;
export default userSlice.reducer;
