const express = require('express');

const auth = require('../middleware/auth');
const allowRoles = require('../middleware/rbac');
const userController = require('../controllers/userController');

const router = express.Router();

router.use(auth);

router.get('/', allowRoles('admin', 'superadmin'), userController.list);
router.post('/', allowRoles('admin', 'superadmin'), userController.create);
router.get('/:id', allowRoles('admin', 'superadmin'), userController.getById);
router.put('/:id', allowRoles('admin', 'superadmin'), userController.update);
router.delete('/:id', allowRoles('superadmin'), userController.remove);

module.exports = router;
