'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Calendar, FileText, LayoutDashboard, Bell, CreditCard, BarChart3, Clock, Briefcase, Users, Settings, Shield } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';

const navItems = [
  { href: '/dashboard', title: 'Dashboard', roles: ['student', 'faculty', 'admin', 'superadmin'], icon: <LayoutDashboard size={16} /> },
  { href: '/courses', title: 'Courses', roles: ['student', 'faculty', 'admin', 'superadmin'], icon: <BookOpen size={16} /> },
  { href: '/attendance', title: 'Attendance', roles: ['student', 'faculty', 'admin', 'superadmin'], icon: <Calendar size={16} /> },
  { href: '/timetable', title: 'Timetable', roles: ['student', 'faculty', 'admin', 'superadmin'], icon: <Clock size={16} /> },
  { href: '/exams', title: 'Exams', roles: ['student', 'faculty', 'admin', 'superadmin'], icon: <FileText size={16} /> },
  { href: '/results', title: 'Results', roles: ['student', 'faculty', 'admin', 'superadmin'], icon: <BarChart3 size={16} /> },
  { href: '/fees', title: 'Fees', roles: ['student', 'admin', 'superadmin'], icon: <CreditCard size={16} /> },
  { href: '/placement', title: 'Placement', roles: ['student', 'faculty', 'admin', 'superadmin'], icon: <Briefcase size={16} /> },
  { href: '/users', title: 'Users', roles: ['admin', 'superadmin'], icon: <Users size={16} /> },
  { href: '/reports', title: 'Reports', roles: ['admin', 'superadmin'], icon: <FileText size={16} /> },
  { href: '/analytics', title: 'Analytics', roles: ['admin', 'superadmin'], icon: <BarChart3 size={16} /> },
  { href: '/settings', title: 'Settings', roles: ['superadmin'], icon: <Settings size={16} /> },
  { href: '/audit', title: 'Audit Logs', roles: ['superadmin'], icon: <Shield size={16} /> },
  { href: '/notifications', title: 'Notifications', roles: ['student', 'faculty', 'admin', 'superadmin'], icon: <Bell size={16} /> }
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-card p-4 lg:block">
      <div className="mb-6">
        <h1 className="text-2xl font-bold font-display gradient-text">Amity University</h1>
        <p className="text-xs uppercase tracking-[0.2em] text-gray-400">{user.role}</p>
      </div>

      <nav className="space-y-1">
        {navItems
          .filter((item) => item.roles.includes(user.role))
          .map((item) => {
            const href = `/${user.role}${item.href}`;
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-2 rounded-lg border border-transparent px-3 py-2 text-sm transition-colors',
                  active
                    ? 'border-primary/30 bg-primary/10 text-primary'
                    : 'text-gray-300 hover:border-border hover:bg-muted'
                )}
              >
                {item.icon}
                {item.title}
              </Link>
            );
          })}
      </nav>

      <button
        className="mt-8 w-full rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-red-300"
        onClick={() => logout()}
      >
        Sign Out
      </button>
    </aside>
  );
}
