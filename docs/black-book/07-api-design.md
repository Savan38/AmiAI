# 7. API Design (Detailed)

## 7.1 API Conventions

### Base URL
All REST endpoints are exposed under a base path (commonly `/api`). In this documentation, endpoints are shown relative to `/api`.

### Response Envelope
Most responses follow a consistent envelope:

- success: boolean
- data: payload object or array
- message: optional message
- error/details: optional error information

### Authentication
Protected routes require a bearer access token in the Authorization header:

`Authorization: Bearer <accessToken>`

## 7.2 Authentication APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| POST | /auth/login | { email, password } | { success, data: { accessToken, refreshToken, user } } | Authenticate user and issue tokens. |
| POST | /auth/register | { name, email, password, role } | { success, data: user } | Register user. |
| POST | /auth/refresh | { refreshToken } | { success, data: { accessToken } } | Issue new access token. |
| POST | /auth/forgot-password | { email } | { success, message } | Send password reset email. |
| POST | /auth/reset-password | { token, password } | { success, message } | Reset password. |
| POST | /auth/logout | {} | { success, message } | Invalidate refresh token. |

## 7.3 User APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| GET | /users | - | { success, data: users[] } | List users (admin/superadmin). |
| POST | /users | { name, email, role, password } | { success, data: user } | Create user. |
| GET | /users/:id | - | { success, data: user } | Get user by ID. |
| PUT | /users/:id | { ...fields } | { success, data: user } | Update user. |
| DELETE | /users/:id | - | { success, message } | Delete user (superadmin). |

## 7.4 Course APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| GET | /courses/enrolled | - | { success, data: courses[] } | List enrolled courses (student). |
| GET | /courses | - | { success, data: courses[] } | List courses. |
| POST | /courses | { title, code, department, semester, credits } | { success, data: course } | Create course (admin). |
| GET | /courses/:id | - | { success, data: course } | Get course by ID. |
| PUT | /courses/:id | { ...fields } | { success, data: course } | Update course (faculty/admin). |
| DELETE | /courses/:id | - | { success, message } | Delete course (superadmin). |
| POST | /courses/:id/assignments | { title, description, dueDate, file } | { success, data: assignment } | Create assignment (faculty/admin). |
| GET | /courses/:id/assignments | - | { success, data: assignments[] } | Get assignments. |
| POST | /courses/:id/materials | { title, type, file } | { success, data: material } | Create material. |
| GET | /courses/:id/materials | - | { success, data: materials[] } | Get materials. |

## 7.5 Attendance APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| POST | /attendance/mark | { courseId, studentId, date, status } | { success, data } | Mark attendance (faculty/admin). |
| GET | /attendance/me | - | { success, data } | Get student attendance. |
| GET | /attendance | - | { success, data: attendance[] } | List attendance (admin). |
| POST | /attendance | { student, course, date, status } | { success, data } | Create attendance record. |
| GET | /attendance/summary/all | - | { success, data } | Summary metrics. |
| GET | /attendance/:id | - | { success, data } | Get attendance record. |
| PUT | /attendance/:id | { status } | { success, data } | Update attendance. |
| DELETE | /attendance/:id | - | { success, message } | Remove attendance. |

## 7.6 Exam APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| GET | /exams | - | { success, data: exams[] } | List exams. |
| POST | /exams | { courseId, name, date, durationMinutes, room, maxMarks } | { success, data: exam } | Create exam. |
| GET | /exams/:id | - | { success, data: exam } | Get exam by ID. |
| PUT | /exams/:id | { ...fields } | { success, data: exam } | Update exam. |
| DELETE | /exams/:id | - | { success, message } | Delete exam. |

## 7.7 Result APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| POST | /results/upload | { courseId, examType, file } | { success, data } | Bulk upload results. |
| GET | /results/me | - | { success, data: results[] } | Student results. |
| GET | /results | - | { success, data: results[] } | List results. |
| POST | /results | { studentId, courseId, examType, marks, totalMarks } | { success, data: result } | Create result. |
| GET | /results/:id | - | { success, data: result } | Get result by ID. |
| PUT | /results/:id | { ...fields } | { success, data: result } | Update result. |
| DELETE | /results/:id | - | { success, message } | Delete result. |

