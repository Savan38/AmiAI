const express = require('express');

const superadminController = require('../controllers/superadmin.controller');
const financeRoleController = require('../controllers/financeRoleController');
const { verifyToken, authorizeRoles } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/system', verifyToken, authorizeRoles('superadmin'), superadminController.getSystemStats);
router.get('/analytics/revenue', verifyToken, authorizeRoles('superadmin'), financeRoleController.getRevenueAnalytics);
router.get('/analytics/departments', verifyToken, authorizeRoles('superadmin'), financeRoleController.getDepartmentRevenue);
router.get('/analytics/kpis', verifyToken, authorizeRoles('superadmin'), financeRoleController.getKpis);

module.exports = router;
