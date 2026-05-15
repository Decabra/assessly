import api from "../../config/axios";

const API_URL = '/api/users/email';
const USER_URL = '/api/users';

const getUser = async (userData) => {
    const response = await api.post(`${API_URL}`, userData);
    return response.data;
};

const getUserDetails = async (userId) => {
    const response = await api.get(`${USER_URL}/${userId}`);
    return response.data;
};

const updateUserDetails = async (userId) => {
    const response = await api.put(`${USER_URL}/${userId}`, {
        journeyCompleted: true,
    });
    return response.data;
};

const registerHR = async (data) => {
    const response = await api.post(`${USER_URL}/user`, data);
    return response.data;
};

const userService = {
    getUser,
    getUserDetails,
    updateUserDetails,
    registerHR,
};
export default userService;
