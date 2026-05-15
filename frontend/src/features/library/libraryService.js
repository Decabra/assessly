import api from "../../config/axios";

const API_URL = '/api/library';
const getQuestions = async (quizId) => {
    const response = await api.get(`${API_URL}/${quizId}`);
    return response.data;
};

const getAllQuestions = async () => {
    const response = await api.get(`${API_URL}/all/allQuestions`);
    return response.data;
};

const getQuestionsByCategory = async (categoryId) => {
    const response = await api.get(`${API_URL}/allCategories/${categoryId}`);
    return response.data;
};

const getQuestionById = async (questionId) => {
    const response = await api.get(`${API_URL}/one/${questionId}`);
    return response.data;
};

const submitQuiz = async (data) => {
    const response = await api.post(`${API_URL}/submit`, { data });
    // const response = await api.post(`${API_URL}/submit`, (data = {data}));
    return response.data;
};

const createQuestion = async (data) => {
    const response = await api.post(`${API_URL}/`, data);
    return response.data;
};

const updateQuestion = async (questionId, data) => {
    const response = await api.put(`${API_URL}/${questionId}`, data);
    return response.data;
};

const deleteQuestion = async (questionId) => {
    const response = await api.delete(`${API_URL}/${questionId}`);
    return response.data;
};

const libraryService = {
    getQuestions,
    getAllQuestions,
    getQuestionsByCategory,
    getQuestionById,
    submitQuiz,
    createQuestion,
    updateQuestion,
    deleteQuestion,
};
export default libraryService;
