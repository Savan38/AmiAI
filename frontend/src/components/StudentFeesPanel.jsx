'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock3, WalletCards } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { studentService } from '@/services/studentService';

const formatCurrency = (value) => `₹${new Intl.NumberFormat('en-IN').format(value || 0)}`;

const statusConfig = {
  paid: 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  pending: 'border border-amber-500/30 bg-amber-500/10 text-amber-400',
  overdue: 'border border-red-500/30 bg-red-500/10 text-red-400'
};

export function StudentFeesPanel() {
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState({ totalPaid: 0, totalDue: 0, totalFees: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadFees = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await studentService.getFees();
        setFees(data.fees || []);
        setSummary(data.summary || { totalPaid: 0, totalDue: 0, totalFees: 0 });
      } catch {
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    loadFees();
  }, []);

  const cards = useMemo(() => [
    { label: 'Total Paid', value: summary.totalPaid, icon: CheckCircle2, iconClass: 'text-emerald-400 bg-emerald-500/10' },
    { label: 'Total Due', value: summary.totalDue, icon: AlertTriangle, iconClass: 'text-red-400 bg-red-500/10' },
    { label: 'Total Fees', value: summary.totalFees, icon: WalletCards, iconClass: 'text-cyan-400 bg-cyan-500/10' }
  ], [summary.totalDue, summary.totalFees, summary.totalPaid]);

  if (loading) {
    return (
      <section className="space-y-3">
        {[1, 2, 3].map((item) => (
          <Card key={item} className="h-20 animate-pulse p-5" />
        ))}
      </section>
    );
  }

  if (error) {
    return (
      <Card className="p-5">
        <p className="text-sm text-red-300">{error}</p>
      </Card>
    );
  }

  return (
    <section className="space-y-4">
      {fees.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.label} className="p-5">
                <div className="flex items-center gap-4">
                  <div className={`grid h-11 w-11 place-items-center rounded-xl ${card.iconClass}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">{card.label}</p>
                    <p className="text-xl font-semibold text-white">{formatCurrency(card.value)}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <div className="space-y-3">
        {fees.map((fee) => (
          <Card key={fee._id} className="p-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xl font-semibold text-white">{fee.feeType}</p>
                <p className="text-sm text-gray-400">Due: {new Date(fee.dueDate).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-2xl font-semibold text-white">{formatCurrency(fee.amount)}</p>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusConfig[fee.status] || statusConfig.pending}`}>
                  {fee.status}
                </span>
              </div>
            </div>
          </Card>
        ))}

        {fees.length === 0 && (
          <Card className="p-5">
            <div className="flex items-center gap-3 text-gray-400">
              <Clock3 className="h-4 w-4" />
              <p className="text-sm">No fee records available.</p>
            </div>
          </Card>
        )}
      </div>
    </section>
  );
}
