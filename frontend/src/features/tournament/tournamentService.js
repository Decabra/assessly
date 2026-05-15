import api from "../../config/axios";

const API_URL = '/api/tournament';
const HOST_TOURNAMENTS_API_URL = '/api/tournament/host';

const createTournament = async (tournamentData) => {
    const { quizId } = tournamentData;
    delete tournamentData.quizId;
    const response = await api.post(
        `${API_URL}/${quizId}`,
        tournamentData,
    );
    if (response.success) await api.post(`/api/match/${response.data.data._id}/schedule`);
    return response.data;
};

const submitUserTournament = async (data) => {
    const { quizId } = data;
    delete data.quizId;
    const response = await api.post(`${API_URL}/${quizId}/submit`, data);
    return response.data;
};

const getTournamentResults = async (data) => {
    const response = await api.get(`${API_URL}/${data.id}/result`);
    return response.data;
};

const getTournamentStandings = async (data) => {
    const response = await api.get(`${API_URL}/tournaments/${data.tournamentId}/teams`);
    return response.data;
};

const submitParticipantTournament = async (data) => {
    const { quizId } = data;
    delete data.quizId;
    const response = await api.post(`${API_URL}/${quizId}/submit`, data);
    return response.data;
};

const getHostsTournaments = async (data) => {
    const response = await api.get(`${HOST_TOURNAMENTS_API_URL}/${data}`);
    return response.data;
};

const getUserTournaments = async () => {
    const response = await api.get(`${API_URL}/user/allTournaments`);
    return response.data;
};

const registerTeamInTournament = async (data) => {
    const response = await api.put(`${API_URL}/${data.tournamentId}/teams`, { teamId: data.teamId });
    return response.data;
};

const tournamentService = {
    createTournament,
    submitUserTournament,
    submitParticipantTournament,
    getTournamentResults,
    getHostsTournaments,
    getUserTournaments,
    registerTeamInTournament,
    getTournamentStandings,
};
export default tournamentService;
