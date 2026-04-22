import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { BACKEND_URL } from './envConfig';

const API_CONFIG = {
    BASE_URL: (BACKEND_URL || '').endsWith('/') ? (BACKEND_URL || '') : `${BACKEND_URL || ''}/`,
    TIMEOUT: 10000,
    HEADERS: {
        'Content-Type': 'application/json',
    },
};

const api = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    headers: API_CONFIG.HEADERS,
});

// Interceptor to add the JWT token to headers
api.interceptors.request.use(
    async (config) => {
        const token = await SecureStore.getItemAsync('userToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor to handle errors 
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = error.response?.data?.message || error.response?.data?.error || error.message || 'Something went wrong';
        console.error('API Error:', message);
        return Promise.reject(new Error(message));
    }
);

export default api;
