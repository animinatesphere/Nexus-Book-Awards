import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(undefined); // undefined = checking, null = signed out

  useEffect(() => {
    api('/admin/me').then(setAdmin).catch(() => setAdmin(null));
  }, []);

  const login = async (email, password) => setAdmin(await api('/admin/login', { method: 'POST', body: { email, password } }));
  const logout = async () => {
    await api('/admin/logout', { method: 'POST' }).catch(() => {});
    setAdmin(null);
  };

  return <AuthContext.Provider value={{ admin, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAdminAuth = () => useContext(AuthContext);
