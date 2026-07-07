'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  Clock,
  FileText,
  BarChart3,
  CreditCard,
  Briefcase,
  Award,
  Bell,
  LogOut,
  GraduationCap,
  Users,
  Megaphone,
  ShieldCheck,
  Activity
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';

const studentNavItems = [
  { label: 'Dashboard', href: '/student/dashboard', icon: LayoutDashboard },
  { label: 'Courses / LMS', href: '/student/courses', icon: BookOpen },
  { label: 'Attendance', href: '/student/attendance', icon: CalendarCheck },
  { label: 'Timetable', href: '/student/timetable', icon: Clock },
  { label: 'Exams', href: '/student/exams', icon: FileText },
  { label: 'Results', href: '/student/results', icon: BarChart3 },
  { label: 'Fees', href: '/student/fees', icon: CreditCard },
  { label: 'Placements', href: '/student/placements', icon: Briefcase },
  { label: 'Scholarships', href: '/student/scholarships', icon: Award },
  { label: 'Notifications', href: '/student/notifications', icon: Bell }
];

const getAdminNavGroups = (role) => [
  {
    title: 'Core',
    items: [{ label: 'Dashboard', href: `/${role}/dashboard`, icon: LayoutDashboard }]
  },
  {
    title: 'Academic Module',
    items: [
      { label: 'Course Management', href: `/${role}/course-management`, icon: BookOpen },
      { label: 'Timetable Management', href: `/${role}/timetable-management`, icon: Clock },
      { label: 'Exam Management', href: `/${role}/exam-management`, icon: FileText },
      { label: 'Result Management', href: `/${role}/result-management`, icon: BarChart3 }
    ]
  },
  {
    title: 'User Module',
    items: [
      { label: 'Student Management', href: `/${role}/student-management`, icon: Users },
      { label: 'Faculty Management', href: `/${role}/faculty-management`, icon: Users },
      { label: 'Staff Management', href: `/${role}/staff-management`, icon: Users }
    ]
  },
  {
    title: 'Finance Module',
    items: role === 'admin'
      ? [
          { label: 'Finance Management', href: `/${role}/finance-management`, icon: CreditCard },
          { label: 'Transactions', href: `/${role}/transactions-management`, icon: CreditCard }
        ]
      : [
          { label: 'Financial Analytics', href: `/${role}/financial-analytics`, icon: CreditCard }
        ]
  },
  {
    title: 'Placement Module',
    items: [
      { label: 'Placement Management', href: `/${role}/placement-management`, icon: Briefcase },
      { label: 'Placement Statistics', href: `/${role}/placement-statistics`, icon: Activity }
    ]
  },
  {
    title: 'Scholarship Module',
    items: [
      { label: 'Scholarship Management', href: `/${role}/scholarship-management`, icon: Award },
      { label: 'Scholarship Review', href: `/${role}/scholarship-review`, icon: Award },
      { label: 'Approvals', href: `/${role}/approvals`, icon: ShieldCheck }
    ]
  },
  {
    title: 'Communication Module',
    items: [
      { label: 'Communication Center', href: `/${role}/communication-center`, icon: Bell },
      { label: 'Announcements', href: `/${role}/announcements`, icon: Megaphone }
    ]
  },
  {
    title: 'Reports & Analytics',
    items: [
      { label: 'Reports', href: `/${role}/reports`, icon: FileText },
      { label: 'Analytics', href: `/${role}/analytics`, icon: BarChart3 },
      { label: 'Institutional Reports', href: `/${role}/institutional-reports`, icon: FileText }
    ]
  },
  {
    title: 'System Module',
    items: [
      { label: 'Roles & Permissions', href: `/${role}/roles-permissions`, icon: ShieldCheck },
      { label: 'System Logs', href: `/${role}/system-logs`, icon: Activity },
      ...(role === 'superadmin' ? [{ label: 'Backup & Restore', href: `/${role}/backup-restore`, icon: ShieldCheck }] : [])
    ]
  }
];

const getRoleNavItems = (role) => {
  if (role === 'student') return studentNavItems;

  if (role === 'admin' || role === 'superadmin') {
    return getAdminNavGroups(role);
  }

  if (role === 'faculty') {
    const base = `/${role}`;
    return [
      { label: 'Dashboard', href: `${base}/dashboard`, icon: LayoutDashboard },
      { label: 'Courses / LMS', href: `${base}/courses`, icon: BookOpen },
      { label: 'Attendance', href: `${base}/attendance`, icon: CalendarCheck },
      { label: 'Timetable', href: `${base}/timetable`, icon: Clock },
      { label: 'Exams', href: `${base}/exams`, icon: FileText },
      { label: 'Results', href: `${base}/results`, icon: BarChart3 },
      { label: 'Placements', href: `${base}/placements`, icon: Briefcase },
      { label: 'Payroll', href: `${base}/payroll`, icon: CreditCard },
      { label: 'Notifications', href: `${base}/notifications`, icon: Bell }
    ];
  }

  const base = `/${role}`;
  return [
    { label: 'Dashboard', href: `${base}/dashboard`, icon: LayoutDashboard },
    { label: 'Courses / LMS', href: `${base}/courses`, icon: BookOpen },
    { label: 'Attendance', href: `${base}/attendance`, icon: CalendarCheck },
    { label: 'Timetable', href: `${base}/timetable`, icon: Clock },
    { label: 'Exams', href: `${base}/exams`, icon: FileText },
    { label: 'Results', href: `${base}/results`, icon: BarChart3 },
    { label: 'Notifications', href: `${base}/notifications`, icon: Bell }
  ];
};

