import { useEffect, useState } from 'react';
import { Award } from 'lucide-react';

import { adminService } from '@/services/adminService';
import { Card } from '@/components/ui/Card';

const scholarshipsData = [
  {
    title: 'Merit Scholarship',
    year: '2025-26',
    amount: 50000,
    criteria: 'CGPA > 8.5',
    status: 'approved'
  },
  {
    title: 'Need-Based Aid',
    year: '2025-26',
    amount: 30000,
    criteria: 'Family income < 5 LPA',
    status: 'pending'
  }
];

const statusStyles = {
  approved: 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  pending: 'border border-amber-500/30 bg-amber-500/10 text-amber-400'
};

const formatCurrency = (value) => `₹${new Intl.NumberFormat('en-US').format(value)}`;

export function ScholarshipsBoard({ role }) {
  const [items, setItems] = useState(scholarshipsData);
  const isAdminRole = role === 'admin' || role === 'superadmin';

  useEffect(() => {
    if (!isAdminRole) return;
    adminService.getScholarships().then((data) => {
      if (!data.length) return;
      setItems(data.map((item) => ({
        _id: item._id,
        title: item.title,
        year: item.year,
        amount: item.amount,
        criteria: item.criteria,
        status: item.status
      })));
    }).catch(() => {});
  }, [isAdminRole]);

  const review = async (id, status) => {
    if (!id) return;
    const updated = await adminService.reviewScholarship(id, status);
    setItems((prev) => prev.map((item) => (item._id === updated._id ? { ...item, status: updated.status } : item)));
  };

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {items.map((item) => (
        <Card key={item._id || item.title} className="flex justify-between p-5">
          <div>
            <div className="flex items-start gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-500/10">
                <Award className="h-4 w-4 text-cyan-400" />
              </div>

              <div>
                <h3 className="text-3xl font-semibold leading-none text-white">{item.title}</h3>
                <p className="mt-1 text-sm text-[#7f8ea8]">{item.year}</p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-sm text-[#7f8ea8]">Amount</p>
              <p className="mt-1 text-4xl font-semibold leading-none text-white">{formatCurrency(item.amount)}</p>
            </div>

            <p className="mt-4 text-sm text-[#7f8ea8]">Criteria: {item.criteria}</p>
          </div>

          <div className="flex items-center">
            <div className="flex items-center gap-2">
              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[item.status]}`}>
                {item.status}
              </span>
              {isAdminRole && item._id && item.status === 'pending' && (
                <>
                  <button className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] text-emerald-300" onClick={() => review(item._id, 'approved')}>
                    Approve
                  </button>
                  <button className="rounded-lg border border-red-500/30 bg-red-500/10 px-2 py-1 text-[10px] text-red-300" onClick={() => review(item._id, 'rejected')}>
                    Reject
                  </button>
                </>
              )}
            </div>
          </div>
        </Card>
      ))}
    </section>
  );
}
