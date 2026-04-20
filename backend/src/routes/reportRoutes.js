const express = require('express');

const auth = require('../middleware/auth');
const allowRoles = require('../middleware/rbac');
const reportController = require('../controllers/reportController');

const router = express.Router();

router.use(auth, allowRoles('admin', 'superadmin'));

router.get('/analytics', reportController.analytics);

module.exports = router;
