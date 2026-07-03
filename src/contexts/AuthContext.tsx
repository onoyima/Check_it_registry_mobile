import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api, setAuthToken, clearAuthToken, ApiError } from '../api/client';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, phone?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSession();
  }, []);

  const loadSession = async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      const userData = await SecureStore.getItemAsync('user_data');

      if (token && userData) {
        const parsed = JSON.parse(userData) as User;
        setAuthToken(token);
        setUser(parsed);
      }
    } catch {
      await SecureStore.deleteItemAsync('auth_token').catch(() => {});
      await SecureStore.deleteItemAsync('user_data').catch(() => {});
    } finally {
      setLoading(false);
    }
  };

  const persistSession = async (token: string, userData: User) => {
    await SecureStore.setItemAsync('auth_token', token);
    await SecureStore.setItemAsync('user_data', JSON.stringify(userData));
    setAuthToken(token);
    setUser(userData);
  };

  const clearSession = async () => {
    await SecureStore.deleteItemAsync('auth_token').catch(() => {});
    await SecureStore.deleteItemAsync('user_data').catch(() => {});
    clearAuthToken();
    setUser(null);
  };

  const login = async (email: string, password: string) => {
    try {
      const res = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
      await persistSession(res.token, res.user);
    } catch (err) {
      await clearSession();
      throw err;
    }
  };

  const register = async (email: string, password: string, name: string, phone?: string) => {
    try {
      const body: any = { name, email, password };
      if (phone) body.phone = phone;
      const res = await api.post<{ token: string; user: User }>('/auth/register', body);
      await persistSession(res.token, res.user);
    } catch (err) {
      await clearSession();
      throw err;
    }
  };

  const logout = async () => {
    await clearSession();
  };

  const updateUser = async (userData: Partial<User>) => {
    const current = user;
    if (current) {
      const updated = { ...current, ...userData };
      await SecureStore.setItemAsync('user_data', JSON.stringify(updated));
      setUser(updated);
    }
  };

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get<{ user: User } | User>('/auth/me');
      const userData = 'user' in res ? res.user : res;
      const current = await SecureStore.getItemAsync('user_data');
      if (current) {
        const updated = { ...JSON.parse(current), ...userData };
        await SecureStore.setItemAsync('user_data', JSON.stringify(updated));
        setUser(updated);
      } else {
        setUser(userData);
      }
    } catch {
      // ignore refresh failures - session may still be valid
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};
