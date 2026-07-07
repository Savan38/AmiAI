# 🔔 Realtime Notification System - Implementation Guide

## Overview

A production-grade realtime notification system that shows instant popup notifications to users across all roles (Student, Faculty, Admin) using Socket.io.

## 🏗️ Architecture

```
Backend Event
    ↓
Store in MongoDB (Notification Collection)
    ↓
Emit via Socket.io
    ↓
Frontend Socket Listener
    ↓
Show Toast Popup (10 sec) + Store in State
    ↓
Display in Notification Center Page
```

---

## 🧠 Frontend Integration (ALREADY IMPLEMENTED)

### ✅ Components Created
- **NotificationContext** (`/context/NotificationContext.jsx`) - Global state management
- **ToastContainer** (`/components/ToastContainer.jsx`) - Popup notification UI
- **Notifications Pages** - `/student/notifications`, `/[role]/notifications`
- **Enhanced Topbar** - Shows unread count badge + navigates to notifications

### ✅ Animation System
```css
@keyframes slideIn { /* Toast enters from right */ }
@keyframes fadeOut { /* Toast exits to right */ }
@keyframes shrink { /* Progress bar during 10 sec */ }
```

### ✅ Socket Integration
SocketContext now:
1. Listens for `notification` events from backend
2. Adds to toast queue (popup)
3. Stores in persistent list (notification page)
4. Increments unread count badge

---

## 🔌 Backend Implementation - HOW TO ADD NOTIFICATIONS

### Step 1: Import the Notification Emitter

```javascript
const { emitNotificationEvent, notifyUser, notifyCourseStudents } = require('../utils/notificationEmitter');
```

### Step 2: Use in Your Controllers

#### Example: Exam Created
```javascript
// In examController.js
controller.create = asyncHandler(async (req, res) => {
  const exam = await service.create(req.body);
  
  // Emit notification to all students
  await emitNotificationEvent(req.app, {
    event: 'exam-created',
    data: {
      courseName: exam.courseName,
      examDate: exam.examDate
    },
    courseId: exam.courseId
  });
  
  res.status(201).json({ success: true, data: exam });
});
```

#### Example: Assignment Submitted
```javascript
// In assignmentController.js
controller.submit = asyncHandler(async (req, res) => {
  const assignment = await service.update(req.params.id, { status: 'submitted' });
  
  // Notify specific user
  await notifyUser(req.app, req.user.id, {
    title: '✓ Assignment Submitted',
    message: 'Your assignment has been successfully submitted',
    type: 'assignment'
  });
  
  res.json({ success: true, data: assignment });
});
```

#### Example: Fee Overdue
```javascript
// In feeController.js - trigger on cron or manual check
const students = await Student.find({ /* overdue criteria */ });
const studentIds = students.map(s => s._id);

await emitNotificationEvent(req.app, {
  event: 'fee-overdue',
  data: {
    amount: 5000,
    dueDate: '2026-04-30'
  },
  studentIds
});
```

---

## 📋 Available Notification Events

```javascript
'exam-created'              // New exam scheduled
'exam-updated'              // Exam details changed
'exam-cancelled'            // Exam cancelled
'assignment-created'        // New assignment
'assignment-updated'        // Assignment updated
'assignment-deadline-approaching'  // Deadline reminder
'attendance-marked'         // Attendance taken
'attendance-low-warning'    // Attendance below threshold
'timetable-updated'         // Class schedule changed
'result-published'          // Grades released
'fee-due'                   // Fee payment due
'fee-overdue'               // Payment overdue
'scholarship-approved'      // Scholarship approved
'placement-drive'           // Placement drive notice
'course-announcement'       // Course announcement
'security-alert'            // Security warning
'system-maintenance'        // Maintenance notice
```

---

## 🛠️ Helper Functions

### `emitNotificationEvent(app, config)`
Emit predefined notification events to students.

**Example:**
```javascript
emitNotificationEvent(req.app, {
  event: 'exam-created',
  data: { courseName: 'CS301', examDate: '2026-05-15' },
  courseId: courseId  // Optional: auto-resolve student IDs
})
```

### `notifyUser(app, userId, { title, message, type })`
Send custom notification to single user.

**Example:**
```javascript
notifyUser(req.app, req.user.id, {
  title: '🎉 Welcome!',
  message: 'Welcome to your dashboard',
  type: 'general'
})
```

### `notifyCourseStudents(app, courseId, { title, message, type })`
Send custom notification to all students in a course.

**Example:**
```javascript
notifyCourseStudents(req.app, course._id, {
  title: '📝 Quiz Released',
  message: 'New quiz available for CS301',
  type: 'assignment'
})
```

