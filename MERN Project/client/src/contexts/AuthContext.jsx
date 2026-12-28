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
  const [slowStartup, setSlowStartup] = useState(false);
  const [connectionError, setConnectionError] = useState(false);

  const fetchCurrentUser = useCallback(async () => {
    setLoading(true);
    setConnectionError(false);
    const slowTimer = window.setTimeout(() => setSlowStartup(true), 2200);

    try {
      const { data } = await api.get('/auth/me');
      setUser(data?.data?.user || null);
      setSlowStartup(false);
      return data?.data?.user || null;
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        clearStoredToken();
        setUser(null);
        setSlowStartup(false);
      } else {
        // Preserve session token during transient network or Render cold-start 502/503 errors
        setConnectionError(true);
      }
      return null;
    } finally {
      window.clearTimeout(slowTimer);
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
      setConnectionError(false);
    };
    window.addEventListener('campusplus:unauthorized', onUnauthorized);
    return () => window.removeEventListener('campusplus:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    const { token, user: loggedUser } = data.data;
    setStoredToken(token, credentials.rememberMe !== false);
    setConnectionError(false);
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
    setConnectionError(false);
    setUser(createdUser);
    return { pendingApproval: false, user: createdUser };
  }, []);

  const loginAsDemo = useCallback(async (role) => {
    const { data } = await api.post('/auth/demo', { role });
    const { token, user: demoUser } = data.data;
    setStoredToken(token, true);
    setConnectionError(false);
    setUser(demoUser);
    return demoUser;
  }, []);

  const logout = useCallback(async ({ skipServerCall = false } = {}) => {
    if (!skipServerCall) {
      try {
        await api.post('/auth/logout');
      } catch {
        // Clear local session even if server session already expired.
      }
    }
    clearStoredToken();
    setConnectionError(false);
    setUser(null);
  }, []);

  const updateUserState = useCallback((nextUser) => {
    setUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      slowStartup,
      connectionError,
      isAuthenticated: Boolean(user),
      login,
      register,
      loginAsDemo,
      logout,
      refreshUser: fetchCurrentUser,
      updateUserState,
    }),
    [
      user,
      loading,
      slowStartup,
      connectionError,
      login,
      register,
      loginAsDemo,
      logout,
      fetchCurrentUser,
      updateUserState,
    ]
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
