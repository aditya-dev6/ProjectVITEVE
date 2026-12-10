import {createContext, type ReactNode, useContext, useState} from 'react';
import type {UserResponse} from '../types_dto/user';

interface AuthContextType {
    user: UserResponse | null;
    token: string | null;
    isAuthenticated: boolean;
    isAdmin: boolean;
    isSuperAdmin: boolean;
    loginSuccess: (token: string, user: UserResponse) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({children}: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem('accessToken'));
    const [user, setUser] = useState<UserResponse | null>(() => {
        const saved = localStorage.getItem('user');
        return saved ? (JSON.parse(saved) as UserResponse) : null;
    });

    const loginSuccess = (newToken: string, newUser: UserResponse) => {
        localStorage.setItem('accessToken', newToken);
        localStorage.setItem('user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';
    const isSuperAdmin = user?.role === 'SUPERADMIN';

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated: Boolean(token && user),
                isAdmin,
                isSuperAdmin,
                loginSuccess,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
