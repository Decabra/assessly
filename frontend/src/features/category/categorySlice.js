import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import categoryService from './categoryService';

const initialState = {
    categories: [],
    category: '',
    isSuccess: '',
    isError: '',
    isLoading: '',
    message: '',
};
export const getCategories = createAsyncThunk(
    'category/getCategories',
    async (quizId, thunkAPI) => {
        try {
            return await categoryService.getCategories();
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getCategoryById = createAsyncThunk(
    'category/getCategoryById',
    async (categoryId, thunkAPI) => {
        try {
            return await categoryService.getCategoryById(categoryId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const categorySlice = createSlice({
    name: 'category',
    initialState,
    reducers: {
        resetCategory: (state) => {
            state.categories = [];
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getCategories.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getCategories.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.categories = action.payload.data;
            })
            .addCase(getCategories.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.categories = [];
            })
            .addCase(getCategoryById.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getCategoryById.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.category = action.payload.data;
            })
            .addCase(getCategoryById.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.category = null;
            });
    },
});
export const { resetCategory } = categorySlice.actions;
export default categorySlice.reducer;
