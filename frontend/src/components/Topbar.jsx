'use client';

import { Bell } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import ThemeToggle from '@/components/ThemeToggle';

export function Topbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur-md">
      <div>
        <p className="text-sm text-gray-400">University Management System</p>
      </div>
      <div className="flex items-center gap-3">
        <button className="relative rounded-lg border border-border bg-white p-2 text-slate-900 dark:bg-white/5 dark:text-gray-200">
          <Bell size={16} />
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-primary" />
        </button>
        <ThemeToggle />
        <div className="text-right">
          <p className="text-sm font-semibold text-foreground">{user?.name}</p>
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">{user?.role}</p>
        </div>
      </div>
    </header>
  );
}
