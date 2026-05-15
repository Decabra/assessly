import axios from 'axios';
import Store from '../utils/store';

const instance = axios.create();

const excludeUrls = ['/login', '/register'];
instance.interceptors.request.use(
    (config) => {
        const user = Store.getData('user');
        if (user?.token && !excludeUrls.includes(config.url)) {
            config.headers.Authorization = `Bearer ${user?.token}`;
        }
        return config;
    },
    (error) => {
        throw Promise.reject(error);
    }
);
instance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response !== undefined && error.response.status === 401) {
            Store.removeData('user');
            window.location = '/login';
        }
        throw error;
    }
);

export default instance;
