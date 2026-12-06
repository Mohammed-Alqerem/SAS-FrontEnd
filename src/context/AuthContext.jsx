import { createContext, useContext, useState, useCallback } from 'react';
import {
  login    as apiLogin,
  register as apiRegister,
  logout   as apiLogout,
  getStoredUser,
  isAuthenticated,
} from '../api/auth.service';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (isAuthenticated()) return getStoredUser();
    return null;
  });

  const login = useCallback(async (credentials) => {
    const data = await apiLogin(credentials);
    setUser({ userName: data.userName, email: data.email, roles: data.roles });
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await apiRegister(payload);
    setUser({ userName: data.userName, email: data.email, roles: data.roles });
    return data;
  }, []);

  const logout = useCallback(() => {
    apiLogout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoggedIn: Boolean(user) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
