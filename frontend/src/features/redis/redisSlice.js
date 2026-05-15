import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import redisService from './redisService';

const initialState = {
    data: '',
    isSuccess: '',
    isError: '',
    isLoading: '',
    message: '',
};

export const getRedisData = createAsyncThunk('/redis/get', async (key, thunkAPI) => {
    try {
        return await redisService.getRedisData(key);
    } catch (e) {
        const message = e?.response?.data?.message || e?.message || e.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const setRedisData = createAsyncThunk('/redis/set', async (data, thunkAPI) => {
    try {
        const { key, value } = data;
        return await redisService.setRedisData(key, value);
    } catch (e) {
        const message = e?.response?.data?.message || e?.message || e.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const redisSlice = createSlice({
    name: 'redis',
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
            .addCase(getRedisData.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(getRedisData.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.data = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(getRedisData.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.data = null;
                state.message = action.payload;
            })
            .addCase(setRedisData.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(setRedisData.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
            })
            .addCase(setRedisData.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.data = null;
                state.message = action.payload;
            });
    }
});
export const { reset } = redisSlice.actions;
export default redisSlice.reducer;
