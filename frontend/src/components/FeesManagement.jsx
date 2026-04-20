import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock3, WalletCards } from 'lucide-react';

import { adminService } from '@/services/adminService';
import { Card } from '@/components/ui/Card';

const feesData = {
  summary: {
    totalPaid: 175000,
    totalDue: 128000,
    totalFees: 303000
  },
  items: [
    {
      title: 'Tuition Fee',
      semester: 'Sem 5',
      dueDate: '15 Jan',
      amount: 125000,
      status: 'paid'
    },
    {
      title: 'Hostel Fee',
      semester: 'Sem 5',
      dueDate: '15 Jan',
      amount: 45000,
      status: 'paid'
    },
    {
      title: 'Library Fee',
      semester: 'Sem 5',
      dueDate: '15 Jan',
      amount: 5000,
      status: 'paid'
    },
    {
      title: 'Tuition Fee',
      semester: 'Sem 6',
      dueDate: '15 Jul',
      amount: 125000,
      status: 'pending'
    },
    {
      title: 'Exam Fee',
      semester: 'Sem 5',
      dueDate: '1 Mar',
      amount: 3000,
      status: 'overdue'
    }
  ]
};

const summaryCards = [
  {
    label: 'Total Paid',
    valueKey: 'totalPaid',
    icon: CheckCircle2,
    iconWrap: 'bg-emerald-500/10',
    iconColor: 'text-emerald-400',
    valueColor: 'text-white'
  },
  {
    label: 'Total Due',
    valueKey: 'totalDue',
    icon: AlertTriangle,
    iconWrap: 'bg-red-500/10',
    iconColor: 'text-red-400',
    valueColor: 'text-red-400'
  },
  {
    label: 'Total Fees',
    valueKey: 'totalFees',
    icon: WalletCards,
    iconWrap: 'bg-cyan-500/10',
    iconColor: 'text-cyan-400',
    valueColor: 'text-white'
  }
];

const statusConfig = {
  paid: {
    icon: CheckCircle2,
    iconWrap: 'bg-emerald-500/10',
    iconColor: 'text-emerald-400',
    badgeClass: 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
  },
  pending: {
    icon: Clock3,
    iconWrap: 'bg-amber-500/10',
    iconColor: 'text-amber-400',
    badgeClass: 'border border-amber-500/30 bg-amber-500/10 text-amber-400'
  },
  overdue: {
    icon: AlertTriangle,
    iconWrap: 'bg-red-500/10',
    iconColor: 'text-red-400',
    badgeClass: 'border border-red-500/30 bg-red-500/10 text-red-400'
  }
};

const formatCurrency = (value) => `₹${new Intl.NumberFormat('en-US').format(value)}`;

export function FeesManagement({ role }) {
  const [rows, setRows] = useState(feesData.items);

  useEffect(() => {
    if (role !== 'admin' && role !== 'superadmin') return;
    adminService.getFees().then((items) => {
      if (!items.length) return;
      setRows(items.map((item) => ({
        _id: item._id,
        title: item.feeType,
        semester: item.semester,
        dueDate: new Date(item.dueDate).toLocaleDateString(),
        amount: item.amount,
        status: item.status
      })));
    }).catch(() => {});
  }, [role]);

  const summary = useMemo(() => {
    const totalPaid = rows.filter((item) => item.status === 'paid').reduce((acc, item) => acc + item.amount, 0);
    const totalDue = rows.filter((item) => item.status !== 'paid').reduce((acc, item) => acc + item.amount, 0);
    return { totalPaid, totalDue, totalFees: totalPaid + totalDue };
  }, [rows]);

  const markPaid = async (id) => {
    if (!id) return;
    const updated = await adminService.markFeePaid(id);
    setRows((prev) => prev.map((item) => (item._id === updated._id ? { ...item, status: updated.status } : item)));
  };

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <Card key={card.label} className="p-5">
              <div className="flex items-center gap-4">
                <div className={`grid h-11 w-11 place-items-center rounded-xl ${card.iconWrap}`}>
                  <Icon className={`h-5 w-5 ${card.iconColor}`} />
                </div>

                <div>
                  <p className="text-sm text-gray-400">{card.label}</p>
                  <p className={`text-xl font-semibold ${card.valueColor}`}>
                    {formatCurrency(summary[card.valueKey])}
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="space-y-3">
        {rows.map((item, index) => {
          const status = statusConfig[item.status];
          const StatusIcon = status.icon;

          return (
            <Card key={`${item.title}-${item.semester}-${item.dueDate}-${index}`} className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`grid h-9 w-9 place-items-center rounded-xl ${status.iconWrap}`}>
                    <StatusIcon className={`h-4 w-4 ${status.iconColor}`} />
                  </div>

                  <div>
                    <p className="text-xl font-semibold leading-tight text-white">{item.title}</p>
                    <p className="mt-1 text-sm text-gray-400">
                      {item.semester} • Due: {item.dueDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <p className="text-3xl font-semibold text-white">{formatCurrency(item.amount)}</p>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${status.badgeClass}`}>
                    {item.status}
                  </span>
                  {(role === 'admin' || role === 'superadmin') && item.status !== 'paid' && (
                    <button className="rounded-lg border border-border bg-muted px-3 py-1 text-xs text-gray-200" onClick={() => markPaid(item._id)}>
                      Mark as Paid
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
        {rows.length === 0 && <p className="text-sm text-gray-400">No Data Available</p>}
      </div>
    </section>
  );
}
