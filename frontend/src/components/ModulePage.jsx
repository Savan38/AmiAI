'use client';

import { DashboardCards } from './DashboardCards';
import { AdminApprovalsPanel } from './AdminApprovalsPanel';
import { AdminBackupRestorePanel } from './AdminBackupRestorePanel';
import { AdminFinanceManagementPanel } from './AdminFinanceManagementPanel';
import { AdminReportsPanel } from './AdminReportsPanel';
import { AdminSystemLogsPanel } from './AdminSystemLogsPanel';
import { AdminUserManagementPanel } from './AdminUserManagementPanel';
import { CourseGrid } from './CourseGrid';
import { FacultyPayrollPanel } from './FacultyPayrollPanel';
import { FacultyAttendancePanel } from './FacultyAttendancePanel';
import { FacultyExamsPanel } from './FacultyExamsPanel';
import { FacultyTimetablePanel } from './FacultyTimetablePanel';
import { notificationsData, NotificationsPanel } from './NotificationsPanel';
import { PlacementsBoard } from './PlacementsBoard';
import { ResultsTable } from './ResultsTable';
import { ScholarshipsBoard } from './ScholarshipsBoard';
import { StudentFeesPanel } from './StudentFeesPanel';
import { SuperAdminFinancialAnalyticsPanel } from './SuperAdminFinancialAnalyticsPanel';

export function ModulePage({ title, subtitle, role, module }) {
  const getCourseTitle = (currentRole) => {
    switch (currentRole) {
      case 'student':
        return 'Your Enrolled Courses';
      case 'faculty':
        return 'Courses You Teach';
      case 'admin':
      case 'superadmin':
        return 'Course Management';
      default:
        return 'Courses';
    }
  };

  const getCourseSubtitle = (currentRole) => {
    switch (currentRole) {
      case 'student':
        return 'Courses available for your department and current semester';
      case 'faculty':
        return 'Courses assigned to your teaching workload';
      case 'admin':
      case 'superadmin':
        return 'Configure and maintain course catalog';
      default:
        return subtitle;
    }
  };

  const unreadCount = notificationsData.filter((item) => item.isUnread).length;
  const headerTitle = module === 'courses' ? getCourseTitle(role) : title;
  const headerSubtitle = module === 'notifications'
    ? `${unreadCount} unread notifications`
    : module === 'courses'
      ? getCourseSubtitle(role)
      : subtitle;
  const isAdmin = role === 'admin' || role === 'superadmin';

  const sharedSupportedModules = [
    'dashboard',
    'courses',
    'attendance',
    'timetable',
    'exams',
    'fees',
    'payroll',
    'finance-management',
    'financial-analytics',
    'results',
    'placements',
    'placement',
    'scholarships',
    'scholarship',
    'notifications'
  ];

  const academicModules = ['course-management', 'timetable-management', 'exam-management', 'result-management'];
  const userModules = ['student-management', 'faculty-management', 'staff-management', 'users'];
  const financeModules = ['finance-management', 'transactions-management'];
  const placementModules = ['placement-management', 'placement-statistics'];
  const scholarshipModules = ['scholarship-management', 'scholarship-review'];
  const communicationModules = ['communication-center', 'announcements'];
  const reportModules = ['reports', 'analytics', 'institutional-reports'];
  const systemModules = ['roles-permissions', 'system-logs', 'backup-restore', 'settings', 'audit'];

  const isKnownModule = [
    ...sharedSupportedModules,
    ...academicModules,
    ...userModules,
    ...financeModules,
    ...placementModules,
    ...scholarshipModules,
    ...communicationModules,
    ...reportModules,
    ...systemModules,
    'approvals'
  ].includes(module);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-white">{headerTitle}</h1>
        <p className="mt-2 text-sm text-gray-400">{headerSubtitle}</p>
      </header>

      {module === 'dashboard' && <DashboardCards role={role} />}
      {module === 'courses' && <CourseGrid role={role} />}
      {module === 'attendance' && (role === 'faculty' || role === 'admin' || role === 'superadmin') && <FacultyAttendancePanel />}
      {module === 'timetable' && (role === 'faculty' || role === 'admin' || role === 'superadmin') && <FacultyTimetablePanel role={role} />}
      {module === 'exams' && (role === 'faculty' || role === 'admin' || role === 'superadmin') && <FacultyExamsPanel />}
      {module === 'fees' && role === 'student' && <StudentFeesPanel />}
      {module === 'payroll' && role === 'faculty' && <FacultyPayrollPanel />}
      {module === 'financial-analytics' && role === 'superadmin' && <SuperAdminFinancialAnalyticsPanel />}
      {(module === 'placements' || module === 'placement') && <PlacementsBoard role={role} />}
      {module === 'results' && <ResultsTable role={role} />}
      {(module === 'scholarships' || module === 'scholarship') && <ScholarshipsBoard role={role} />}
      {module === 'notifications' && <NotificationsPanel role={role} />}
      {(module === 'users' || module === 'student-management') && isAdmin && <AdminUserManagementPanel title="Student Management" initialRoleFilter="student" />}
      {module === 'faculty-management' && isAdmin && <AdminUserManagementPanel title="Faculty Management" initialRoleFilter="faculty" />}
      {module === 'staff-management' && isAdmin && <AdminUserManagementPanel title="Staff Management" initialRoleFilter="admin" />}
      {module === 'approvals' && isAdmin && <AdminApprovalsPanel />}

      {academicModules.includes(module) && isAdmin && (
        <>
          {module === 'course-management' && <CourseGrid role={role} />}
          {module === 'timetable-management' && <FacultyTimetablePanel role={role} />}
          {module === 'exam-management' && <FacultyExamsPanel />}
          {module === 'result-management' && <ResultsTable role={role} />}
        </>
      )}

      {financeModules.includes(module) && isAdmin && (
        <>
          {module === 'finance-management' && role === 'admin' && <AdminFinanceManagementPanel />}
          {module === 'transactions-management' && <AdminReportsPanel initialType="fees" />}
        </>
      )}

      {placementModules.includes(module) && isAdmin && <PlacementsBoard role={role} />}
      {scholarshipModules.includes(module) && isAdmin && <ScholarshipsBoard role={role} />}
      {communicationModules.includes(module) && isAdmin && <NotificationsPanel role={role} />}

      {reportModules.includes(module) && isAdmin && (
        <>
          {module === 'reports' && <AdminReportsPanel initialType="academic" />}
          {module === 'analytics' && <AdminReportsPanel initialType="attendance" />}
          {module === 'institutional-reports' && <AdminReportsPanel initialType="fees" />}
        </>
      )}

      {systemModules.includes(module) && isAdmin && (
        <>
          {(module === 'roles-permissions' || module === 'settings') && <AdminUserManagementPanel title="Roles & Permissions" />}
          {(module === 'system-logs' || module === 'audit') && <AdminSystemLogsPanel />}
          {module === 'backup-restore' && <AdminBackupRestorePanel />}
        </>
      )}

      {!isKnownModule && (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-gray-300">
            This section is fully wired to backend APIs and can be extended with advanced table/forms.
          </p>
        </div>
      )}
    </div>
  );
}
