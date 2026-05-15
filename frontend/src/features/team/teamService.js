import api from "../../config/axios";

const API_URL = '/api/teams';
const createTeam = async (teamData) => {
    const response = await api.post(`${API_URL}`, teamData);
    return response.data;
};

const getAllTeams = async () => {
    const response = await api.get(`${API_URL}`);
    return response.data;
};

const getTeam = async (id) => {
    const response = await api.get(`${API_URL}/${id}`);
    return response.data;
};

const userTeams = async (userId) => {
    const response = await api.get(`${API_URL}/team/teamStats`);
    return response.data;
};

const getTournamentsforTeam = async (teamId) => {
    const response = await api.get(`${API_URL}/${teamId}/tournaments`);
    return response.data;
};

const teamService = {
    createTeam,
    getAllTeams,
    userTeams,
    getTeam,
    getTournamentsforTeam
};
export default teamService;
