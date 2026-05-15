import api from "../../config/axios";

const API_URL = '/api/category';
const getCategories = async () => {
    const response = await api.get(`${API_URL}`);
    return response.data;
};

const getCategoryById = async (categoryId) => {
    const response = await api.get(`${API_URL}/${categoryId}`);
    return response.data;
};

const categoryService = {
    getCategories,
    getCategoryById,
};
export default categoryService;