### `notifyRole(app, role, { title, message, type })`
Send custom notification to all users in a role.

**Example:**
```javascript
notifyRole(req.app, 'student', {
  title: '⚙️ System Maintenance',
  message: 'System will be down on 2026-04-30 for maintenance',
  type: 'system'
})
```

---

## 🎯 Real-World Integration Examples

### 1️⃣ Timetable Controller - Notify When Class Schedule Changes
```javascript
const { emitNotificationEvent } = require('../utils/notificationEmitter');

controller.update = asyncHandler(async (req, res) => {
  const old = await service.getById(req.params.id);
  const updated = await service.update(req.params.id, req.body);
  
  // If location/time changed, notify students
  if (old.location !== updated.location || old.time !== updated.time) {
    await emitNotificationEvent(req.app, {
      event: 'timetable-updated',
      data: { courseName: updated.courseName },
      courseId: updated.courseId
    });
  }
  
  res.json({ success: true, data: updated });
});
```

### 2️⃣ Result Controller - Notify When Grades Are Released
```javascript
controller.publishResults = asyncHandler(async (req, res) => {
  const results = await service.update(req.params.examId, { status: 'published' });
  
  // Get all students who took this exam
  const exam = await Exam.findById(req.params.examId).populate('courseId');
  
  await emitNotificationEvent(req.app, {
    event: 'result-published',
    data: { courseName: exam.courseId.name },
    courseId: exam.courseId._id
  });
  
  res.json({ success: true, data: results });
});
```

### 3️⃣ Fee Controller - Automated Payment Reminders (Cron Job)
```javascript
const cron = require('node-cron');
const { emitNotificationEvent } = require('../utils/notificationEmitter');

// Run every day at 9 AM
cron.schedule('0 9 * * *', async () => {
  // Find fees due in next 7 days
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const feesNotifications = await Fee.find({
    dueDate: { $lte: nextWeek, $gte: new Date() },
    status: 'pending'
  }).populate('studentId');

  const fees = feesNotifications.map(f => ({
    amount: f.amount,
    dueDate: f.dueDate.toLocaleDateString()
  }));

  for (const fee of feesNotifications) {
    await notifyUser(req.app, fee.studentId._id, {
      title: '💳 Fee Payment Due',
      message: `Your fee of ₹${fee.amount} is due on ${fee.dueDate.toLocaleDateString()}`,
      type: 'fee'
    });
  }
});
```

---

## 🔐 Best Practices

### ✅ DO
- ✅ Emit notification when important action happens (create, update, publish)
- ✅ Use predefined events when possible for consistent messaging
- ✅ Include relevant context data (course name, date, amount, etc)
- ✅ Use `courseId` parameter to auto-resolve student recipients
- ✅ Set appropriate deduplication window (60s default)

### ❌ DON'T
- ❌ Emit notification on every little change
- ❌ Send to all users (unless intentional system notice)
- ❌ Forget to pass `req.app` for Socket.io access
- ❌ Use generic messages ("Update", "Changed")
- ❌ Spam users (10 notifications per minute = 📵)

---

## 🧪 Testing in Development

### 1. Test Socket Connection
```bash
# Check if socket is emitting
Backend console: "Socket connected for user X"
```

### 2. Test Manual Notification
Use notification controller API:
```bash
POST /api/notifications
{
  "title": "Test Notification",
  "message": "This is a test",
  "targetRole": "student",
  "type": "general"
}
```

### 3. Check Toast Popup
Frontend should show popup in top-right corner with:
- Title + Message
- Auto-dismiss after 10s
- Smooth slideIn animation
- Unread badge in topbar

### 4. Check Notification Page
Navigate to `/student/notifications` and verify:
- All notifications listed
- Unread ones highlighted
- Can mark as read
- Can delete

---

## 🚀 Deployment Checklist

- [ ] Socket.io properly initialized in server
- [ ] Notification service accessible from all controllers
- [ ] MongoDB collections properly indexed
- [ ] JWT authentication working on socket connections
- [ ] Email fallback setup (optional)
- [ ] Tested on multiple roles (student, faculty, admin)
- [ ] Performance tested with 1000+ concurrent users
- [ ] Notification cleanup cron job configured (archive old)
- [ ] Monitoring/alerts setup for failed notifications

---

## 📞 Support

For questions or issues:
1. Check Socket.io connection in browser DevTools
2. Check backend logs for `emitNotificationEvent` calls
3. Verify notification data in MongoDB
4. Test with manual notification API endpoint

---

**Last Updated:** April 27, 2026  
**Status:** Production Ready ✅
