import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import libraryService from './libraryService';

const initialState = {
    questions: [],
    question: '',
    isSuccess: '',
    isError: '',
    isLoading: '',
    message: '',
    result: {},
    deleteSuccess: false,
    createSuccess: false,
};
export const getQuestions = createAsyncThunk(
    'library/getQuestions',
    async (quizId, thunkAPI) => {
        try {
            return await libraryService.getQuestions(quizId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getAllQuestions = createAsyncThunk(
    'library/getAllQuestions',
    async (question, thunkAPI) => {
        try {
            return await libraryService.getAllQuestions();
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getQuestionsByCategory = createAsyncThunk(
    'library/getQuestionsByCategory',
    async (categoryId, thunkAPI) => {
        try {
            return await libraryService.getQuestionsByCategory(categoryId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getQuestionById = createAsyncThunk(
    'library/getQuestionById',
    async (questionId, thunkAPI) => {
        try {
            return await libraryService.getQuestionById(questionId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const submitQuiz = createAsyncThunk(
    'library/submitQuiz',
    async (data, thunkAPI) => {
        try {
            return await libraryService.submitQuiz(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const createQuestion = createAsyncThunk(
    'library/createQuestion',
    async (data, thunkAPI) => {
        try {
            return await libraryService.createQuestion(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const updateQuestion = createAsyncThunk(
    'library/updateQuestion',
    async ({ questionId, data }, thunkAPI) => {
        try {
            console.log('data', data);
            return await libraryService.updateQuestion(questionId, data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const deleteQuestion = createAsyncThunk(
    'library/deleteQuestion',
    async (questionId, thunkAPI) => {
        try {
            return await libraryService.deleteQuestion(questionId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const librarySlice = createSlice({
    name: 'library',
    initialState,
    reducers: {
        resetLibrary: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
            state.createSuccess = false;
            state.deleteSuccess = false;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getQuestions.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getQuestions.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.questions = action.payload.data;
            })
            .addCase(getQuestions.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.questions = null;
            })
            .addCase(getAllQuestions.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getAllQuestions.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.questions = action.payload.data;
            })
            .addCase(getAllQuestions.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.questions = null;
            })
            .addCase(getQuestionsByCategory.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getQuestionsByCategory.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.questions = action.payload.data;
            })
            .addCase(getQuestionsByCategory.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.questions = null;
            })
            .addCase(getQuestionById.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getQuestionById.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.question = action.payload.data;
            })
            .addCase(getQuestionById.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.question = null;
            })
            .addCase(submitQuiz.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(submitQuiz.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.result = action.payload.data;
            })
            .addCase(submitQuiz.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.result = null;
            })
            .addCase(createQuestion.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(createQuestion.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.createSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
                state.question = action.payload.data;
            })
            .addCase(createQuestion.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.createSuccess = false;
                state.message = action.payload.message;
                state.question = {};
            })
            .addCase(updateQuestion.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(updateQuestion.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.createSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
                state.question = action.payload.data;
            })
            .addCase(updateQuestion.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.createSuccess = false;
                state.message = action.payload.message;
                state.question = {};
            })
            .addCase(deleteQuestion.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(deleteQuestion.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.deleteSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
                state.question = action.payload.data;
            })
            .addCase(deleteQuestion.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.deleteSuccess = false;
                state.message = action.payload.message;
                state.question = {};
            });
    },
});
export const { resetLibrary } = librarySlice.actions;
export default librarySlice.reducer;
