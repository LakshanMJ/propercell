
import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
});

api.interceptors.request.use((config) => {
    const storedAuth = localStorage.getItem('stockpilot_auth');

    if (storedAuth && config.url !== '/auth/login') {
        try {
            const auth = JSON.parse(storedAuth);

            if (auth.token) {
                config.headers.Authorization = `${auth.tokenType || 'Bearer'} ${auth.token}`;
            }
        } catch {
            localStorage.removeItem('stockpilot_auth');
        }
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('stockpilot_auth');

            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }

        return Promise.reject(error);
    }
);

export default api;
