import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '../api/axios';
import LoginModal from '../components/LoginModal';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  });
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginCallback, setLoginCallback] = useState(null);

  // Listen for 401/403 events fired by axios interceptor
  useEffect(() => {
    const handler = () => setLoginModalOpen(true);
    window.addEventListener('auth:required', handler);
    return () => window.removeEventListener('auth:required', handler);
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/profile');
    const updated = { ...user, ...data };
    localStorage.setItem('user', JSON.stringify(updated));
    setUser(updated);
  }, [user]);

  // Call this to require login before an action.
  // If already logged in, runs fn immediately.
  // If not, opens the login modal and runs fn after successful login.
  const requireLogin = useCallback((fn) => {
    return (...args) => {
      if (user) {
        fn(...args);
      } else {
        setLoginCallback(() => () => fn(...args));
        setLoginModalOpen(true);
      }
    };
  }, [user]);

  const openLoginModal = useCallback(() => {
    setLoginModalOpen(true);
  }, []);

  const handleModalLogin = useCallback(async (email, password) => {
    const data = await login(email, password);
    setLoginModalOpen(false);
    if (loginCallback) {
      loginCallback();
      setLoginCallback(null);
    }
    return data;
  }, [login, loginCallback]);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
    setLoginCallback(null);
  }, []);

  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider value={{ user, isAdmin, login, register, logout, refreshUser, requireLogin, openLoginModal }}>
      {children}
      {loginModalOpen && (
        <LoginModal
          onLogin={handleModalLogin}
          onClose={closeLoginModal}
        />
      )}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
