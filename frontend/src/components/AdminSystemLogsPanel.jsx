'use client';

import { useEffect, useState } from 'react';

import { Card } from '@/components/ui/Card';
import { adminService } from '@/services/adminService';

export function AdminSystemLogsPanel() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    adminService.getLogs().then(setLogs).catch(() => setLogs([]));
  }, []);

  return (
    <section className="space-y-3">
      {logs.map((log) => (
        <Card key={log._id} className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white">{log.action}</p>
              <p className="mt-1 text-xs text-gray-400">{log.module} • {log.role || 'N/A'}</p>
            </div>
            <p className="text-xs text-gray-400">{new Date(log.createdAt).toLocaleString()}</p>
          </div>
        </Card>
      ))}
      {logs.length === 0 && <p className="text-sm text-gray-400">No Data Available</p>}
    </section>
  );
}
