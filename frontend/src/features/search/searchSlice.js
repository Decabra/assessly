import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import searchService from './searchService';

const initialState = {
    participant: '',
    isSuccess: '',
    isError: '',
    isLoading: '',
    message: '',
};

export const searchParticipant = createAsyncThunk(
    '/search/participant',
    async (participant, thunkAPI) => {
        try {
            return await searchService.searchParticipant(participant);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const searchSlice = createSlice({
    name: 'search',
    initialState,
    reducers: {
        resetSearch: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(searchParticipant.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(searchParticipant.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.participant = action.payload;
            })
            .addCase(searchParticipant.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.participant = null;
            });
    },
});
export const { resetSearch } = searchSlice.actions;
export default searchSlice.reducer;
