const express = require('express');

const auth = require('../middleware/auth');
const allowRoles = require('../middleware/rbac');
const { roleMiddleware } = require('../middleware/role.middleware');
const attendanceController = require('../controllers/attendanceController');
const attendanceSyncController = require('../controllers/attendanceSyncController');

const router = express.Router();

router.use(auth);

router.post('/mark', allowRoles('faculty', 'admin', 'superadmin'), roleMiddleware('attendance.write'), attendanceSyncController.markAttendance);
router.get('/me', allowRoles('student'), attendanceSyncController.getMyAttendance);

router.get('/', attendanceController.list);
router.post('/', allowRoles('faculty', 'admin', 'superadmin'), attendanceController.create);
router.get('/summary/all', attendanceController.summary);
router.get('/:id', attendanceController.getById);
router.put('/:id', allowRoles('faculty', 'admin', 'superadmin'), attendanceController.update);
router.delete('/:id', allowRoles('admin', 'superadmin'), attendanceController.remove);

module.exports = router;
