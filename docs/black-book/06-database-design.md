# 6. Database Design

## 6.1 Overview
The system uses MongoDB Atlas with Mongoose schemas to enforce structure, validation, and indexing. Collections map closely to academic and administrative entities, with explicit references to support relational queries in a NoSQL environment.

## 6.2 Core Collections and Schemas

### 6.2.1 User
Stores authentication and role data.

| Field | Type | Description |
|---|---|---|
| name | String | Full name of the user. |
| email | String | Unique email (indexed). |
| password | String | Hashed password. |
| role | String | Role (student, faculty, admin, superadmin). |
| permissions | [String] | Optional overrides for role permissions. |
| phone | String | Contact number. |
| avatar | String | Profile image URL. |
| department | String | Academic department. |
| semester | Number | Semester for student users. |
| isActive | Boolean | Account status. |
| refreshToken | String | Stored refresh token. |
| resetPasswordToken | String | Password reset token. |
| resetPasswordExpires | Date | Token expiry. |

Indexes: email, role.

### 6.2.2 Student
Stores student profile data linked to User.

| Field | Type | Description |
|---|---|---|
| userId | ObjectId | Reference to User. |
| name | String | Student name. |
| department | String | Academic department. |
| enrollmentNo | String | Unique enrollment number. |
| program | String | Program name. |
| semester | Number | Semester number. |
| cgpa | Number | CGPA value. |

Indexes: userId, enrollmentNo.

### 6.2.3 Faculty
Stores faculty-specific data linked to User.

| Field | Type | Description |
|---|---|---|
| userId | ObjectId | Reference to User. |
| employeeId | String | Unique employee identifier. |
| designation | String | Faculty designation. |
| specialization | String | Specialization area. |

Indexes: userId, employeeId.

### 6.2.4 Course
Represents a course or subject.

| Field | Type | Description |
|---|---|---|
| title | String | Course title. |
| code | String | Unique course code. |
| name | String | Course name (synced with title). |
| department | String | Department. |
| semester | Number | Semester. |
| credits | Number | Credit count. |
| faculty | ObjectId | Faculty user reference. |
| students | [ObjectId] | Student references. |
| schedule | String | Human-readable schedule. |
| room | String | Room identifier. |
| active | Boolean | Course status. |

Indexes: code, department, semester.

### 6.2.5 Enrollment
Maps students to courses with unique constraints.

| Field | Type | Description |
|---|---|---|
| student | ObjectId | Student reference. |
| course | ObjectId | Course reference. |
| studentId | ObjectId | Legacy student reference. |
| courseId | ObjectId | Legacy course reference. |
| facultyId | ObjectId | Faculty user reference. |

Indexes: (studentId, courseId), (student, course).

### 6.2.6 CourseStudent
Denormalized student records per course.

| Field | Type | Description |
|---|---|---|
| courseId | ObjectId | Course reference. |
| studentId | ObjectId | Student reference. |
| name | String | Student name. |
| email | String | Student email. |
| enrollmentNo | String | Enrollment number. |

Indexes: (courseId, studentId).

### 6.2.7 Attendance
Stores per-day attendance.

| Field | Type | Description |
|---|---|---|
| student | ObjectId | User reference. |
| course | ObjectId | Course reference. |
| faculty | ObjectId | Faculty user reference. |
| date | Date | Attendance date (normalized). |
| status | String | present or absent. |
| markedBy | ObjectId | User who marked attendance. |

Indexes: (student, course, date).

### 6.2.8 Timetable
Stores scheduled slots.

| Field | Type | Description |
|---|---|---|
| course | ObjectId | Course reference. |
| faculty | ObjectId | Faculty user reference. |
| day | String | Weekday. |
| startTime | String | HH:mm. |
| endTime | String | HH:mm. |
| duration | Number | Minutes. |
| room | String | Room identifier. |
| createdBy | ObjectId | Creator user. |
| updatedBy | ObjectId | Last updater. |

Indexes: (course, day, startTime, endTime, room), startTime.

### 6.2.9 Exam
Stores exam schedules.

| Field | Type | Description |
|---|---|---|
| courseId | ObjectId | Course reference. |
| name | String | Exam name. |
| date | Date | Exam date. |
| durationMinutes | Number | Duration in minutes. |
| room | String | Room. |
| maxMarks | Number | Maximum marks. |
| status | String | upcoming or completed. |

### 6.2.10 Result
Stores student results per exam or course.

| Field | Type | Description |
|---|---|---|
| student | ObjectId | Student reference. |
| course | ObjectId | Course reference. |
| studentId | ObjectId | Legacy reference. |
| courseId | ObjectId | Legacy reference. |
| examId | ObjectId | Exam reference. |
| examType | String | Exam type. |
| obtainedMarks | Number | Marks obtained. |
| totalMarks | Number | Total marks. |
| percentage | Number | Computed percentage. |
| grade | String | Grade letter. |
| approved | Boolean | Approval flag. |

Indexes: (studentId, courseId, examId), (student, course, examType).

### 6.2.11 Marks
Stores marks per exam type.

| Field | Type | Description |
|---|---|---|
| studentId | ObjectId | Student reference. |
| courseId | ObjectId | Course reference. |
| examType | String | Exam type. |
| obtained | Number | Marks obtained. |
| total | Number | Maximum marks. |

Indexes: (studentId, courseId, examType).

