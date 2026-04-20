export const statsByRole = {
  student: [
    { label: 'CGPA', value: '8.42' },
    { label: 'Attendance', value: '79%' },
    { label: 'Courses', value: '6' },
    { label: 'Pending Assignments', value: '3' },
    { label: 'Upcoming Exams', value: '4' },
    { label: 'Fees Due', value: 'Rs 1,28,000' }
  ],
  faculty: [
    { label: 'Total Students', value: '180' },
    { label: 'Courses', value: '3' },
    { label: 'Pending Evaluations', value: '12' },
    { label: 'Classes Today', value: '2' },
    { label: 'Avg Attendance', value: '76%' }
  ],
  admin: [
    { label: 'Total Students', value: '2450' },
    { label: 'Faculty', value: '185' },
    { label: 'Courses', value: '320' },
    { label: 'Pending Approvals', value: '15' },
    { label: 'Revenue', value: 'Rs 1.56 Cr' },
    { label: 'Fee Defaulters', value: '28' }
  ],
  superadmin: [
    { label: 'System Health', value: '99.95%' },
    { label: 'Active Users', value: '2132' },
    { label: 'Security Alerts', value: '2' },
    { label: 'Audit Events', value: '324' },
    { label: 'API Uptime', value: '99.9%' },
    { label: 'Queue Backlog', value: '7' }
  ]
};

export const notifications = [
  { title: 'Mid-Semester Exams Schedule Released', type: 'exam', at: '2 hours ago' },
  { title: 'Assignment Deadline Extended', type: 'assignment', at: '5 hours ago' },
  { title: 'Fee Payment Reminder', type: 'fee', at: '1 day ago' }
];
