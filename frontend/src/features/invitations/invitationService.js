import api from "../../config/axios";

const API_URL = '/api/invitations';
const getUserInvitations = async () => {
    const response = await api.get(API_URL);
    return response.data;
};

const getInvitation = async (invitationId) => {
    const response = await api.get(`${API_URL}/${invitationId}`);
    return response.data;
};

const sendInvitations = async (data) => {
    const response = await api.post(`${API_URL}`, data);
    return response.data;
};

const acceptInvitation = async (invite) => {
    const response = await api.post(`${API_URL}/accept`, { invite });
    return response.data;
};

const getUserInvitationsCountByStatus = async (status) => {
    const response = await api.get(`${API_URL}/getCount/${status}`);
    return response.data;
};

const invitationService = {
    getUserInvitations,
    getInvitation,
    sendInvitations,
    acceptInvitation,
    getUserInvitationsCountByStatus
};
export default invitationService;
