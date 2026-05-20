'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { apiFetch } from '@/lib/api';
import { Locale } from '@/lib/i18n';

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  first_name: string;
  last_name: string;
  phone?: string;
  avatar_url?: string;
  school_id?: string;
  language: Locale;
  theme: 'light' | 'dark';
  is_active: boolean;
  last_login?: string;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  locale: Locale;
  theme: 'light' | 'dark';
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
  role: string;
  first_name: string;
  last_name: string;
  phone?: string;
  school_id?: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [locale, setLocaleState] = useState<Locale>('fr');
  const [theme, setThemeState] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const savedLocale = localStorage.getItem('locale') as Locale;
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
    if (savedLocale) setLocaleState(savedLocale);
    if (savedTheme) setThemeState(savedTheme);

    const token = localStorage.getItem('accessToken');
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const loadUser = async () => {
    try {
      const response = await apiFetch<{ success: boolean; data: User }>('/auth/me');
      if (response.success && response.data) {
        setUser(response.data);
        if (response.data.language) setLocaleState(response.data.language);
        if (response.data.theme) setThemeState(response.data.theme);
      }
    } catch {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    } finally {
      setLoading(false);
    }
  };

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiFetch<{
      success: boolean;
      data: { user: User; accessToken: string; refreshToken: string };
      error?: string;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (!response.success) {
      throw new Error(response.error || 'Login failed');
    }

    localStorage.setItem('accessToken', response.data.accessToken);
    localStorage.setItem('refreshToken', response.data.refreshToken);
    setUser(response.data.user);
    if (response.data.user.language) setLocaleState(response.data.user.language);
    if (response.data.user.theme) setThemeState(response.data.user.theme);
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    const response = await apiFetch<{
      success: boolean;
      data: { user: User; accessToken: string; refreshToken: string };
      error?: string;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (!response.success) {
      throw new Error(response.error || 'Registration failed');
    }

    localStorage.setItem('accessToken', response.data.accessToken);
    localStorage.setItem('refreshToken', response.data.refreshToken);
    setUser(response.data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore errors during logout
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setUser(null);
      window.location.href = '/login';
    }
  }, []);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem('locale', newLocale);
    if (user) {
      apiFetch(`/users/${user.id}`, {
        method: 'PUT',
        body: JSON.stringify({ language: newLocale }),
      }).catch(() => {});
    }
  }, [user]);

  const setTheme = useCallback((newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
    if (user) {
      apiFetch(`/users/${user.id}`, {
        method: 'PUT',
        body: JSON.stringify({ theme: newTheme }),
      }).catch(() => {});
    }
  }, [user]);

  const updateProfile = useCallback(async (data: Partial<User>) => {
    if (!user) return;
    const response = await apiFetch<{ success: boolean; data: User }>(`/users/${user.id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (response.success) {
      setUser({ ...user, ...response.data });
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{ user, loading, locale, theme, login, register, logout, setLocale, setTheme, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
