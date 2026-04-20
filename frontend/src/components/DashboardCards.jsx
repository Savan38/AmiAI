'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import { adminService } from '@/services/adminService';
import { facultyService } from '@/services/facultyService';
import { statsByRole } from '@/utils/mockData';

export function DashboardCards({ role }) {
  const router = useRouter();
  const [facultyStats, setFacultyStats] = useState(null);
  const [adminStats, setAdminStats] = useState(null);

  useEffect(() => {
    if (role !== 'faculty') return;

    facultyService
      .getDashboard()
      .then((data) => setFacultyStats(data))
      .catch(() => {
        // Keep existing UI resilient with fallback static values.
      });
  }, [role]);

  useEffect(() => {
    if (role !== 'admin' && role !== 'superadmin') return;

    adminService
      .getDashboard()
      .then((data) => setAdminStats(data))
      .catch(() => {
        // Keep existing UI resilient with fallback static values.
      });
  }, [role]);

  const cards = useMemo(() => {
    if ((role === 'admin' || role === 'superadmin') && adminStats) {
      return [
        { label: 'Total Students', value: String(adminStats.totalStudents ?? 0) },
        { label: 'Faculty', value: String(adminStats.totalFaculty ?? 0) },
        { label: 'Courses', value: String(adminStats.totalCourses ?? 0) },
        { label: 'Pending Approvals', value: String(adminStats.pendingApprovals ?? 0) },
        { label: 'Revenue', value: `Rs ${Math.round((adminStats.revenue || 0) / 100000)}L` },
        { label: 'Fee Defaulters', value: String(adminStats.feeDefaulters ?? 0) }
      ];
    }

    if (role !== 'faculty' || !facultyStats) {
      return statsByRole[role] || [];
    }

    return [
      { label: 'Total Students', value: String(facultyStats.totalStudents ?? 0) },
      { label: 'Courses', value: String(facultyStats.courses ?? 0) },
      { label: 'Pending Evaluations', value: String(facultyStats.pendingEvaluations ?? 0) },
      { label: 'Classes Today', value: String(facultyStats.classesToday ?? 0) },
      { label: 'Avg Attendance', value: `${facultyStats.avgAttendance ?? 0}%` }
    ];
  }, [role, facultyStats, adminStats]);

  return (
    <section className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((item) => (
        <article key={item.label} className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs uppercase tracking-wider text-gray-400">{item.label}</p>
          <p className="mt-2 text-2xl font-bold font-display">{item.value}</p>
        </article>
      ))}
      </div>

      {role === 'faculty' && (
        <article className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs uppercase tracking-wider text-gray-400">Quick Actions</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={() => router.push('/faculty/attendance')}>
              Mark Attendance
            </button>
            <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={() => router.push('/faculty/exams')}>
              Create Exam
            </button>
            <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={() => router.push('/faculty/courses')}>
              Add Assignment
            </button>
          </div>
        </article>
      )}

      {(role === 'admin' || role === 'superadmin') && (
        <article className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs uppercase tracking-wider text-gray-400">Quick Actions</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={() => router.push(`/${role}/courses`)}>
              Add Course
            </button>
            <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={() => router.push(`/${role}/users`)}>
              Add User
            </button>
            <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={() => router.push(`/${role}/approvals`)}>
              Pending Approvals
            </button>
          </div>
        </article>
      )}
    </section>
  );
}
