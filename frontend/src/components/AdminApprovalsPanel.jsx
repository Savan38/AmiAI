'use client';

import { useEffect, useState } from 'react';

import { Card } from '@/components/ui/Card';
import { adminService } from '@/services/adminService';

export function AdminApprovalsPanel() {
  const [items, setItems] = useState([]);

  const load = async () => {
    const data = await adminService.getApprovals();
    setItems(data);
  };

  useEffect(() => {
    load().catch(() => setItems([]));
  }, []);

  const review = async (id, status) => {
    await adminService.decideApproval(id, { status });
    await load();
  };

  return (
    <section className="space-y-3">
      {items.map((item) => (
        <Card key={item._id} className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white">{item.title}</p>
              <p className="mt-1 text-xs text-gray-400">{item.type} • {item.status}</p>
              <p className="mt-1 text-xs text-gray-400">{item.details || 'No details provided'}</p>
            </div>

            {item.status === 'pending' && (
              <div className="flex gap-2">
                <button className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300" onClick={() => review(item._id, 'approved')}>
                  Approve
                </button>
                <button className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs text-red-300" onClick={() => review(item._id, 'rejected')}>
                  Reject
                </button>
              </div>
            )}
          </div>
        </Card>
      ))}

      {items.length === 0 && <p className="text-sm text-gray-400">No Data Available</p>}
    </section>
  );
}
