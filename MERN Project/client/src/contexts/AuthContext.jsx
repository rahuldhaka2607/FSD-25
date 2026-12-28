import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearStoredToken, getStoredToken, setStoredToken } from '@/services/api';

const AuthContext = createContext(null);

export function getHomePathForRole(role) {
  if (role === 'faculty') return '/faculty';
  if (role === 'admin') return '/admin';
  return '/dashboard';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data?.data?.user || null);
      return data?.data?.user || null;
    } catch {
      clearStoredToken();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const hasToken = Boolean(getStoredToken());
    if (hasToken) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, [fetchCurrentUser]);

  useEffect(() => {
    const onUnauthorized = () => {
      clearStoredToken();
      setUser(null);
    };
    window.addEventListener('campusplus:unauthorized', onUnauthorized);
    return () => window.removeEventListener('campusplus:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    const { token, user: loggedUser } = data.data;
    setStoredToken(token, credentials.rememberMe !== false);
    setUser(loggedUser);
    return loggedUser;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    if (data?.pendingApproval) {
      return { pendingApproval: true, message: data.message, user: data.data?.user };
    }
    const { token, user: createdUser } = data.data;
    setStoredToken(token, payload.rememberMe !== false);
    setUser(createdUser);
    return { pendingApproval: false, user: createdUser };
  }, []);

  const loginAsDemo = useCallback(async (role) => {
    const { data } = await api.post('/auth/demo', { role });
    const { token, user: demoUser } = data.data;
    setStoredToken(token, true);
    setUser(demoUser);
    return demoUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local session even if server session already expired.
    } finally {
      clearStoredToken();
      setUser(null);
    }
  }, []);

  const updateUserState = useCallback((nextUser) => {
    setUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      loginAsDemo,
      logout,
      refreshUser: fetchCurrentUser,
      updateUserState,
    }),
    [user, loading, login, register, loginAsDemo, logout, fetchCurrentUser, updateUserState]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
