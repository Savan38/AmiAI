'use client';

import { useEffect, useState } from 'react';

import Sidebar from '@/components/student-dashboard/Sidebar';
import Topbar from '@/components/student-dashboard/Topbar';

export default function DashboardLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const savedCollapsed = window.localStorage.getItem('uniportal_sidebar_collapsed');
    if (savedCollapsed === 'true') {
      setCollapsed(true);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem('uniportal_sidebar_collapsed', String(collapsed));
  }, [collapsed]);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar
          collapsed={collapsed}
          onMenuClick={() => setSidebarOpen(true)}
          onCollapseToggle={() => setCollapsed((prev) => !prev)}
        />
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto w-full max-w-7xl space-y-6 px-6 py-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}