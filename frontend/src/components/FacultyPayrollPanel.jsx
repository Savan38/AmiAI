'use client';

import { useEffect, useMemo, useState } from 'react';
import { CalendarClock, CircleDollarSign, MinusCircle, PlusCircle } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { financeService } from '@/services/financeService';

const formatCurrency = (value) => `₹${new Intl.NumberFormat('en-IN').format(value || 0)}`;

export function FacultyPayrollPanel() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    financeService.getMyPayroll().then(setRows).catch(() => setRows([]));
  }, []);

  const latest = rows[0] || null;

  const totals = useMemo(() => {
    const incentives = (latest?.bonuses || []).reduce((acc, v) => acc + Number(v || 0), 0);
    const deductions = (latest?.deductions || []).reduce((acc, v) => acc + Number(v || 0), 0);
    return { incentives, deductions };
  }, [latest]);

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-gray-400">Monthly Salary</p>
          <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(latest?.netSalary || 0)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-400">Payment Status</p>
          <p className={`mt-2 text-xl font-semibold ${latest?.status === 'paid' ? 'text-emerald-400' : 'text-amber-400'}`}>{latest?.status || 'pending'}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-400">Last Paid Date</p>
          <p className="mt-2 text-xl font-semibold text-white">{latest?.paidAt ? new Date(latest.paidAt).toLocaleDateString() : 'Not paid yet'}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-4 w-4 text-emerald-400" />
            <p className="text-sm text-gray-300">Incentives</p>
          </div>
          <p className="mt-2 text-xl font-semibold text-white">{formatCurrency(totals.incentives)}</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <MinusCircle className="h-4 w-4 text-red-400" />
            <p className="text-sm text-gray-300">Deductions</p>
          </div>
          <p className="mt-2 text-xl font-semibold text-white">{formatCurrency(totals.deductions)}</p>
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-3 flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-cyan-400" />
          <p className="text-sm text-gray-300">Payment History</p>
        </div>

        <div className="space-y-2">
          {rows.map((item) => (
            <div key={item._id} className="grid grid-cols-4 gap-2 rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2 text-sm">
              <span className="text-gray-300">{item.month}</span>
              <span className="text-white">{formatCurrency(item.netSalary)}</span>
              <span className={item.status === 'paid' ? 'text-emerald-400' : 'text-amber-400'}>{item.status}</span>
              <span className="text-gray-400">{item.paidAt ? new Date(item.paidAt).toLocaleDateString() : 'Pending'}</span>
            </div>
          ))}

          {rows.length === 0 && <p className="text-sm text-gray-400">No payroll records available.</p>}
        </div>
      </Card>
    </section>
  );
}
