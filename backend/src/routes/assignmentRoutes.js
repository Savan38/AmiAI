const express = require('express');

const auth = require('../middleware/auth');
const allowRoles = require('../middleware/rbac');
const assignmentController = require('../controllers/assignmentController');
const upload = require('../utils/upload');

const router = express.Router();

router.use(auth);

router.get('/', assignmentController.list);
router.post('/', allowRoles('faculty', 'admin', 'superadmin'), assignmentController.create);
router.get('/:id', assignmentController.getById);
router.put('/:id', allowRoles('faculty', 'admin', 'superadmin'), assignmentController.update);
router.put('/:id/submit', allowRoles('student'), upload.single('file'), assignmentController.submit);
router.delete('/:id', allowRoles('admin', 'superadmin'), assignmentController.remove);

module.exports = router;
