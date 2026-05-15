import api from "../../config/axios";

const API_URL = '/api/deathmatch';

const attemptDeathMatch = async (data) => {
    const { matchId, socketId } = data;
    const response = await api.post(`${API_URL}/attempt/${matchId}`, {
        socketId
    });
    return response.data;
};

const deathMatchService = {
    attemptDeathMatch
};
export default deathMatchService;
