import api from "../../config/axios";
import Store from '../../utils/store';

const API_URL = '/api/users';

const auth = async (url, data) => {
    const response = await api.post(url, data);
    if (response.data.data) {
        const user = response.data.data;
        Store.setData('user', user);
    }
    return response.data;
};

const register = async (userData) => auth(API_URL, userData);

const login = async (userData) => auth(`${API_URL}/login`, userData);

const logout = async () => {
    Store.removeData('user');
};

const authService = {
    register,
    logout,
    login,
};
export default authService;
