import api from "../../config/axios";

const API_URL = '/api/users/search';

const searchParticipant = async (userData) => {
    const response = await api.get(`${API_URL}`, {
        params: { name: userData.name, email: userData.email },
    });
    return response.data;
};

const searchService = {
    searchParticipant,
};
export default searchService;
