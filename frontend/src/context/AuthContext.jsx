import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';

const AuthContext = createContext(null);

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('vv_user')) || null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const [token, setToken] = useState(() => localStorage.getItem('vv_token'));
  const [ready, setReady] = useState(false);

  const persistSession = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    if (nextUser && nextToken) {
      localStorage.setItem('vv_user', JSON.stringify(nextUser));
      localStorage.setItem('vv_token', nextToken);
    } else {
      localStorage.removeItem('vv_user');
      localStorage.removeItem('vv_token');
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      if (!token) {
        if (active) setReady(true);
        return;
      }
      try {
        const response = await apiRequest('/auth/me', { token });
        if (active) persistSession(response.data, token);
      } catch (error) {
        if (active && error.status === 401) persistSession(null, null);
      } finally {
        if (active) setReady(true);
      }
    }
    hydrate();
    return () => { active = false; };
  }, [token, persistSession]);

  const login = useCallback(async ({ email, password }) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, device_name: 'vantore-virelli-web' }),
      token: null,
    });
    persistSession(response.data.user, response.data.token);
    return response.data.user;
  }, [persistSession]);

  const register = useCallback(async (form) => {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ ...form, device_name: 'vantore-virelli-web' }),
      token: null,
    });
    persistSession(response.data.user, response.data.token);
    return response.data.user;
  }, [persistSession]);

  const logout = useCallback(async () => {
    if (token) {
      await apiRequest('/auth/logout', { method: 'POST', token }).catch(() => null);
    }
    persistSession(null, null);
  }, [token, persistSession]);

  const value = useMemo(() => ({
    user,
    token,
    ready,
    isAdmin: user?.role === 'admin',
    isCustomer: user?.role === 'customer',
    login,
    register,
    logout,
  }), [user, token, ready, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
