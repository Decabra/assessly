import api from "../../config/axios";

const API_URL = '/api/persist';

const getRedisData = async (key) => {
    const response = await api.get(`${API_URL}/${key}`);
    return response.data;
};

const setRedisData = async (key, value) => {
    const response = await api.post(`${API_URL}/${key}`, value);
    return response.data;
};

const redisService = {
    getRedisData,
    setRedisData
};
export default redisService;
