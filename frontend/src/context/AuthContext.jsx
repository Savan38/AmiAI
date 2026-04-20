'use client';

import { createContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import { authService } from '@/services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    authService
      .refresh()
      .then((result) => setUser(result.user))
      .catch(() => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('uniportal_token');
        }
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password, role) => {
    const result = await authService.login(email, password, role);
    setUser(result.user);
    router.push(`/${result.user.role}/dashboard`);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // keep logout resilient in demo and disconnected backend environments
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('uniportal_token');
    }
    setUser(null);
    router.push('/auth/login');
  };

  const switchRole = (role) => {
    if (!user) return;
    const nextUser = { ...user, role };
    setUser(nextUser);
    router.push(`/${nextUser.role}/dashboard`);
  };

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: Boolean(user), login, logout, switchRole }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
