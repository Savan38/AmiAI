const express = require('express');

const auth = require('../middleware/auth');
const allowRoles = require('../middleware/rbac');
const { roleMiddleware } = require('../middleware/role.middleware');
const resultController = require('../controllers/resultController');
const resultSyncController = require('../controllers/resultSyncController');

const router = express.Router();

router.use(auth);

router.post('/upload', allowRoles('faculty', 'admin', 'superadmin'), roleMiddleware('results.write'), resultSyncController.uploadResult);
router.get('/me', allowRoles('student'), resultSyncController.getMyResults);

router.get('/', resultController.list);
router.post('/', allowRoles('faculty', 'admin', 'superadmin'), resultController.create);
router.get('/:id', resultController.getById);
router.put('/:id', allowRoles('faculty', 'admin', 'superadmin'), resultController.update);
router.delete('/:id', allowRoles('admin', 'superadmin'), resultController.remove);

module.exports = router;
