import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getErrorMessage } from '../services/api';
import { authService } from '../services';
import { storage } from '../utils/storage';
import { ROLES } from '../constants/config';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const restoreSession = useCallback(async () => {
    try {
      const [token, storedUser] = await Promise.all([
        storage.getAccessToken(),
        storage.getUser(),
      ]);

      if (!token || !storedUser) {
        setUser(null);
        return;
      }

      const { data } = await authService.getMe();
      setUser(data.user);
      await storage.setUser(data.user);
    } catch {
      await storage.clearAuth();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = async (email, password) => {
    setAuthError(null);
    try {
      const { data } = await authService.login(email.trim().toLowerCase(), password);
      await storage.setAccessToken(data.accessToken);
      await storage.setRefreshToken(data.refreshToken);
      await storage.setUser(data.user);
      setUser(data.user);
      return data.user;
    } catch (error) {
      const message = getErrorMessage(error);
      setAuthError(message);
      throw new Error(message);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore logout API errors — clear local session regardless
    }
    await storage.clearAuth();
    setUser(null);
  };

  const refreshUser = async () => {
    const { data } = await authService.getMe();
    setUser(data.user);
    await storage.setUser(data.user);
    return data.user;
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      isAdmin: user?.role === ROLES.ADMIN,
      isEmployee: user?.role === ROLES.EMPLOYEE,
      login,
      logout,
      refreshUser,
    }),
    [user, loading, authError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
