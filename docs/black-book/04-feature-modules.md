# 4. Feature Modules (Detailed)

This chapter describes each functional module, its purpose, core features, UI behavior, data flow, and backend logic. The descriptions are based on the implemented routes, models, and frontend components.

## 4.1 Dashboard Module

### Purpose
Provide a consolidated overview of key metrics and actionable items for each role.

### Features
- Role-based dashboard views for students, faculty, admin, and superadmin.
- Summaries of attendance, results, notifications, and academic progress.
- Quick access cards for frequently used modules.

### Data Flow
1. The user navigates to the dashboard route for their role.
2. The frontend loads dashboard widgets and triggers API calls.
3. The backend retrieves data from multiple collections (e.g., attendance, results, notifications).
4. Aggregated metrics are returned to the client and rendered as cards and panels.

### UI Behavior
- The dashboard is composed of reusable card components.
- Each role sees a tailored layout and summary metrics.
- Notifications and alerts are displayed in widgets.

### Backend Logic
- Role-specific controllers (student, faculty, admin) compute dashboard data.
- Queries are optimized using indexed fields (studentId, courseId, date).
- Data is normalized and returned in a unified response envelope.

## 4.2 Courses / LMS Module

### Purpose
Manage courses, materials, and assignments across roles.

### Features
- Admins create and manage courses.
- Faculty upload materials and assignments.
- Students view enrolled courses and resources.

### Data Flow
1. Courses are stored in the Course collection.
2. Enrollment maps students to courses via Enrollment and CourseStudent.
3. Materials and assignments reference courseId and uploadedBy.
4. Students access LMS content using course-specific endpoints.

### UI Behavior
- Course cards show title, code, credits, and faculty.
- Materials and assignments appear inside course panels.
- Upload UI uses file inputs with server-side validation.

### Backend Logic
- /api/courses endpoints support CRUD operations.
- /api/courses/:id/materials and /assignments handle file uploads.
- Role middleware enforces write access for faculty and admin.

## 4.3 Attendance System

### Purpose
Record and analyze student attendance at the class level.

### Features
- Faculty mark attendance for each class session.
- Students view personal attendance summaries.
- Admins can review or update attendance records.

### Data Flow
1. Attendance records are stored with student, course, faculty, date, and status.
2. Each attendance entry is unique per student-course-date.
3. Summary endpoints aggregate attendance percentages.

### UI Behavior
- Attendance panels show status per session.
- Faculty see class-level rosters with present/absent toggles.
- Students see attendance percentages and historical records.

### Backend Logic
- /api/attendance/mark and /api/faculty/attendance endpoints write entries.
- Validation ensures no duplicate records for the same date.
- Summary endpoints aggregate counts for dashboard display.

## 4.4 Timetable System

### Purpose
Manage class scheduling with conflict validation for rooms and faculty.

### Features
- Admins create and update timetable slots.
- Faculty view and update assigned slots.
- Students view weekly timetable by enrolled courses.

### Data Flow
1. Timetable entries store day, startTime, endTime, duration, course, and faculty.
2. Conflict checks prevent overlapping rooms and faculty schedules.
3. Students fetch timetable based on course enrollment.

### UI Behavior
- Timetable views show weekly schedules grouped by day.
- Admin modal uses start time + duration to auto-calculate end time.
- Conflict errors are surfaced before submission.

### Backend Logic
- Timetable service validates time windows and working hours.
- End time is derived from start time and duration.
- Overlap checks use range queries with startTime and endTime.

## 4.5 Examination System

### Purpose
Schedule exams and publish exam information.

### Features
- Faculty and admin create exam entries.
- Students view exam schedules by course.
- Exam status indicates upcoming or completed.

### Data Flow
1. Exam entries store courseId, date, durationMinutes, room, and maxMarks.
2. Students fetch exam data by role endpoints.
3. Results link to examId when available.

### UI Behavior
- Exam panels list upcoming exams with dates and rooms.
- Faculty can add or update exam details.

### Backend Logic
- /api/exams and role-based exam endpoints enforce write permissions.
- Validation ensures valid dates and minimum duration.

## 4.6 Result Management

### Purpose
Record and publish student performance data.

### Features
- Faculty upload or update marks and results.
- Students access results by course and exam.
- Admins can bulk upload results.

### Data Flow
1. Result documents store student, course, examType, marks, and grade.
2. Results are indexed by studentId, courseId, and examId.
3. Percentage calculation is synchronized in pre-validate hooks.

### UI Behavior
- Results tables show subject-wise grades and percentage.
- Filters allow viewing by exam or course.

### Backend Logic
- /api/results and /api/faculty/results handle CRUD operations.
- Sync controllers ensure consistent data between exam and result records.

## 4.7 Fee Management

### Purpose
Track student fees, payments, and transactions.

### Features
- Admins create and manage fee records.
- Students view dues and pay fees.
- Transactions are recorded for auditability.

### Data Flow
1. Fee documents store total, paid, due, and status.
2. Transaction records store type, amount, status, and referenceId.
3. Student payment updates fee and creates a transaction entry.

### UI Behavior
- Fee dashboard shows paid, pending, and overdue items.
- Payment actions are accessible from the student portal.

### Backend Logic
- /api/fees endpoints handle CRUD operations.
- financeRoleController manages student and admin fee workflows.

## 4.8 Placement System

### Purpose
Manage placement drives and student applications.

### Features
- Admins create placement drives.
- Students apply for placements.
- Faculty and admin view applications.

### Data Flow
1. Placement documents store company, role, package, and drive date.
2. Application documents map students to placement drives.
3. Duplicate applications are prevented by unique indexes.

### UI Behavior
- Placement boards list opportunities with apply actions.
- Applications are tracked in student dashboards.

### Backend Logic
- /api/placements endpoints handle listing and applying.
- Access control ensures only students can apply.

## 4.9 Notification System

### Purpose
Provide real-time and persistent notifications across roles.

### Features
- Server emits notifications via Socket.io.
- Notifications stored in MongoDB for history.
- Role-based notifications and unread counts.

### Data Flow
1. Backend triggers createNotification or sendNotification events.
2. Socket.io emits notifications to user or role channels.
3. Clients update toast messages and persistent lists.

### UI Behavior
- Toasts appear on real-time events.
- Notifications page displays unread and read items.

### Backend Logic
- notificationEmitter handles standardized event templates.
- Notification model stores title, message, type, and read status.

## 4.10 Chatbot System

### Purpose
Provide role-based AI assistance for academic and administrative queries.

### Features
- Role-aware responses for students, faculty, and admins.
- Contextual responses using real data.
- Chat logs stored for audit and improvement.

### Data Flow
1. User sends message to chatbot endpoint.
2. Backend resolves intent and role prompt.
3. AI service queries data and generates responses.
4. Chat logs are stored in ChatbotLog.

### UI Behavior
- Floating chatbot widget with quick prompts.
- Message history with markdown rendering.

### Backend Logic
- aiChatService builds role prompts and tool calls.
- Chatbot logs capture intent and response.

Each module is tightly integrated through shared authentication, unified data models, and a consistent UI system.
