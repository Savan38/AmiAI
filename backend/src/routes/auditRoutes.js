const express = require('express');

const auth = require('../middleware/auth');
const allowRoles = require('../middleware/rbac');
const auditController = require('../controllers/auditController');

const router = express.Router();

router.use(auth, allowRoles('superadmin'));

router.get('/', auditController.list);
router.post('/', auditController.create);
router.get('/:id', auditController.getById);
router.put('/:id', auditController.update);
router.delete('/:id', auditController.remove);

module.exports = router;
