import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('chronos_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('chronos_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [workspace, setWorkspace] = useState(() => {
    const raw = localStorage.getItem('chronos_workspace');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('chronos_token')));

  const persistSession = useCallback((nextToken, nextUser, nextWorkspace) => {
    if (nextToken) {
      localStorage.setItem('chronos_token', nextToken);
      setToken(nextToken);
    }
    if (nextUser) {
      localStorage.setItem('chronos_user', JSON.stringify(nextUser));
      setUser(nextUser);
    }
    if (nextWorkspace) {
      localStorage.setItem('chronos_workspace', JSON.stringify(nextWorkspace));
      setWorkspace(nextWorkspace);
    }
  }, []);

  const refreshMe = useCallback(async () => {
    const stored = localStorage.getItem('chronos_token');
    if (!stored) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await apiClient.get('/users/me');
      persistSession(stored, data.user, data.workspace);
      return data;
    } catch {
      localStorage.removeItem('chronos_token');
      localStorage.removeItem('chronos_user');
      localStorage.removeItem('chronos_workspace');
      setToken(null);
      setUser(null);
      setWorkspace(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [persistSession]);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (email, password) => {
    const { data } = await apiClient.post('/auth/login', { email, password });
    persistSession(data.token, data.user, data.workspace);
    return data;
  };

  const register = async (payload) => {
    const { data } = await apiClient.post('/auth/register', payload);
    persistSession(data.token, data.user, data.workspace);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('chronos_token');
    localStorage.removeItem('chronos_user');
    localStorage.removeItem('chronos_workspace');
    setToken(null);
    setUser(null);
    setWorkspace(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        workspace,
        loading,
        isAuthenticated: Boolean(token),
        login,
        register,
        logout,
        refreshMe,
        persistSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