### 6.2.12 Assignment
Stores assignments and submissions.

| Field | Type | Description |
|---|---|---|
| courseId | ObjectId | Course reference. |
| title | String | Assignment title. |
| description | String | Details. |
| dueDate | Date | Due date. |
| uploadedBy | ObjectId | Uploader user. |
| fileUrl | String | File path. |
| submissionFile | String | Submission path. |
| status | String | pending, submitted, evaluated. |

### 6.2.13 CourseMaterial
Stores course materials.

| Field | Type | Description |
|---|---|---|
| courseId | ObjectId | Course reference. |
| title | String | Material title. |
| type | String | document, notes, video, link. |
| fileUrl | String | Material file. |
| uploadedBy | ObjectId | Uploader. |

### 6.2.14 Fee
Stores fee records.

| Field | Type | Description |
|---|---|---|
| studentId | ObjectId | Student reference. |
| total | Number | Total fee. |
| paid | Number | Paid amount. |
| due | Number | Remaining due. |
| feeType | String | Fee category. |
| semester | String | Semester label. |
| amount | Number | Fee amount. |
| dueDate | Date | Due date. |
| paidAt | Date | Payment timestamp. |
| status | String | paid, pending, overdue. |

### 6.2.15 Transaction
Stores financial transactions.

| Field | Type | Description |
|---|---|---|
| userId | ObjectId | User reference. |
| role | String | Role of payer. |
| type | String | fee, salary, refund. |
| amount | Number | Amount. |
| status | String | paid, pending, failed, refunded. |
| date | Date | Transaction date. |
| referenceId | ObjectId | Reference to fee/payroll. |

### 6.2.16 Payroll
Stores payroll details.

| Field | Type | Description |
|---|---|---|
| facultyId | ObjectId | Faculty reference. |
| month | String | Payroll month. |
| baseSalary | Number | Base pay. |
| bonuses | [Number] | Bonus values. |
| deductions | [Number] | Deductions. |
| netSalary | Number | Net pay. |
| status | String | paid or pending. |
| paidAt | Date | Payment timestamp. |

Indexes: (facultyId, month).

### 6.2.17 Placement
Stores placement drives.

| Field | Type | Description |
|---|---|---|
| company | String | Company name. |
| role | String | Job role. |
| packageLpa | Number | Salary package. |
| driveDate | Date | Drive date. |
| status | String | upcoming or completed. |
| offerCount | Number | Offers count. |
| createdBy | ObjectId | Creator. |

### 6.2.18 Application
Placement applications.

| Field | Type | Description |
|---|---|---|
| student | ObjectId | Student reference. |
| placement | ObjectId | Placement reference. |
| appliedAt | Date | Application date. |

Indexes: (student, placement).

### 6.2.19 Scholarship
Stores scholarship requests.

| Field | Type | Description |
|---|---|---|
| title | String | Scholarship title. |
| year | String | Academic year. |
| amount | Number | Scholarship amount. |
| criteria | String | Eligibility criteria. |
| status | String | pending, approved, rejected. |
| requestedBy | ObjectId | Requester user. |
| reviewedBy | ObjectId | Reviewer user. |

### 6.2.20 Approval
Generic approval tracking.

| Field | Type | Description |
|---|---|---|
| type | String | Approval type. |
| status | String | pending, approved, rejected. |
| title | String | Approval title. |
| details | String | Approval details. |
| entityId | ObjectId | Related entity. |
| requestedBy | ObjectId | Requesting user. |
| reviewedBy | ObjectId | Reviewing user. |
| reviewNote | String | Review notes. |

### 6.2.21 Notification
Persistent notifications for users.

| Field | Type | Description |
|---|---|---|
| userId | ObjectId | Target user. |
| type | String | Notification type. |
| role | String | Target role. |
| title | String | Notification title. |
| message | String | Notification message. |
| read | Boolean | Read status. |

Indexes: userId, createdAt.

### 6.2.22 AuditLog
Tracks administrative and system events.

| Field | Type | Description |
|---|---|---|
| userId | ObjectId | Actor user. |
| role | String | Actor role. |
| action | String | Action performed. |
| module | String | Module name. |
| metadata | Object | Additional context. |

### 6.2.23 ChatbotLog
Stores AI assistant interactions.

| Field | Type | Description |
|---|---|---|
| userId | ObjectId | User reference. |
| role | String | User role. |
| prompt | String | User input. |
| intent | String | Intent classification. |
| response | String | AI response. |

### 6.2.24 Role
Stores role definitions and permissions.

| Field | Type | Description |
|---|---|---|
| roleName | String | Role name. |
| name | String | Role name (canonical). |
| permissions | [String] | Permissions list. |

## 6.3 Relationships

- User to Student: One-to-one via userId.
- User to Faculty: One-to-one via userId.
- Course to Enrollment: One-to-many (course has many enrollments).
- Student to Enrollment: One-to-many.
- Course to Assignment and CourseMaterial: One-to-many.
- Course to Timetable: One-to-many.
- Placement to Application: One-to-many.
- User to Notification and AuditLog: One-to-many.

## 6.4 Indexing Strategy
Indexes are created for high-traffic queries:

- User and role indexes for authentication and RBAC.
- courseId, studentId, and date indexes for attendance and results.
- startTime and day indexes for timetable queries.
- status indexes for fees, transactions, and approvals.

This design ensures efficient queries while maintaining schema flexibility.
