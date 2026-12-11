import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  clearAuthSession,
  detectBackend,
  getStoredToken,
  getStoredUser,
  libraryApi,
  setAuthSession,
} from '../api/libraryApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [backendMode, setBackendMode] = useState('checking');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const notify = (message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshBackend = async () => {
    const mode = await detectBackend();
    setBackendMode(mode);
    const token = getStoredToken();
    if (token) {
      try {
        const me = await libraryApi.me();
        setUser(me);
        setAuthSession(token, me);
      } catch {
        clearAuthSession();
        setUser(null);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    refreshBackend();
  }, []);

  const login = async (identifier, password) => {
    const res = await libraryApi.login({ identifier, password });
    setAuthSession(res.token, res.user);
    setUser(res.user);
    notify(`Welcome back, ${res.user.fullName}!`, 'success');
    return res.user;
  };

  const register = async (payload) => {
    const res = await libraryApi.register(payload);
    setAuthSession(res.token, res.user);
    setUser(res.user);
    notify(`Account created! Your Member ID is ${res.user.memberCode}.`, 'success');
    return res.user;
  };

  const updateProfile = async (payload) => {
    const updated = await libraryApi.updateProfile(payload);
    const token = getStoredToken();
    setAuthSession(token, updated);
    setUser(updated);
    notify('Profile updated successfully.', 'success');
    return updated;
  };

  const logout = () => {
    clearAuthSession();
    setUser(null);
    notify('Signed out safely.', 'info');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        backendMode,
        loading,
        toast,
        setToast,
        notify,
        login,
        register,
        updateProfile,
        logout,
        refreshBackend,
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
