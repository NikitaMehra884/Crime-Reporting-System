import React, { createContext, useState, useEffect, useCallback } from 'react';
import {
  authApi,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../services/api';

const AuthContext = createContext();

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const clearSession = useCallback(() => {
    setUser(null);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem('crime_user'); // clean legacy key
  }, []);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      localStorage.removeItem('crime_user');
      setAuthLoading(false);
      return;
    }

    authApi
      .me()
      .then((data) => {
        if (data && data.user) {
          setUser(data.user);
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
        } else {
          clearSession();
        }
      })
      .catch(() => {
        clearSession();
      })
      .finally(() => {
        setAuthLoading(false);
      });
  }, [clearSession]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener('crs:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('crs:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const login = async (username, password) => {
    try {
      const data = await authApi.login({ username, password });
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      setUser(data.user);
      return data;
    } catch (error) {
      const message =
        error.response?.data?.message || 'Unable to sign in. Please check your credentials and try again.';
      throw new Error(message);
    }
  };

  const register = async (payload) => {
    try {
      return await authApi.register(payload);
    } catch (error) {
      const message =
        error.response?.data?.message || 'Registration failed. Please check your details and try again.';
      throw new Error(message);
    }
  };

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  return (
    <AuthContext.Provider value={{ user, authLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext, AuthProvider };