## 7.8 Fee APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| GET | /fees/my | - | { success, data: fees[] } | Student fee list. |
| GET | /fees/my/:id | - | { success, data: fee } | Student fee details. |
| POST | /fees/pay | { feeId, amount } | { success, data } | Student payment. |
| POST | /fees/create | { studentId, feeType, amount, dueDate } | { success, data } | Create fee (admin). |
| GET | /fees/me | - | { success, data: fees[] } | Student fees (sync). |
| GET | /fees | - | { success, data: fees[] } | List fees (admin). |
| POST | /fees | { ...fields } | { success, data: fee } | Create fee record. |
| GET | /fees/:id | - | { success, data: fee } | Get fee by ID. |
| PUT | /fees/:id | { ...fields } | { success, data: fee } | Update fee. |
| PUT | /fees/:id/pay | { paidAmount } | { success, data } | Mark fee paid. |
| DELETE | /fees/:id | - | { success, message } | Remove fee. |

## 7.9 Payroll APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| GET | /payroll/my | - | { success, data: payroll[] } | Faculty payroll records. |

## 7.10 Notification APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| GET | /notifications | - | { success, data: notifications[] } | List notifications. |
| POST | /notifications | { title, message, type } | { success, data: notification } | Create notification. |
| GET | /notifications/:id | - | { success, data: notification } | Get notification. |
| PUT | /notifications/:id | { ...fields } | { success, data } | Update notification. |
| PUT | /notifications/:id/read | - | { success, data } | Mark notification as read. |
| DELETE | /notifications/:id | - | { success, message } | Remove notification. |

## 7.11 Chatbot APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| POST | /chatbot/message | { message, role, userId, history } | { success, reply } | Chat with AI assistant. |
| POST | /chatbot/chat | { message, role, userId, history } | { success, reply } | Alternate chat endpoint. |
| POST | /ai/chat | { message, role, userId, history } | { success, reply } | AI chat alias. |
| POST | /chat | { message, role, userId, history } | { success, reply } | Unified chat endpoint. |

## 7.12 Assignment APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| GET | /assignments | - | { success, data: assignments[] } | List assignments. |
| POST | /assignments | { courseId, title, dueDate, file } | { success, data: assignment } | Create assignment. |
| GET | /assignments/:id | - | { success, data } | Get assignment. |
| PUT | /assignments/:id | { ...fields } | { success, data } | Update assignment. |
| PUT | /assignments/:id/submit | { file } | { success, data } | Submit assignment (student). |
| DELETE | /assignments/:id | - | { success, message } | Remove assignment. |

## 7.13 Report APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| GET | /reports/analytics | - | { success, data } | System analytics (admin). |

## 7.14 Audit APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| GET | /audit | - | { success, data: logs[] } | List audit logs. |
| POST | /audit | { action, module, metadata } | { success, data } | Create audit record. |
| GET | /audit/:id | - | { success, data } | Get audit entry. |
| PUT | /audit/:id | { ...fields } | { success, data } | Update audit entry. |
| DELETE | /audit/:id | - | { success, message } | Remove audit entry. |

## 7.15 Placement APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| GET | /placements | - | { success, data: placements[] } | List placements. |
| POST | /placements/apply | { placementId } | { success, data } | Student applies to placement. |
| GET | /placements/my-applications | - | { success, data: applications[] } | Student applications. |
| GET | /placements/:placementId/applications | - | { success, data: applications[] } | View applications (faculty/admin). |

## 7.16 Student Role APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| POST | /student/register | { userId, department, semester } | { success, data } | Register student. |
| GET | /student/dashboard | - | { success, data } | Student dashboard summary. |
| GET | /student/enrolled-courses | - | { success, data } | List enrolled courses. |
| GET | /student/courses | - | { success, data } | Student courses. |
| GET | /student/fees | - | { success, data } | Student fees. |
| GET | /student/attendance | - | { success, data } | Student attendance. |
| GET | /student/exams | - | { success, data } | Student exams. |
| GET | /student/results | - | { success, data } | Student results. |
| GET | /student/timetable | - | { success, data } | Student timetable. |

