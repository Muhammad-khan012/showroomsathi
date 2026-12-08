import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';

const STORAGE_VERSION = '1';
const TOKEN_KEY = 'ss_token';
const REFRESH_KEY = 'ss_refreshToken';
const USER_KEY = 'ss_user';
const VERSION_KEY = 'ss_version';

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: string;
  showroomId?: string;
  showroomName?: string;
  active: boolean;
  showrooms?: Array<{ id: string; name: string; role: string }>;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  login: (accessToken: string, refreshToken: string, user?: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  // Clear all cached query data and localStorage so a different user's data never leaks.
  const clearClientState = useCallback(() => {
    queryClient.clear();
    [TOKEN_KEY, REFRESH_KEY, USER_KEY, VERSION_KEY].forEach((key) => {
      localStorage.removeItem(key);
    });
  }, [queryClient]);

  // Safely read and validate stored auth data. Never throw on bad JSON.
  const loadStoredAuth = useCallback(() => {
    const version = localStorage.getItem(VERSION_KEY);
    if (version !== STORAGE_VERSION) {
      // Data from an old/incompatible build — clear everything.
      [TOKEN_KEY, REFRESH_KEY, USER_KEY, VERSION_KEY].forEach((key) => {
        localStorage.removeItem(key);
      });
      return { token: null, user: null, refreshToken: null };
    }

    const rawToken = localStorage.getItem(TOKEN_KEY);
    const rawRefresh = localStorage.getItem(REFRESH_KEY);
    const rawUser = localStorage.getItem(USER_KEY);

    // Treat missing, "undefined", "null", or empty as logged out.
    const isEmpty = (v: string | null) =>
      v == null || v === '' || v === 'undefined' || v === 'null';

    if (isEmpty(rawToken) || isEmpty(rawUser)) {
      [TOKEN_KEY, REFRESH_KEY, USER_KEY].forEach((key) => localStorage.removeItem(key));
      return { token: null, user: null, refreshToken: null };
    }

    let parsedUser: User | null = null;
    try {
      parsedUser = JSON.parse(rawUser!);
      if (!parsedUser || typeof parsedUser !== 'object' || !parsedUser.id) {
        parsedUser = null;
      }
    } catch {
      // Invalid JSON — silently remove bad data.
      [TOKEN_KEY, REFRESH_KEY, USER_KEY].forEach((key) => localStorage.removeItem(key));
      return { token: null, user: null, refreshToken: null };
    }

    if (isEmpty(rawToken)) {
      localStorage.removeItem(REFRESH_KEY);
      return { token: null, user: parsedUser, refreshToken: null };
    }

    return { token: rawToken, user: parsedUser, refreshToken: rawRefresh || null };
  }, []);

  useEffect(() => {
    const { token: t, user: u, refreshToken: rt } = loadStoredAuth();
    setToken(t);
    setUser(u);
    setRefreshToken(rt);
    setIsLoading(false);
  }, [loadStoredAuth]);

  const login = useCallback((accessToken: string, refreshTokenValue: string, userData?: User) => {
    if (!accessToken) return;
    clearClientState();
    setToken(accessToken);
    setRefreshToken(refreshTokenValue || null);
    if (userData) {
      setUser(userData);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
    }
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshTokenValue || '');
    localStorage.setItem(VERSION_KEY, STORAGE_VERSION);
  }, [clearClientState]);

  const logout = useCallback(() => {
    try {
      [TOKEN_KEY, REFRESH_KEY, USER_KEY, VERSION_KEY].forEach((key) => {
        localStorage.removeItem(key);
      });
    } catch {
      // ignore
    }
    queryClient.clear();
    setToken(null);
    setRefreshToken(null);
    setUser(null);
    window.location.replace('/login');
  }, [queryClient]);

  const value = {
    user,
    token,
    refreshToken,
    isLoading,
    isAuthenticated: !!token && !!user,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
