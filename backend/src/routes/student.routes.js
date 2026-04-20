const express = require('express');

const studentController = require('../controllers/student.controller');
const { verifyToken, authorizeRoles } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/register', studentController.registerStudent);
router.get('/dashboard', verifyToken, authorizeRoles('student'), studentController.getStudentDashboard);
router.get('/enrolled-courses', verifyToken, authorizeRoles('student'), studentController.getEnrolledCourses);
router.get('/courses', verifyToken, authorizeRoles('student'), studentController.getStudentCourses);
router.get('/fees', verifyToken, authorizeRoles('student'), studentController.getStudentFees);
router.get('/attendance', verifyToken, authorizeRoles('student'), studentController.getAttendance);
router.get('/exams', verifyToken, authorizeRoles('student'), studentController.getStudentExams);
router.get('/results', verifyToken, authorizeRoles('student'), studentController.getStudentResults);
router.get('/timetable', verifyToken, authorizeRoles('student'), studentController.getTimetable);

module.exports = router;
