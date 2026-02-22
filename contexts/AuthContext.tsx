import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface User {
    id: string;
    email: string;
    full_name: string;
    role: 'CLIENT' | 'BARBER';
    is_verified: boolean;
}


interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    accessToken: string | null;
    refreshToken: string | null;
    login: (tokens: { access_token: string; refresh_token: string }, user: User) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);


export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [refreshToken, setRefreshToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadAuthData();
    }, []);

    const loadAuthData = async () => {
        try {
            const [storedAccessToken, storedRefreshToken, storedUser] = await Promise.all([
                AsyncStorage.getItem('access_token'),
                AsyncStorage.getItem('refresh_token'),
                AsyncStorage.getItem('user'),
            ]);

            if (storedAccessToken && storedRefreshToken && storedUser) {
                setAccessToken(storedAccessToken);
                setRefreshToken(storedRefreshToken);
                setUser(JSON.parse(storedUser));
            }
        } catch (error) {
            console.error('Failed to load auth data:', error);
        } finally {
            setIsLoading(false);
        }
    };


    const login = async (
        tokens: { access_token: string; refresh_token: string },
        userData: User
    ) => {
        try {
            await Promise.all([
                AsyncStorage.setItem('access_token', tokens.access_token),
                AsyncStorage.setItem('refresh_token', tokens.refresh_token),
                AsyncStorage.setItem('user', JSON.stringify(userData)),
            ]);

            setAccessToken(tokens.access_token);
            setRefreshToken(tokens.refresh_token);
            setUser(userData);
        } catch (error) {
            console.error('Failed to save auth data:', error);
            throw error;
        }
    }

    const logout = async () => {
        try {
            if (refreshToken) {
                await fetch(`${BACKEND_URL}/v1/auth/logout`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refresh_token: refreshToken }),
                });
            }
        } catch (error) {
            console.error('Backend logout failed:', error);
        } finally {
            await Promise.all([
                AsyncStorage.removeItem('access_token'),
                AsyncStorage.removeItem('refresh_token'),
                AsyncStorage.removeItem('user'),
            ]);
    
            setAccessToken(null);
            setRefreshToken(null);
            setUser(null);
        }
    };

    const updateUser = (userData: User) => {
        setUser(userData);
        AsyncStorage.setItem('user', JSON.stringify(userData));
    };

    const value: AuthContextType = {
        user,
        isLoading,
        isAuthenticated: !!user && !!accessToken,
        accessToken,
        refreshToken,
        login,
        logout,
        updateUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};



export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};