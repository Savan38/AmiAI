'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { Card } from '@/components/ui/Card';
import { financeService } from '@/services/financeService';

const formatCurrency = (value) => `₹${new Intl.NumberFormat('en-IN').format(value || 0)}`;

export function AdminFinanceManagementPanel() {
  const [overview, setOverview] = useState(null);
  const [fees, setFees] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState({ type: '', status: '' });
  const [feePayload, setFeePayload] = useState({ studentId: '', feeType: 'Tuition', amount: '', dueDate: '' });
  const hasHydrated = useRef(false);

  const loadAll = async () => {
    const [overviewData, feeData, transactionData] = await Promise.all([
      financeService.getAdminOverview(),
      financeService.getAdminFees(),
      financeService.getAdminTransactions(filters)
    ]);

    setOverview(overviewData);
    setFees(feeData);
    setTransactions(transactionData);
  };

  useEffect(() => {
    loadAll().catch(() => {
      setOverview(null);
      setFees([]);
      setTransactions([]);
    }).finally(() => {
      hasHydrated.current = true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hasHydrated.current) return;
    financeService.getAdminTransactions(filters).then(setTransactions).catch(() => setTransactions([]));
  }, [filters]);

  const defaulters = useMemo(() => fees.filter((item) => item.status === 'overdue'), [fees]);

  const createFee = async () => {
    await financeService.createAdminFee({ ...feePayload, amount: Number(feePayload.amount) });
    setFeePayload({ studentId: '', feeType: 'Tuition', amount: '', dueDate: '' });
    await loadAll();
  };

  const markPaid = async (id) => {
    await financeService.markAdminFeePaid(id);
    await loadAll();
  };

  const applyLateFine = async (id) => {
    const value = window.prompt('Enter late fine amount', '500');
    const fineAmount = Number(value);
    if (!fineAmount || fineAmount <= 0) return;
    await financeService.applyLateFine(id, fineAmount);
    await loadAll();
  };

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-gray-400">Total Fees Collected</p>
          <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(overview?.totalFeesCollected || 0)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-400">Total Pending Fees</p>
          <p className="mt-2 text-2xl font-semibold text-amber-400">{formatCurrency(overview?.totalPendingFees || 0)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-400">Monthly Revenue</p>
          <p className="mt-2 text-2xl font-semibold text-cyan-400">{formatCurrency(overview?.monthlyRevenue || 0)}</p>
        </Card>
      </div>

      <Card className="space-y-3 p-5">
        <p className="text-sm text-gray-300">Add Fee Structure</p>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
          <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Student ID" value={feePayload.studentId} onChange={(e) => setFeePayload((prev) => ({ ...prev, studentId: e.target.value }))} />
          <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Fee Type" value={feePayload.feeType} onChange={(e) => setFeePayload((prev) => ({ ...prev, feeType: e.target.value }))} />
          <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Amount" value={feePayload.amount} onChange={(e) => setFeePayload((prev) => ({ ...prev, amount: e.target.value }))} />
          <input type="date" className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={feePayload.dueDate} onChange={(e) => setFeePayload((prev) => ({ ...prev, dueDate: e.target.value }))} />
        </div>
        <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={createFee}>Create Fee</button>
      </Card>

      <Card className="p-5">
        <p className="mb-3 text-sm text-gray-300">Student Fee Insights</p>
        <div className="space-y-2">
          {fees.map((item) => (
            <div key={item._id} className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2 text-sm">
              <div>
                <p className="text-white">{item.feeType}</p>
                <p className="text-xs text-gray-400">{new Date(item.dueDate).toLocaleDateString()} • {item.status}</p>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-white">{formatCurrency(item.amount)}</p>
                {item.status !== 'paid' && (
                  <>
                    <button className="rounded-lg border border-border bg-muted px-3 py-1 text-xs text-gray-200" onClick={() => markPaid(item._id)}>
                      Mark as Paid
                    </button>
                    <button className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs text-amber-300" onClick={() => applyLateFine(item._id)}>
                      Apply Late Fine
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
          {fees.length === 0 && <p className="text-sm text-gray-400">No fee data available.</p>}
        </div>
      </Card>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm text-gray-300">Transactions</p>
          <div className="flex gap-2">
            <select className="h-8 rounded-lg border border-white/10 bg-[#0b152a] px-2 text-xs" value={filters.type} onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value }))}>
              <option value="">All Types</option>
              <option value="fee">Fee</option>
              <option value="salary">Salary</option>
              <option value="refund">Refund</option>
            </select>
            <select className="h-8 rounded-lg border border-white/10 bg-[#0b152a] px-2 text-xs" value={filters.status} onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}>
              <option value="">All Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          {transactions.map((item) => (
            <div key={item._id} className="grid grid-cols-5 gap-2 rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2 text-xs">
              <span className="text-gray-300">{item.type}</span>
              <span className="text-white">{formatCurrency(item.amount)}</span>
              <span className="text-gray-300">{item.status}</span>
              <span className="text-gray-400">{new Date(item.date).toLocaleDateString()}</span>
              <span className="text-gray-500">{item.role}</span>
            </div>
          ))}
          {transactions.length === 0 && <p className="text-sm text-gray-400">No transactions found.</p>}
        </div>
      </Card>

      <Card className="p-5">
        <p className="text-sm text-gray-300">Risk Insights</p>
        <p className="mt-2 text-xs text-red-300">Defaulters: {defaulters.length}</p>
        <p className="text-xs text-gray-400">Paid vs Unpaid: {overview?.paidVsUnpaid?.paidPercentage || 0}% / {overview?.paidVsUnpaid?.unpaidPercentage || 0}%</p>
      </Card>
    </section>
  );
}
