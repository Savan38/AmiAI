const express = require('express');

const adminController = require('../controllers/admin.controller');
const adminControlController = require('../controllers/adminControlController');
const financeRoleController = require('../controllers/financeRoleController');
const { verifyToken, authorizeRoles } = require('../middleware/auth.middleware');
const { authorizePermission } = require('../middleware/permission.middleware');

const router = express.Router();

router.post('/register', verifyToken, authorizeRoles('superadmin'), adminController.registerAdmin);
router.get('/users', verifyToken, authorizeRoles('admin'), adminController.getAllUsers);

router.get('/dashboard', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('users.read'), adminControlController.getDashboard);

router.get('/rbac/matrix', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('users.read'), adminControlController.getPermissionMatrix);
router.get('/users/all', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('users.read'), adminControlController.getUsers);
router.get('/students', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.listStudents);
router.post('/student', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.createStudentByAdmin);
router.get('/users/:id/profile', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('users.read'), adminControlController.getUserProfile);
router.put('/users/:id/role-permissions', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('users.write'), adminControlController.updateUserRolePermissions);

router.get('/approvals', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('approvals.write'), adminControlController.listApprovals);
router.put('/approvals/:id', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('approvals.write'), adminControlController.decideApproval);

router.get('/courses', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.listCourses);
router.get('/course/:courseId/students', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.getCourseStudents);
router.get('/course/:courseId/available-students', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.getAvailableStudentsByCourse);
router.post('/course', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.createCourse);
router.put('/course/:id', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.updateCourse);
router.delete('/course/:id', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.deleteCourse);
router.post('/course/:id/enroll', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.enrollStudent);
router.delete('/course/:courseId/enroll/:studentId', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.removeEnrollment);

router.post('/timetable', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.createTimetableSlot);
router.get('/timetable', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.listTimetableSlots);
router.put('/timetable/:id', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.updateTimetableSlot);
router.delete('/timetable/:id', verifyToken, authorizeRoles('admin', 'superadmin'), adminControlController.deleteTimetableSlot);

router.get('/attendance', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('attendance.write'), adminControlController.listAttendance);
router.put('/attendance/:id', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('attendance.write'), adminControlController.updateAttendance);
router.post('/attendance/bulk', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('attendance.write'), adminControlController.bulkUpsertAttendance);

router.get('/exams', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('exams.write'), adminControlController.listExams);
router.post('/exam', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('exams.write'), adminControlController.createExam);
router.put('/exam/:id', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('exams.write'), adminControlController.updateExam);
router.delete('/exam/:id', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('exams.write'), adminControlController.deleteExam);

router.post('/result', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('results.write'), adminControlController.upsertResult);
router.post('/results/bulk', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('results.write'), adminControlController.bulkUpsertResults);

router.get('/finance/overview', verifyToken, authorizeRoles('admin'), authorizePermission('fees.write'), financeRoleController.getAdminOverview);
router.get('/fees', verifyToken, authorizeRoles('admin'), authorizePermission('fees.write'), financeRoleController.getAdminFees);
router.post('/fees', verifyToken, authorizeRoles('admin'), authorizePermission('fees.write'), financeRoleController.createAdminFee);
router.patch('/fees/:id/pay', verifyToken, authorizeRoles('admin'), authorizePermission('fees.write'), financeRoleController.markAdminFeePaid);
router.put('/fees/:id/mark-paid', verifyToken, authorizeRoles('admin'), authorizePermission('fees.write'), financeRoleController.markAdminFeePaid);
router.patch('/fees/:id/late-fine', verifyToken, authorizeRoles('admin'), authorizePermission('fees.write'), financeRoleController.applyLateFine);
router.get('/transactions', verifyToken, authorizeRoles('admin'), authorizePermission('fees.write'), financeRoleController.getAdminTransactions);
router.post('/payroll', verifyToken, authorizeRoles('admin'), authorizePermission('fees.write'), financeRoleController.createPayroll);

router.get('/placements', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('courses.read'), adminControlController.listPlacements);
router.post('/placement', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('courses.write'), adminControlController.createPlacement);
router.put('/placement/:id', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('courses.write'), adminControlController.updatePlacement);
router.delete('/placement/:id', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('courses.write'), adminControlController.deletePlacement);

router.get('/scholarships', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('approvals.write'), adminControlController.listScholarships);
router.post('/scholarship', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('approvals.write'), adminControlController.createScholarship);
router.put('/scholarship/:id/review', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('approvals.write'), adminControlController.reviewScholarship);

router.post('/notification', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('notifications.write'), adminControlController.sendNotification);
router.get('/notifications', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('notifications.write'), adminControlController.getNotifications);

router.get('/reports', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('reports.read'), adminControlController.getReports);
router.get('/logs', verifyToken, authorizeRoles('admin', 'superadmin'), authorizePermission('logs.read'), adminControlController.getLogs);
router.get('/system/backup', verifyToken, authorizeRoles('superadmin'), adminControlController.createSystemBackup);
router.post('/system/restore', verifyToken, authorizeRoles('superadmin'), adminControlController.restoreSystemBackup);

module.exports = router;
