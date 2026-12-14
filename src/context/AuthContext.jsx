import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  function cerrarLocal() {
    setUser(null);
  }
  useEffect(() => {
    window.addEventListener('sesion-vencida', cerrarLocal);
    return () => window.removeEventListener('sesion-vencida', cerrarLocal);
  }, []);
  useEffect(() => {
    api('/auth/me')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    if (!user) return;
    const timer = setInterval(
      () =>
        api('/auth/renovar', 'POST')
          .then(setUser)
          .catch(() => setUser(null)),
      600000,
    );
    return () => clearInterval(timer);
  }, [user?.id]);
  async function login(data) {
    const u = await api('/auth/login', 'POST', data);
    setUser(u);
    return u;
  }
  async function register(data) {
    const u = await api('/auth/registro', 'POST', data);
    setUser(u);
    return u;
  }
  async function logout() {
    await api('/auth/logout', 'POST');
    setUser(null);
  }
  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, cerrarLocal }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  return useContext(AuthContext);
}
