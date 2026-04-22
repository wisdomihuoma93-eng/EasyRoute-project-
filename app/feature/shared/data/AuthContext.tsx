import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { AuthService } from './auth.service';
import api from './api.service';

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    handle?: string;
    avatar?: string;
    phone?: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, pin: string) => Promise<void>;
    register: (name: string, email: string, pin: string) => Promise<void>;
    updateUser: (data: Partial<User>) => Promise<void>;
    logout: () => Promise<void>;

    checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const storedToken = await SecureStore.getItemAsync('userToken');
            if (storedToken) {
                const response = await api.get('/users/me');
                if (response.data.success) {
                    setToken(storedToken);
                    setUser(response.data.data);
                } else {
                    await logout();
                }
            }
        } catch (error) {
            console.error('Auth authentication check failed:', error);
            await logout();
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, pin: string) => {
        setIsLoading(true);
        try {
            const userData = await AuthService.login(email, pin);
            setUser(userData);
            const newToken = await SecureStore.getItemAsync('userToken');
            setToken(newToken);
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (name: string, email: string, pin: string) => {
        setIsLoading(true);
        try {
            const userData = await AuthService.register(name, email, pin);
            setUser(userData);
            const newToken = await SecureStore.getItemAsync('userToken');
            setToken(newToken);
        } finally {
            setIsLoading(false);
        }
    };

    const updateUser = async (data: Partial<User>) => {
        try {
            const response = await api.put('/users/update-details', data);
            if (response.data.success) {
                setUser(response.data.data);
            }
        } catch (error) {
            console.error('Update profile failed:', error);
            throw error;
        }
    };

    const logout = async () => {

        await AuthService.logout();
        setUser(null);
        setToken(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isLoading,
                isAuthenticated: !!user,
                login,
                register,
                updateUser,
                logout,
                checkAuth,

            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
