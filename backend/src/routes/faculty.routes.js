const express = require('express');

const facultyController = require('../controllers/faculty.controller');
const facultyControlController = require('../controllers/facultyControlController');
const financeRoleController = require('../controllers/financeRoleController');
const { verifyToken, authorizeRoles } = require('../middleware/auth.middleware');
const upload = require('../utils/upload');

const router = express.Router();

router.post('/register', verifyToken, authorizeRoles('admin', 'superadmin'), facultyController.registerFaculty);
router.get('/courses', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyController.getCourses);

router.get('/dashboard', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.getFacultyDashboard);
router.get('/payroll/my', verifyToken, authorizeRoles('faculty'), financeRoleController.getMyPayroll);
router.get('/search', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.globalSearch);

router.get('/course/:id/students', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.getCourseStudents);
router.get('/course/:courseId/students', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.getCourseStudents);
router.get('/students', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.listStudents);
router.get('/students/available/:courseId', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.getAvailableStudents);
router.post('/course/:id/add-student', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.addStudentToCourse);
router.post('/course/:courseId/add-student', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.addStudentToCourse);
router.delete('/course/:id/remove-student', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.removeStudentFromCourse);
router.delete('/course/:courseId/remove-student/:studentId', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.removeStudentFromCourse);
router.put('/course/:id/schedule', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.updateCourseSchedule);

router.post('/material/upload', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), upload.single('file'), facultyControlController.uploadCourseMaterial);
router.get('/material/:courseId', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.listCourseMaterials);
router.delete('/material/:id', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.deleteCourseMaterial);

router.post('/attendance', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.markAttendance);
router.post('/attendance/mark', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.markAttendance);
router.get('/attendance', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.getFacultyAttendance);
router.get('/attendance/:courseId', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.getAttendanceByCourse);

router.get('/timetable', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.getFacultyTimetable);
router.put('/timetable/:id', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.updateFacultyTimetableSlot);

router.post('/assignment/create', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), upload.single('file'), facultyControlController.createAssignment);
router.get('/assignment/:courseId', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.getAssignmentsByCourse);
router.delete('/assignment/:id', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.deleteAssignment);

router.post('/marks/add', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.addMarks);
router.put('/marks/update', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.updateMarks);
router.get('/marks/:courseId', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.getMarksByCourse);
router.post('/results', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.createResult);
router.get('/results', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.listResults);
router.put('/results/:id', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.updateResult);
router.delete('/results/:id', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.deleteResult);

router.post('/exam/create', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.createExam);
router.put('/exam/update', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.updateExam);
router.delete('/exam/delete', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.deleteExam);
router.get('/exams', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.getFacultyExams);

router.post('/notification/send', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.sendNotification);
router.get('/notifications', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), facultyControlController.listNotifications);

module.exports = router;
