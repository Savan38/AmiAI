const asyncHandler = require('../utils/asyncHandler');
const courseSyncService = require('../services/courseSyncService');

const getActor = (req) => ({
  id: req.user?.id || req.user?._id,
  role: req.user?.role
});

const updateCourse = asyncHandler(async (req, res) => {
  const data = await courseSyncService.updateCourse({
    actor: getActor(req),
    courseId: req.params.id,
    payload: req.body,
    app: req.app
  });

  res.json({ success: true, data });
});

const getEnrolledCourses = asyncHandler(async (req, res) => {
  const data = await courseSyncService.getEnrolledCourses({ actor: getActor(req) });
  res.json({ success: true, data });
});

const createAssignment = asyncHandler(async (req, res) => {
  const fileUrl = req.file ? `/uploads/${req.file.filename}` : null;
  const data = await courseSyncService.createAssignment({
    actor: getActor(req),
    courseId: req.params.id,
    payload: req.body,
    fileUrl
  });

  res.status(201).json({ success: true, data });
});

const getAssignments = asyncHandler(async (req, res) => {
  const data = await courseSyncService.getAssignments({
    actor: getActor(req),
    courseId: req.params.id
  });

  res.json({ success: true, data });
});

const createMaterial = asyncHandler(async (req, res) => {
  const fileUrl = req.file ? `/uploads/${req.file.filename}` : null;
  const data = await courseSyncService.createMaterial({
    actor: getActor(req),
    courseId: req.params.id,
    payload: req.body,
    fileUrl
  });

  res.status(201).json({ success: true, data });
});

const getMaterials = asyncHandler(async (req, res) => {
  const data = await courseSyncService.getMaterials({
    actor: getActor(req),
    courseId: req.params.id
  });

  res.json({ success: true, data });
});

module.exports = {
  updateCourse,
  getEnrolledCourses,
  createAssignment,
  getAssignments,
  createMaterial,
  getMaterials
};