## 7.17 Faculty Role APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| POST | /faculty/register | { userId, employeeId, designation } | { success, data } | Register faculty. |
| GET | /faculty/courses | - | { success, data } | Faculty courses. |
| GET | /faculty/dashboard | - | { success, data } | Faculty dashboard. |
| GET | /faculty/payroll/my | - | { success, data } | Faculty payroll. |
| GET | /faculty/search | { q } | { success, data } | Global search. |
| GET | /faculty/course/:id/students | - | { success, data } | Course students. |
| GET | /faculty/students | - | { success, data } | List students. |
| POST | /faculty/course/:id/add-student | { studentId } | { success, data } | Add student to course. |
| DELETE | /faculty/course/:courseId/remove-student/:studentId | - | { success, message } | Remove student. |
| PUT | /faculty/course/:id/schedule | { schedule, room } | { success, data } | Update course schedule. |
| POST | /faculty/material/upload | { courseId, file } | { success, data } | Upload material. |
| GET | /faculty/material/:courseId | - | { success, data } | List materials. |
| DELETE | /faculty/material/:id | - | { success, message } | Delete material. |
| POST | /faculty/attendance | { courseId, date, rows } | { success, data } | Mark attendance. |
| GET | /faculty/attendance | - | { success, data } | Faculty attendance. |
| GET | /faculty/attendance/:courseId | - | { success, data } | Attendance by course. |
| GET | /faculty/timetable | - | { success, data } | Faculty timetable. |
| PUT | /faculty/timetable/:id | { day, startTime, duration, room } | { success, data } | Update timetable slot. |
| POST | /faculty/assignment/create | { courseId, title, file } | { success, data } | Create assignment. |
| GET | /faculty/assignment/:courseId | - | { success, data } | List assignments. |
| DELETE | /faculty/assignment/:id | - | { success, message } | Delete assignment. |
| POST | /faculty/marks/add | { studentId, courseId, examType, obtained, total } | { success, data } | Add marks. |
| PUT | /faculty/marks/update | { ...fields } | { success, data } | Update marks. |
| GET | /faculty/marks/:courseId | - | { success, data } | List marks. |
| POST | /faculty/results | { ...fields } | { success, data } | Create result. |
| GET | /faculty/results | - | { success, data } | List results. |
| PUT | /faculty/results/:id | { ...fields } | { success, data } | Update result. |
| DELETE | /faculty/results/:id | - | { success, message } | Delete result. |
| POST | /faculty/exam/create | { ...fields } | { success, data } | Create exam. |
| PUT | /faculty/exam/update | { ...fields } | { success, data } | Update exam. |
| DELETE | /faculty/exam/delete | { examId } | { success, message } | Delete exam. |
| GET | /faculty/exams | - | { success, data } | Faculty exams. |
| POST | /faculty/notification/send | { title, message, role } | { success, data } | Send notification. |
| GET | /faculty/notifications | - | { success, data } | Faculty notifications. |

