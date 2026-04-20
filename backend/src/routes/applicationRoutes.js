const express = require('express');

const {
  listPlacements,
  applyToPlacement,
  getMyApplications,
  getPlacementApplications
} = require('../controllers/applicationController');
const { verifyToken, authorizeRoles } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', verifyToken, authorizeRoles('student', 'faculty', 'admin', 'superadmin'), listPlacements);
router.post('/apply', verifyToken, authorizeRoles('student'), applyToPlacement);
router.get('/my-applications', verifyToken, authorizeRoles('student'), getMyApplications);
router.get('/:placementId/applications', verifyToken, authorizeRoles('faculty', 'admin', 'superadmin'), getPlacementApplications);

module.exports = router;