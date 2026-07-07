'use client';

import { createContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import { authService } from '@/services/authService';
import { getRoleFromAccessToken } from '@/utils/rbac';

export const AuthContext = createContext(null);

const decodeAccessTokenUser = (token) => {
  if (!token) return null;

  try {
    const parts = String(token).split('.');
    if (parts.length < 2) return null;

    const payload = JSON.parse(atob(parts[1]));
    return {
      id: payload.id || payload.sub || payload.userId || '',
      role: getRoleFromAccessToken(token)
    };
  } catch {
    return null;
  }
};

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

  const login = async (email, password) => {
    const result = await authService.login(email, password);
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    const decoded = decodeAccessTokenUser(token);
    const role = decoded?.role || result?.user?.role;
    const nextUser = {
      ...(result?.user || {}),
      id: result?.user?.id || decoded?.id || '',
      role: role || ''
    };

    setUser(nextUser);
    if (nextUser.role) {
      router.push(`/${nextUser.role}/dashboard`);
      return;
    }
    router.push('/unauthorized');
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
