const express = require('express');

const auth = require('../middleware/auth');
const allowRoles = require('../middleware/rbac');
const { roleMiddleware } = require('../middleware/role.middleware');
const courseController = require('../controllers/courseController');
const courseSyncController = require('../controllers/courseSyncController');
const upload = require('../utils/upload');

const router = express.Router();

router.use(auth);

router.get('/enrolled', allowRoles('student'), courseSyncController.getEnrolledCourses);

router.get('/', courseController.list);
router.post('/', allowRoles('admin', 'superadmin'), courseController.create);
router.get('/:id', courseController.getById);
router.put('/:id', allowRoles('faculty', 'admin', 'superadmin'), roleMiddleware('courses.write'), courseSyncController.updateCourse);
router.post('/:id/assignments', allowRoles('faculty', 'admin', 'superadmin'), roleMiddleware('courses.write'), upload.single('file'), courseSyncController.createAssignment);
router.get('/:id/assignments', allowRoles('student', 'faculty', 'admin', 'superadmin'), courseSyncController.getAssignments);
router.post('/:id/materials', allowRoles('faculty', 'admin', 'superadmin'), roleMiddleware('courses.write'), upload.single('file'), courseSyncController.createMaterial);
router.get('/:id/materials', allowRoles('student', 'faculty', 'admin', 'superadmin'), courseSyncController.getMaterials);
router.delete('/:id', allowRoles('superadmin'), courseController.remove);

module.exports = router;
