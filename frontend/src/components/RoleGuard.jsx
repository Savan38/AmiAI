'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAuth } from '@/hooks/useAuth';

export function RoleGuard({ roles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace('/auth/login');
      return;
    }

    if (roles && !roles.includes(user.role)) {
      router.replace(`/${user.role}/dashboard`);
    }
  }, [user, loading, roles, router]);

  if (loading || !user) {
    return <div className="p-8 text-sm text-gray-400">Loading...</div>;
  }

  if (roles && !roles.includes(user.role)) return null;

  return <>{children}</>;
}
