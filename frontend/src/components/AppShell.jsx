'use client';

import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CampusChatbot } from './CampusChatbot';

export function AppShell({ children }) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <Topbar />
        <main className="main-scroll flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
      <CampusChatbot />
    </div>
  );
}
