import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import quizService from './quizService';

const initialState = {
    quizList: [],
    quiz: {},
    isSuccess: '',
    isError: '',
    isLoading: '',
    message: '',
    attemptedQuizzes: [],
    createSuccess: false,
    deleteSuccess: false,
};

export const getQuizzes = createAsyncThunk(
    'quiz/getQuizzes',
    async (quiz, thunkAPI) => {
        try {
            return await quizService.getQuizzes();
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getAttemptedQuizzes = createAsyncThunk(
    'quiz/getAttemptedQuizzes',
    async (user, thunkAPI) => {
        try {
            return await quizService.getAttemptedQuizzes(user);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);
export const getQuiz = createAsyncThunk(
    'quiz/getQuiz',
    async (quizId, thunkAPI) => {
        try {
            return await quizService.getQuiz(quizId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const createQuiz = createAsyncThunk(
    'quiz/createQuiz',
    async (data, thunkAPI) => {
        try {
            return await quizService.createQuiz(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const takeQuiz = createAsyncThunk(
    'quiz/takeQuiz',
    async (data, thunkAPI) => {
        try {
            return await quizService.takeQuiz(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const deleteQuiz = createAsyncThunk(
    'quiz/deleteQuiz',
    async (quizId, thunkAPI) => {
        try {
            return await quizService.deleteQuiz(quizId);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const sendQuizForAssessment = createAsyncThunk(
    'quiz/sendQuizForAssessment',
    async (data, thunkAPI) => {
        try {
            return await quizService.sendQuizForAssessment(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const viewQuiz = createAsyncThunk(
    'quiz/viewQuiz',
    async (data, thunkAPI) => {
        try {
            return await quizService.viewQuiz(data);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || e.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const quizSlice = createSlice({
    name: 'quiz',
    initialState,
    reducers: {
        resetQuiz: (state) => {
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
            .addCase(getQuizzes.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getQuizzes.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = false;
                state.isSuccess = true;
                state.quizList = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(getQuizzes.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.message = action.payload;
                state.quizList = [];
            })
            .addCase(getQuiz.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getQuiz.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;
                state.quiz = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(getQuiz.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload;
                state.quiz = {};
            })
            .addCase(createQuiz.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(createQuiz.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.createSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
                state.quiz = action.payload.data;
            })
            .addCase(createQuiz.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.createSuccess = false;
                state.message = action.payload.message;
                state.quiz = {};
            })
            .addCase(getAttemptedQuizzes.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getAttemptedQuizzes.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = false;
                state.isSuccess = true;
                state.attemptedQuizzes = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(getAttemptedQuizzes.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.message = action.payload;
                state.attemptedQuizzes = [];
            })
            .addCase(takeQuiz.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(takeQuiz.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.quiz = action.payload;
            })
            .addCase(takeQuiz.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload.message;
                state.quiz = [];
            })
            .addCase(deleteQuiz.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(deleteQuiz.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.deleteSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
                state.quiz = action.payload.data;
            })
            .addCase(deleteQuiz.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.deleteSuccess = false;
                state.message = action.payload.message;
                state.quiz = {};
            })
            .addCase(sendQuizForAssessment.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(sendQuizForAssessment.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.deleteSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
            })
            .addCase(sendQuizForAssessment.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.deleteSuccess = false;
                state.message = action.payload.message;
            })
            .addCase(viewQuiz.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(viewQuiz.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.deleteSuccess = true;
                state.isError = false;
                state.message = action.payload.message;
            })
            .addCase(viewQuiz.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.deleteSuccess = false;
                state.message = action.payload.message;
            });
    },
});
export const { resetQuiz } = quizSlice.actions;
export default quizSlice.reducer;
