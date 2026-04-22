import * as SecureStore from 'expo-secure-store';
import api from './api.service';

export const AuthService = {
    // Signup with PIN
    async register(name: string, email: string, pin: string) {
        const response = await api.post('auth/register', { name, email, pin });
        if (response.data.success) {
            await SecureStore.setItemAsync('userToken', response.data.token);
            return response.data.user;
        }
        throw new Error(response.data.message || 'Registration failed');
    },

    // Login with PIN
    async login(email: string, pin: string) {
        const response = await api.post('auth/login', { email, pin });
        if (response.data.success) {
            await SecureStore.setItemAsync('userToken', response.data.token);
            return response.data.user;
        }
        throw new Error(response.data.message || 'Login failed');
    },

    async logout() {
        await SecureStore.deleteItemAsync('userToken');
    }
};
