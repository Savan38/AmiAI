const express = require('express');

const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const courseRoutes = require('./courseRoutes');
const attendanceRoutes = require('./attendanceRoutes');
const examRoutes = require('./examRoutes');
const resultRoutes = require('./resultRoutes');
const feeRoutes = require('./feeRoutes');
const payrollRoutes = require('./payrollRoutes');
const notificationRoutes = require('./notificationRoutes');
const chatbotRoutes = require('./chatbotRoutes');
const aiRoutes = require('./aiRoutes');
const assignmentRoutes = require('./assignmentRoutes');
const reportRoutes = require('./reportRoutes');
const auditRoutes = require('./auditRoutes');
const chatRoutes = require('./chatRoutes');
const applicationRoutes = require('./applicationRoutes');
const studentRoleRoutes = require('./student.routes');
const facultyRoleRoutes = require('./faculty.routes');
const adminRoleRoutes = require('./admin.routes');
const superadminRoleRoutes = require('./superadmin.routes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'Amity University API is healthy' });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/courses', courseRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/exams', examRoutes);
router.use('/results', resultRoutes);
router.use('/fees', feeRoutes);
router.use('/payroll', payrollRoutes);
router.use('/notifications', notificationRoutes);
router.use('/chatbot', chatbotRoutes);
router.use('/ai', aiRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/reports', reportRoutes);
router.use('/audit', auditRoutes);
router.use('/chat', chatRoutes);
router.use('/placements', applicationRoutes);

// Strict role-separated API modules.
router.use('/student', studentRoleRoutes);
router.use('/faculty', facultyRoleRoutes);
router.use('/admin', adminRoleRoutes);
router.use('/superadmin', superadminRoleRoutes);

module.exports = router;