export default function Sidebar({ collapsed, mobileOpen, onClose }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const role = user?.role || 'student';
  const navItems = getRoleNavItems(role);
  const isGroupedNav = role === 'admin' || role === 'superadmin';

  const renderNavItem = (item, isCollapsed = false, mobile = false) => {
    const Icon = item.icon;
    const active = pathname === item.href;

    return (
      <Link
        key={`${mobile ? 'mobile-' : 'desktop-'}${item.href}`}
        href={item.href}
        className={`group relative flex items-center rounded-lg px-3 py-2 text-sm transition-all duration-300 ease-in-out ${
          isCollapsed ? 'justify-center' : 'gap-3'
        } ${
          active
            ? 'bg-cyan-500/10 text-cyan-400'
            : 'text-slate-700 hover:bg-gray-100 hover:text-slate-900 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-gray-100'
        }`}
        onClick={mobile ? onClose : undefined}
      >
        <Icon className="h-5 w-5 shrink-0" />
        <span className={`${isCollapsed ? 'hidden' : 'block'} truncate`}>{item.label}</span>

        {isCollapsed && (
          <span className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-md border border-gray-200 bg-white px-2 py-1 text-xs text-slate-900 opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100 dark:border-white/10 dark:bg-[#0b1324] dark:text-gray-100">
            {item.label}
          </span>
        )}
      </Link>
    );
  };

  const renderSignOutButton = (isCollapsed = false, mobile = false) => (
    <button
      suppressHydrationWarning
      className={`group relative flex items-center rounded-lg border border-red-300 bg-red-50 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-100 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20 ${
        isCollapsed ? 'justify-center px-2' : 'justify-center gap-2 px-3'
      }`}
      onClick={async () => {
        await logout();
      }}
    >
      <LogOut className="h-5 w-5 shrink-0" />
      <span className={isCollapsed ? 'hidden' : 'block'}>Sign Out</span>

      {isCollapsed && !mobile && (
        <span className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-md border border-gray-200 bg-white px-2 py-1 text-xs text-slate-900 opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100 dark:border-white/10 dark:bg-[#0b1324] dark:text-gray-100">
          Sign Out
        </span>
      )}
    </button>
  );

  return (
    <>
      <aside
        className={`hidden h-screen flex-shrink-0 border-r border-gray-200 bg-white transition-all duration-300 ease-in-out dark:border-white/10 dark:bg-[#020617] lg:block ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="flex h-full flex-col justify-between py-5">
          <div className="sidebar-scroll overflow-y-auto px-3">
            <div className={`mb-6 border-b border-gray-200 pb-4 dark:border-white/10 ${collapsed ? 'px-0' : 'px-1'}`}>
              <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-2'}`}>
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-cyan-500/10 text-cyan-400">
                  <GraduationCap className="h-5 w-5" />
                </div>

                <div className={collapsed ? 'hidden' : 'block'}>
                  <h1 className="text-xl font-display font-bold gradient-text">Amity University</h1>
                  <p className="text-xs tracking-[0.12em] text-gray-500 dark:text-gray-400">{role.toUpperCase()}</p>
                </div>
              </div>
            </div>

            <p className={`mb-3 px-2 text-[11px] uppercase tracking-[0.12em] text-gray-500 ${collapsed ? 'hidden' : 'block'}`}>
              Navigation
            </p>

            <nav className="space-y-1">
              {isGroupedNav
                ? navItems.map((group) => (
                    <div key={group.title} className="space-y-1 pb-2">
                      {!collapsed && <p className="px-2 pt-1 text-[10px] uppercase tracking-[0.12em] text-gray-500">{group.title}</p>}
                      {group.items.map((item) => renderNavItem(item, collapsed))}
                    </div>
                  ))
                : navItems.map((item) => renderNavItem(item, collapsed))}
            </nav>
          </div>

          <div className="px-3">{renderSignOutButton(collapsed)}</div>
        </div>
      </aside>

      {mobileOpen && <button className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed left-0 top-0 z-40 h-screen w-64 bg-[#020617] transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col justify-between py-5">
          <div className="sidebar-scroll overflow-y-auto px-4">
            <div className="mb-6 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-cyan-500/10 text-cyan-400">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-xl font-display font-bold gradient-text">Amity University</h1>
                  <p className="text-xs tracking-[0.12em] text-gray-400">{role.toUpperCase()}</p>
                </div>
              </div>
            </div>

            <p className="mb-3 px-2 text-[11px] uppercase tracking-[0.12em] text-gray-500">Navigation</p>
            <nav className="space-y-1">
              {isGroupedNav
                ? navItems.map((group) => (
                    <div key={`mobile-${group.title}`} className="space-y-1 pb-2">
                      <p className="px-2 pt-1 text-[10px] uppercase tracking-[0.12em] text-gray-500">{group.title}</p>
                      {group.items.map((item) => renderNavItem(item, false, true))}
                    </div>
                  ))
                : navItems.map((item) => renderNavItem(item, false, true))}
            </nav>
          </div>

          <div className="px-4">{renderSignOutButton(false, true)}</div>
        </div>
      </aside>
    </>
  );
}
