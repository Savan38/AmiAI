'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useNotification } from '@/context/NotificationContext';
import { facultyService } from '@/services/facultyService';
import { notificationService } from '@/services/notificationService';
import ThemeToggle from '@/components/ThemeToggle';

export default function Topbar({ onMenuClick, collapsed, onCollapseToggle }) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { unreadCount, setInitialUnreadCount } = useNotification();
  const [searchText, setSearchText] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);

  // Load initial unread count
  useEffect(() => {
    if (!user?.id) return;

    notificationService
      .getMyNotifications({ limit: 1 })
      .then((result) => {
        if (result.meta?.unreadCount !== undefined) {
          setInitialUnreadCount(result.meta.unreadCount);
        }
      })
      .catch(() => {});
  }, [user?.id, setInitialUnreadCount]);

  const onSearchKeyDown = async (event) => {
    if (event.key !== 'Enter') return;
    if (!searchText.trim()) return;
    if (user?.role !== 'faculty' && user?.role !== 'admin' && user?.role !== 'superadmin') return;

    try {
      const data = await facultyService.search(searchText.trim());
      const base = `/${user?.role || 'student'}`;
      if ((data.courses || []).length > 0) {
        router.push(`${base}/courses`);
        return;
      }
      if ((data.exams || []).length > 0) {
        router.push(`${base}/exams`);
        return;
      }
      if ((data.assignments || []).length > 0) {
        router.push(`${base}/courses`);
        return;
      }
      if ((data.students || []).length > 0 && (user?.role === 'admin' || user?.role === 'superadmin')) {
        router.push(`/${user.role}/users`);
      }
    } catch {
      // Keep UI behavior stable on search failures.
    }
  };

  const handleNotificationClick = () => {
    router.push(`/${user?.role || 'student'}/notifications`);
  };

  return (
    <header className="sticky top-0 z-20 flex h-[70px] min-w-0 items-center justify-between border-b border-border bg-card/70 px-6 backdrop-blur-sm">
      <div className="flex min-w-0 items-center gap-3">
        <button
          suppressHydrationWarning
          className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-white text-slate-900 dark:bg-[#111a2d] dark:text-gray-200 lg:hidden"
          onClick={onMenuClick}
        >
          <Menu size={16} />
        </button>

        <button
          suppressHydrationWarning
          className="hidden h-9 w-9 place-items-center rounded-lg border border-border bg-white text-slate-900 transition-colors hover:bg-gray-100 dark:bg-[#111a2d] dark:text-gray-200 dark:hover:bg-white/5 lg:grid"
          onClick={onCollapseToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>

        <div className="hidden items-center md:flex">
          <input
            suppressHydrationWarning
            placeholder="Search anything..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={onSearchKeyDown}
            className="h-9 w-64 rounded-lg border border-border bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-gray-500 dark:bg-[#10192b] dark:text-gray-200"
          />
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <button
          suppressHydrationWarning
          onClick={handleNotificationClick}
          className="relative grid h-9 w-9 place-items-center rounded-lg border border-border bg-white text-slate-900 transition-colors hover:bg-gray-100 dark:bg-[#111a2d] dark:text-gray-200 dark:hover:bg-white/5"
          aria-label="View notifications"
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex items-center justify-center h-5 w-5 rounded-full bg-cyan-500 text-white text-xs font-bold">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        <ThemeToggle />

        <div className="relative min-w-0 text-right">
          <button suppressHydrationWarning className="min-w-0 text-right" onClick={() => setProfileOpen((prev) => !prev)}>
            <p className="truncate text-sm font-semibold text-foreground">{user?.name || 'Arjun Sharma'}</p>
            <p className="truncate text-xs uppercase tracking-[0.08em] text-gray-400">{user?.role || 'student'}</p>
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-36 rounded-lg border border-white/10 bg-[#0b152a] p-1 text-left">
              <button className="w-full rounded-md px-3 py-2 text-xs text-gray-200 hover:bg-white/5" onClick={() => router.push(`/${user?.role || 'student'}/dashboard`)}>
                Profile
              </button>
              <button className="w-full rounded-md px-3 py-2 text-xs text-red-300 hover:bg-white/5" onClick={logout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
