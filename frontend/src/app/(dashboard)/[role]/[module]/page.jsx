import { notFound } from 'next/navigation';

import { ModulePage } from '@/components/ModulePage';

const moduleConfig = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of your campus operations',
    roles: ['student', 'faculty', 'admin', 'superadmin']
  },
  courses: {
    title: 'Courses',
    subtitle: 'Role-based course access',
    roles: ['student', 'faculty', 'admin', 'superadmin']
  },
  lms: {
    title: 'LMS',
    subtitle: 'Learning management and digital content',
    roles: ['student', 'faculty']
  },
  attendance: {
    title: 'Attendance',
    subtitle: 'Track and manage attendance',
    roles: ['student', 'faculty', 'admin', 'superadmin']
  },
  exams: {
    title: 'Examinations',
    subtitle: 'Upcoming and completed examinations',
    roles: ['student', 'faculty', 'admin', 'superadmin']
  },
  results: {
    title: 'Results',
    subtitle: 'Academic performance and grading',
    roles: ['student', 'faculty', 'admin', 'superadmin']
  },
  fees: {
    title: 'Fees',
    subtitle: 'View fee dues, payment status, and fee history',
    roles: ['student']
  },
  payroll: {
    title: 'Payroll',
    subtitle: 'View earnings, incentives, deductions, and salary history',
    roles: ['faculty']
  },
  'finance-management': {
    title: 'Finance Management',
    subtitle: 'Manage student fees, transactions, and revenue operations',
    roles: ['admin']
  },
  'financial-analytics': {
    title: 'Financial Analytics',
    subtitle: 'Read-only revenue intelligence and financial KPIs',
    roles: ['superadmin']
  },
  timetable: {
    title: 'Timetable',
    subtitle: 'Weekly classes and schedule management',
    roles: ['student', 'faculty', 'admin', 'superadmin']
  },
  placement: {
    title: 'Placement',
    subtitle: 'Placement drives and opportunities',
    roles: ['student', 'admin', 'superadmin']
  },
  placements: {
    title: 'Placements',
    subtitle: 'Campus placement drives and opportunities',
    roles: ['student', 'admin', 'superadmin']
  },
  scholarship: {
    title: 'Scholarship',
    subtitle: 'Scholarship eligibility and application status',
    roles: ['student', 'admin', 'superadmin']
  },
  scholarships: {
    title: 'Scholarships',
    subtitle: 'Available scholarships and your applications',
    roles: ['student', 'admin', 'superadmin']
  },
  internship: {
    title: 'Internship',
    subtitle: 'Internship opportunities and tracking',
    roles: ['student', 'faculty', 'admin', 'superadmin']
  },
  'upload-resume': {
    title: 'Upload Resume',
    subtitle: 'Manage resume and placement profile',
    roles: ['student']
  },
  calendar: {
    title: 'Calendar',
    subtitle: 'Academic calendar and events',
    roles: ['student', 'faculty', 'admin', 'superadmin']
  },
  'course-details': {
    title: 'Course Details',
    subtitle: 'Detailed course overview and materials',
    roles: ['student', 'faculty', 'admin', 'superadmin']
  },
  'lms-home': {
    title: 'LMS Home',
    subtitle: 'Learning portal home overview',
    roles: ['student', 'faculty']
  },
  'lms-dashboard': {
    title: 'LMS Dashboard',
    subtitle: 'LMS engagement and content metrics',
    roles: ['student', 'faculty']
  },
  'lms-e-content': {
    title: 'LMS E-Content',
    subtitle: 'Digital learning content and resources',
    roles: ['student', 'faculty']
  },
  'lms-report-dashboard': {
    title: 'LMS Report Dashboard',
    subtitle: 'LMS reporting and completion analytics',
    roles: ['student', 'faculty', 'admin']
  },
  examination: {
    title: 'Examination',
    subtitle: 'Examination planning and overview',
    roles: ['student', 'faculty', 'admin', 'superadmin']
  },
  'examination-form': {
    title: 'Examination Form',
    subtitle: 'Submit your examination registration',
    roles: ['student']
  },
  'examination-rechecking': {
    title: 'Examination Rechecking',
    subtitle: 'Apply for answer-sheet rechecking',
    roles: ['student']
  },
  'back-paper-exam-form': {
    title: 'Back Paper Exam Form',
    subtitle: 'Apply for back paper examinations',
    roles: ['student']
  },
  'supplementary-exam-form': {
    title: 'Supplementary Exam Form',
    subtitle: 'Submit supplementary exam request',
    roles: ['student']
  },
  'fee-details': {
    title: 'Fee Details',
    subtitle: 'Detailed fee and transaction history',
    roles: ['student']
  },
  faculty: {
    title: 'Faculty Dashboard',
    subtitle: 'Faculty overview and action center',
    roles: ['faculty']
  },
  'attendance-management': {
    title: 'Attendance Management',
    subtitle: 'Mark and manage class attendance',
    roles: ['faculty', 'admin']
  },
  'marks-upload': {
    title: 'Marks Upload',
    subtitle: 'Upload assessment marks for courses',
    roles: ['faculty', 'admin']
  },
  'assignment-upload': {
    title: 'Assignment Upload',
    subtitle: 'Publish and update assignment tasks',
    roles: ['faculty']
  },
  notices: {
    title: 'Notices',
    subtitle: 'Create and distribute academic notices',
    roles: ['faculty', 'admin', 'superadmin']
  },
  'admin-dashboard': {
    title: 'Admin Dashboard',
    subtitle: 'Administrative performance and operations',
    roles: ['admin', 'superadmin']
  },
  'user-management': {
    title: 'User Management',
    subtitle: 'User lifecycle and access administration',
    roles: ['admin', 'superadmin']
  },
  'course-management': {
    title: 'Course Management',
    subtitle: 'Configure and maintain course catalog',
    roles: ['admin', 'superadmin']
  },
  'exam-management': {
    title: 'Exam Management',
    subtitle: 'Create and control examination schedules',
    roles: ['admin', 'superadmin']
  },
  'result-management': {
    title: 'Result Management',
    subtitle: 'Publish and revise result records',
    roles: ['admin', 'superadmin']
  },
  'timetable-management': {
    title: 'Timetable Management',
    subtitle: 'Manage timetable and room scheduling',
    roles: ['admin', 'superadmin']
  },
  'student-management': {
    title: 'Student Management',
    subtitle: 'Manage student lifecycle and access',
    roles: ['admin', 'superadmin']
  },
  'faculty-management': {
    title: 'Faculty Management',
    subtitle: 'Manage faculty profiles and permissions',
    roles: ['admin', 'superadmin']
  },
  'staff-management': {
    title: 'Staff Management',
    subtitle: 'Manage administrative staff accounts',
    roles: ['admin', 'superadmin']
  },
  'transactions-management': {
    title: 'Transactions Management',
    subtitle: 'Monitor transactions and reconciliation',
    roles: ['admin']
  },
  'placement-management': {
    title: 'Placement Management',
    subtitle: 'Run company drives and placements',
    roles: ['admin', 'superadmin']
  },
  'placement-statistics': {
    title: 'Placement Statistics',
    subtitle: 'Track placement conversion and outcomes',
    roles: ['admin', 'superadmin']
  },
  'scholarship-management': {
    title: 'Scholarship Management',
    subtitle: 'Create and manage scholarship programs',
    roles: ['admin', 'superadmin']
  },
  'scholarship-review': {
    title: 'Scholarship Review',
    subtitle: 'Review and decide scholarship applications',
    roles: ['admin', 'superadmin']
  },
  'communication-center': {
    title: 'Communication Center',
    subtitle: 'Manage institution-wide communications',
    roles: ['admin', 'superadmin']
  },
  announcements: {
    title: 'Announcements',
    subtitle: 'Publish and schedule announcements',
    roles: ['admin', 'superadmin']
  },
  'institutional-reports': {
    title: 'Institutional Reports',
    subtitle: 'Generate domain reports and exports',
    roles: ['admin', 'superadmin']
  },
  'roles-permissions': {
    title: 'Roles & Permissions',
    subtitle: 'Control role matrix and access policies',
    roles: ['admin', 'superadmin']
  },
  'backup-restore': {
    title: 'Backup & Restore',
    subtitle: 'Create and recover full system backups',
    roles: ['superadmin']
  },
  assignments: {
    title: 'Assignments',
    subtitle: 'Upload and evaluate assignments',
    roles: ['faculty', 'student']
  },
  users: {
    title: 'User Management',
    subtitle: 'Create and manage portal users',
    roles: ['admin', 'superadmin']
  },
  reports: {
    title: 'Reports',
    subtitle: 'Generate institutional reports',
    roles: ['admin', 'superadmin']
  },
  approvals: {
    title: 'Approvals',
    subtitle: 'Approve or reject pending requests',
    roles: ['admin', 'superadmin']
  },
  'system-logs': {
    title: 'System Logs',
    subtitle: 'Track administrative and system activity',
    roles: ['admin', 'superadmin']
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Advanced analytics and trends',
    roles: ['admin', 'superadmin']
  },
  settings: {
    title: 'System Settings',
    subtitle: 'Manage global system configuration',
    roles: ['superadmin']
  },
  audit: {
    title: 'Audit Logs',
    subtitle: 'Track security and system activities',
    roles: ['superadmin']
  },
  notifications: {
    title: 'Notifications',
    subtitle: 'Recent announcements and alerts',
    roles: ['student', 'faculty', 'admin', 'superadmin']
  }
};

export default async function RoleModulePage({ params }) {
  const { role, module } = await params;
  const config = moduleConfig[module];
  if (!config) return notFound();
  if (!config.roles.includes(role)) return notFound();

  return <ModulePage title={config.title} subtitle={config.subtitle} role={role} module={module} />;
}
