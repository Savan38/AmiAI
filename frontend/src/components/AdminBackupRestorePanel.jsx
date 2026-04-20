'use client';

import { useState } from 'react';

import { Card } from '@/components/ui/Card';
import { adminService } from '@/services/adminService';

export function AdminBackupRestorePanel() {
  const [restoreFile, setRestoreFile] = useState(null);
  const [status, setStatus] = useState('');

  const createBackup = async () => {
    const payload = await adminService.createSystemBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = `amiai-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(href);
    setStatus('Backup downloaded successfully.');
  };

  const restoreBackup = async () => {
    if (!restoreFile) return;

    const text = await restoreFile.text();
    const payload = JSON.parse(text);
    const result = await adminService.restoreSystemBackup(payload);
    setStatus(`Restore completed: ${Object.entries(result).map(([key, value]) => `${key}=${value}`).join(', ')}`);
  };

  return (
    <section className="space-y-4">
      <Card className="space-y-4 p-5">
        <div className="space-y-2">
          <p className="text-sm text-gray-300">Create a complete operational snapshot of users, academics, finance, and workflow data.</p>
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={createBackup}>
            Download Backup
          </button>
        </div>

        <div className="space-y-2 border-t border-white/10 pt-4">
          <p className="text-sm text-gray-300">Restore from a backup snapshot exported from this portal.</p>
          <input
            type="file"
            accept="application/json"
            className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm"
            onChange={(e) => setRestoreFile(e.target.files?.[0] || null)}
          />
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={restoreBackup}>
            Restore Backup
          </button>
        </div>

        {status && <p className="text-xs text-cyan-300">{status}</p>}
      </Card>
    </section>
  );
}
