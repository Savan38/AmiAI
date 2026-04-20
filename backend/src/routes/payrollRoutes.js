const express = require('express');

const auth = require('../middleware/auth');
const allowRoles = require('../middleware/rbac');
const financeRoleController = require('../controllers/financeRoleController');

const router = express.Router();

router.use(auth);

router.get('/my', allowRoles('faculty'), financeRoleController.getMyPayroll);

module.exports = router;
