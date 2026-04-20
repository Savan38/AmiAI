const express = require('express');

const auth = require('../middleware/auth');
const allowRoles = require('../middleware/rbac');
const { roleMiddleware } = require('../middleware/role.middleware');
const feeController = require('../controllers/feeController');
const feeSyncController = require('../controllers/feeSyncController');
const financeRoleController = require('../controllers/financeRoleController');

const router = express.Router();

router.use(auth);

router.get('/my', allowRoles('student'), financeRoleController.getMyFees);
router.get('/my/:id', allowRoles('student'), financeRoleController.getMyFeeById);
router.post('/pay', allowRoles('student'), financeRoleController.payMyFee);

router.post('/create', allowRoles('admin'), roleMiddleware('fees.write'), feeSyncController.createFee);
router.get('/me', allowRoles('student'), feeSyncController.getMyFees);

router.get('/', allowRoles('admin'), feeController.list);
router.post('/', allowRoles('admin'), feeController.create);
router.get('/:id', allowRoles('admin'), feeController.getById);
router.put('/:id', allowRoles('admin'), feeController.update);
router.put('/:id/pay', allowRoles('admin'), feeController.pay);
router.delete('/:id', allowRoles('admin'), feeController.remove);

module.exports = router;
