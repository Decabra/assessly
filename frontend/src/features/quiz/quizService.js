import api from "../../config/axios";

const API_URL = '/api/quiz';

const getQuizzes = async () => {
    const response = await api.get(`${API_URL}`);
    return response.data;
};
const getQuiz = async (quizId) => {
    const response = await api.get(`${API_URL}/${quizId}`);
    return response.data;
};

const createQuiz = async (data) => {
    const response = await api.post(`${API_URL}`, data);
    return response.data;
};
const getAttemptedQuizzes = async (user) => {
    const response = await api.get(`${API_URL}/quizzes/attempted`);
    return response.data;
};

const takeQuiz = async (data) => {
    const { quizId, socketId } = data;
    const response = await api.post(`${API_URL}/takeQuiz/${quizId}`, {
        socketId
    });
    return response.data;
};

const deleteQuiz = async (quizId) => {
    const response = await api.delete(`${API_URL}/${quizId}`);
    return response.data;
};

const sendQuizForAssessment = async (data) => {
    const response = await api.post(`${API_URL}/sendQuiz`, data);
    return response.data;
};

const viewQuiz = async (data) => {
    const response = await api.post(`${API_URL}/viewQuiz/${data.quizId}`);
}

const quizService = {
    getQuizzes,
    getQuiz,
    createQuiz,
    getAttemptedQuizzes,
    takeQuiz,
    deleteQuiz,
    sendQuizForAssessment,
    viewQuiz
};
export default quizService;
