import api from "../../config/axios";

const API_URL = '/api/match';

const scheduleMatches = async (data) => {
    const response = await api.post(`${API_URL}/${data}/schedule`);
    return response.data;
};

const attemptMatch = async (data) => {
    const { tournamentId, matchId, socketId } = data;
    const response = await api.post(`${API_URL}/${tournamentId}/attempt`, {
        matchId,
        socketId,
    });
    return response.data;
};

const getAllMatches = async (tournamentId) => {
    const response = await api.get(`${API_URL}/${tournamentId}`);
    return response.data;
};

const getMatchWinner = async (matchId) => {
    const response = await api.get(`${API_URL}/winner/${matchId}`);
    return response.data;
};

const matchService = {
    scheduleMatches,
    attemptMatch,
    getAllMatches,
    getMatchWinner
};
export default matchService;
