'use client';

import { useEffect, useMemo, useState } from 'react';

import { Card } from '@/components/ui/Card';
import { financeService } from '@/services/financeService';

const formatCurrency = (value) => `₹${new Intl.NumberFormat('en-IN').format(value || 0)}`;

export function SuperAdminFinancialAnalyticsPanel() {
  const [revenue, setRevenue] = useState({ monthly: [], yearly: [] });
  const [departments, setDepartments] = useState([]);
  const [kpis, setKpis] = useState(null);

  useEffect(() => {
    Promise.all([
      financeService.getRevenueAnalytics(),
      financeService.getDepartmentRevenue(),
      financeService.getKpis()
    ]).then(([revenueData, departmentData, kpiData]) => {
      setRevenue(revenueData || { monthly: [], yearly: [] });
      setDepartments(departmentData || []);
      setKpis(kpiData || null);
    }).catch(() => {
      setRevenue({ monthly: [], yearly: [] });
      setDepartments([]);
      setKpis(null);
    });
  }, []);

  const maxMonthly = useMemo(() => Math.max(...revenue.monthly.map((item) => item.total), 1), [revenue.monthly]);

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-gray-400">Collection Efficiency</p>
          <p className="mt-2 text-2xl font-semibold text-cyan-400">{kpis?.collectionEfficiency || 0}%</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-400">Avg Payment Delay</p>
          <p className="mt-2 text-2xl font-semibold text-amber-400">{kpis?.avgPaymentDelay || 0} days</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-400">Revenue vs Target</p>
          <p className="mt-2 text-2xl font-semibold text-white">{kpis?.revenueVsTarget?.percentage || 0}%</p>
        </Card>
      </div>

      <Card className="p-5">
        <p className="mb-3 text-sm text-gray-300">Monthly Revenue</p>
        <div className="space-y-2">
          {revenue.monthly.map((item) => (
            <div key={`${item.year}-${item.month}`} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-300">{item.month}/{item.year}</span>
                <span className="text-white">{formatCurrency(item.total)}</span>
              </div>
              <div className="h-2 rounded bg-white/10">
                <div className="h-2 rounded bg-cyan-500" style={{ width: `${Math.max(Math.round((item.total / maxMonthly) * 100), 4)}%` }} />
              </div>
            </div>
          ))}
          {revenue.monthly.length === 0 && <p className="text-sm text-gray-400">No monthly revenue data.</p>}
        </div>
      </Card>

      <Card className="p-5">
        <p className="mb-3 text-sm text-gray-300">Department-wise Revenue</p>
        <div className="space-y-2">
          {departments.map((item) => (
            <div key={item.department} className="grid grid-cols-3 gap-2 rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2 text-sm">
              <span className="text-gray-300">{item.department}</span>
              <span className="text-white">{formatCurrency(item.revenue)}</span>
              <span className="text-red-300">Overdue: {formatCurrency(item.overdue)}</span>
            </div>
          ))}
          {departments.length === 0 && <p className="text-sm text-gray-400">No department data available.</p>}
        </div>
      </Card>
    </section>
  );
}
