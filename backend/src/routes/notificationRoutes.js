const express = require('express');

const auth = require('../middleware/auth');
const allowRoles = require('../middleware/rbac');
const notificationController = require('../controllers/notificationController');

const router = express.Router();

router.use(auth);

router.get('/', notificationController.list);
router.post('/', allowRoles('faculty', 'admin', 'superadmin'), notificationController.create);
router.get('/:id', notificationController.getById);
router.put('/:id', notificationController.update);
router.put('/:id/read', notificationController.markRead);
router.delete('/:id', notificationController.remove);

module.exports = router;
