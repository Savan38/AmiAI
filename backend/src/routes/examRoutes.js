const express = require('express');

const auth = require('../middleware/auth');
const allowRoles = require('../middleware/rbac');
const examController = require('../controllers/examController');

const router = express.Router();

router.use(auth);

router.get('/', examController.list);
router.post('/', allowRoles('faculty', 'admin', 'superadmin'), examController.create);
router.get('/:id', examController.getById);
router.put('/:id', allowRoles('faculty', 'admin', 'superadmin'), examController.update);
router.delete('/:id', allowRoles('admin', 'superadmin'), examController.remove);

module.exports = router;
