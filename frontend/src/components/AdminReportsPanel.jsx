'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { adminService } from '@/services/adminService';

export function AdminReportsPanel({ initialType = 'attendance' }) {
  const [type, setType] = useState(initialType);
  const [department, setDepartment] = useState('');
  const [courseId, setCourseId] = useState('');
  const [lastReport, setLastReport] = useState(null);

  const generate = async () => {
    const data = await adminService.getReports({ type, department, courseId });
    setLastReport(data);
  };

  const downloadCsv = async () => {
    const blob = await adminService.downloadReportCsv({ type, department, courseId });
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = `${type}-report.csv`;
    a.click();
    URL.revokeObjectURL(href);
  };

  return (
    <section className="space-y-4">
      <Card className="p-5">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
          <select className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="attendance">Attendance</option>
            <option value="fees">Fees</option>
            <option value="academic">Academic</option>
          </select>
          <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Department" value={department} onChange={(e) => setDepartment(e.target.value)} />
          <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Course ID" value={courseId} onChange={(e) => setCourseId(e.target.value)} />
          <div className="flex gap-2">
            <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={generate}>Generate</button>
            <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={downloadCsv}><Download className="h-3 w-3" /></button>
          </div>
        </div>
      </Card>

      {lastReport && (
        <Card className="p-5">
          <p className="text-sm text-gray-300">Type: {lastReport.type}</p>
          <p className="mt-2 text-xs text-gray-400">Students: {lastReport.totals.students}</p>
          <p className="text-xs text-gray-400">Faculty: {lastReport.totals.faculty}</p>
          <p className="text-xs text-gray-400">Courses: {lastReport.totals.courses}</p>
        </Card>
      )}
    </section>
  );
}