## 7.18 Admin Role APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| POST | /admin/register | { name, email, password } | { success, data } | Register admin (superadmin). |
| GET | /admin/users | - | { success, data } | List users (admin). |
| GET | /admin/dashboard | - | { success, data } | Admin dashboard. |
| GET | /admin/rbac/matrix | - | { success, data } | Permission matrix. |
| GET | /admin/users/all | - | { success, data } | User list. |
| GET | /admin/students | - | { success, data } | List students. |
| POST | /admin/student | { userId, department, semester } | { success, data } | Create student. |
| GET | /admin/users/:id/profile | - | { success, data } | User profile. |
| PUT | /admin/users/:id/role-permissions | { permissions[] } | { success, data } | Update permissions. |
| GET | /admin/approvals | - | { success, data } | List approvals. |
| PUT | /admin/approvals/:id | { status, reviewNote } | { success, data } | Decide approval. |
| GET | /admin/courses | - | { success, data } | List courses. |
| POST | /admin/course | { ...fields } | { success, data } | Create course. |
| PUT | /admin/course/:id | { ...fields } | { success, data } | Update course. |
| DELETE | /admin/course/:id | - | { success, message } | Delete course. |
| POST | /admin/course/:id/enroll | { studentId } | { success, data } | Enroll student. |
| DELETE | /admin/course/:courseId/enroll/:studentId | - | { success, message } | Remove enrollment. |
| POST | /admin/timetable | { courseId, facultyId, day, startTime, duration, room } | { success, data } | Create timetable slot. |
| GET | /admin/timetable | - | { success, data } | List timetable. |
| PUT | /admin/timetable/:id | { ...fields } | { success, data } | Update timetable slot. |
| DELETE | /admin/timetable/:id | - | { success, message } | Delete timetable slot. |
| GET | /admin/attendance | - | { success, data } | List attendance. |
| PUT | /admin/attendance/:id | { status } | { success, data } | Update attendance. |
| POST | /admin/attendance/bulk | { rows[] } | { success, data } | Bulk upsert attendance. |
| GET | /admin/exams | - | { success, data } | List exams. |
| POST | /admin/exam | { ...fields } | { success, data } | Create exam. |
| PUT | /admin/exam/:id | { ...fields } | { success, data } | Update exam. |
| DELETE | /admin/exam/:id | - | { success, message } | Delete exam. |
| POST | /admin/result | { ...fields } | { success, data } | Upsert result. |
| POST | /admin/results/bulk | { rows[] } | { success, data } | Bulk results. |
| GET | /admin/finance/overview | - | { success, data } | Finance overview. |
| GET | /admin/fees | - | { success, data } | Fees list. |
| POST | /admin/fees | { ...fields } | { success, data } | Create fee. |
| PATCH | /admin/fees/:id/pay | { paidAmount } | { success, data } | Mark fee paid. |
| PUT | /admin/fees/:id/mark-paid | { paidAmount } | { success, data } | Mark fee paid. |
| PATCH | /admin/fees/:id/late-fine | { fine } | { success, data } | Apply late fine. |
| GET | /admin/transactions | - | { success, data } | Transactions list. |
| POST | /admin/payroll | { ...fields } | { success, data } | Create payroll. |
| GET | /admin/placements | - | { success, data } | List placements. |
| POST | /admin/placement | { ...fields } | { success, data } | Create placement. |
| PUT | /admin/placement/:id | { ...fields } | { success, data } | Update placement. |
| DELETE | /admin/placement/:id | - | { success, message } | Delete placement. |
| GET | /admin/scholarships | - | { success, data } | Scholarships list. |
| POST | /admin/scholarship | { ...fields } | { success, data } | Create scholarship. |
| PUT | /admin/scholarship/:id/review | { status, reviewNote } | { success, data } | Review scholarship. |
| POST | /admin/notification | { title, message, role } | { success, data } | Send notification. |
| GET | /admin/notifications | - | { success, data } | List notifications. |
| GET | /admin/reports | - | { success, data } | Generate reports. |
| GET | /admin/logs | - | { success, data } | System logs. |
| GET | /admin/system/backup | - | { success, data } | Create backup. |
| POST | /admin/system/restore | { backupId } | { success, data } | Restore backup. |

## 7.19 Superadmin Role APIs

| Method | Endpoint | Request Body | Response | Purpose |
|---|---|---|---|---|
| GET | /superadmin/system | - | { success, data } | System stats. |
| GET | /superadmin/analytics/revenue | - | { success, data } | Revenue analytics. |
| GET | /superadmin/analytics/departments | - | { success, data } | Department revenue. |
| GET | /superadmin/analytics/kpis | - | { success, data } | KPI analytics. |

This API design ensures a consistent, role-aware interface across modules while supporting both CRUD operations and advanced workflows.
