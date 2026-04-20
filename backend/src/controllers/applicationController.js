const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Application = require('../models/Application');
const Placement = require('../models/Placement');
const Student = require('../models/Student');
const User = require('../models/User');
const { logAudit } = require('../utils/audit');

const parsePage = (value, fallback = 1) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return parsed;
};

const parseLimit = (value, fallback = 25, max = 100) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
};

const getStudentProfile = async (userId) => {
  return Student.findOne({ $or: [{ userId }, { user: userId }] });
};

const listPlacements = asyncHandler(async (req, res) => {
  const placements = await Placement.find({}).sort({ driveDate: 1 }).lean();

  if (req.user.role !== 'student') {
    return res.json({ success: true, data: placements });
  }

  const student = await getStudentProfile(req.user.id);
  if (!student) {
    throw new ApiError(404, 'Student profile not found');
  }

  const appliedRows = await Application.find({ student: student._id }).select('placement').lean();
  const appliedPlacementIds = new Set(appliedRows.map((row) => String(row.placement)));

  const withStatus = placements.map((placement) => ({
    ...placement,
    isApplied: appliedPlacementIds.has(String(placement._id))
  }));

  return res.json({ success: true, data: withStatus });
});

const applyToPlacement = asyncHandler(async (req, res) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log('USER:', req.user);
    console.log('ROLE:', req.user?.role);
  }

  const { placementId } = req.body;
  if (!placementId) {
    throw new ApiError(400, 'placementId is required');
  }

  const placement = await Placement.findById(placementId).lean();
  if (!placement) {
    throw new ApiError(404, 'Placement not found');
  }

  if (placement.status !== 'upcoming') {
    throw new ApiError(400, 'Cannot apply to a completed placement');
  }

  const student = await getStudentProfile(req.user.id);
  if (!student) {
    throw new ApiError(404, 'Student profile not found');
  }

  const exists = await Application.findOne({
    student: student._id,
    placement: placementId
  }).lean();

  if (exists) {
    throw new ApiError(409, 'Already applied');
  }

  const application = await Application.create({
    student: student._id,
    placement: placementId
  });

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'apply_placement',
    module: 'placements',
    metadata: {
      placementId,
      applicationId: application._id,
      studentId: student._id
    }
  });

  return res.status(201).json({ success: true, data: application });
});

const getMyApplications = asyncHandler(async (req, res) => {
  const student = await getStudentProfile(req.user.id);
  if (!student) {
    throw new ApiError(404, 'Student profile not found');
  }

  const applications = await Application.find({ student: student._id })
    .populate('placement')
    .sort({ appliedAt: -1 })
    .lean();

  return res.json({ success: true, data: applications });
});

const getPlacementApplications = asyncHandler(async (req, res) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log('USER:', req.user);
    console.log('ROLE:', req.user?.role);
  }

  const { placementId } = req.params;
  const {
    appliedPage: appliedPageRaw,
    appliedLimit: appliedLimitRaw,
    appliedQ: appliedQRaw,
    notAppliedPage: notAppliedPageRaw,
    notAppliedLimit: notAppliedLimitRaw,
    notAppliedQ: notAppliedQRaw,
    q: sharedQRaw
  } = req.query;

  const appliedPage = parsePage(appliedPageRaw, 1);
  const appliedLimit = parseLimit(appliedLimitRaw, 25, 100);
  const notAppliedPage = parsePage(notAppliedPageRaw, 1);
  const notAppliedLimit = parseLimit(notAppliedLimitRaw, 25, 100);
  const appliedQ = String(appliedQRaw || sharedQRaw || '').trim();
  const notAppliedQ = String(notAppliedQRaw || sharedQRaw || '').trim();
  const appliedSkip = (appliedPage - 1) * appliedLimit;
  const notAppliedSkip = (notAppliedPage - 1) * notAppliedLimit;

  const placement = await Placement.findById(placementId).lean();
  if (!placement) {
    throw new ApiError(404, 'Placement not found');
  }

  let appliedStudentIds = await Application.find({ placement: placementId })
    .select('student')
    .lean();
  appliedStudentIds = appliedStudentIds.map((row) => row.student).filter(Boolean);

  if (appliedQ) {
    const appliedRegex = new RegExp(appliedQ, 'i');
    const matchingUsers = await User.find({
      $or: [{ name: appliedRegex }, { email: appliedRegex }]
    })
      .select('_id')
      .lean();
    const matchingUserIds = matchingUsers.map((item) => item._id);

    const matchedStudents = await Student.find({
      _id: { $in: appliedStudentIds },
      $or: [{ name: appliedRegex }, { enrollmentNo: appliedRegex }, { userId: { $in: matchingUserIds } }]
    })
      .select('_id')
      .lean();

    const allowedAppliedStudentIds = matchedStudents.map((item) => String(item._id));

    appliedStudentIds = appliedStudentIds.filter((id) => allowedAppliedStudentIds.includes(String(id)));
  }

  const appliedFilter = {
    placement: placementId,
    ...(appliedQ ? { student: { $in: appliedStudentIds } } : {})
  };

  const totalApplied = await Application.countDocuments(appliedFilter);
  const applied = await Application.find(appliedFilter)
    .populate({
      path: 'student',
      populate: { path: 'userId', select: 'name email role' }
    })
    .sort({ appliedAt: -1 })
    .skip(appliedSkip)
    .limit(appliedLimit)
    .lean();

  const notAppliedBaseFilter = {
    _id: { $nin: await Application.find({ placement: placementId }).distinct('student') }
  };

  if (notAppliedQ) {
    const notAppliedRegex = new RegExp(notAppliedQ, 'i');

    const matchingUsers = await User.find({
      $or: [{ name: notAppliedRegex }, { email: notAppliedRegex }]
    })
      .select('_id')
      .lean();

    const matchingUserIds = matchingUsers.map((item) => item._id);

    notAppliedBaseFilter.$or = [
      { name: notAppliedRegex },
      { enrollmentNo: notAppliedRegex },
      { userId: { $in: matchingUserIds } }
    ];
  }

  const totalNotApplied = await Student.countDocuments(notAppliedBaseFilter);
  const notApplied = await Student.find(notAppliedBaseFilter)
    .populate('userId', 'name email role')
    .sort({ createdAt: -1 })
    .skip(notAppliedSkip)
    .limit(notAppliedLimit)
    .lean();

  await logAudit({
    userId: req.user.id,
    role: req.user.role,
    action: 'view_placement_applications',
    module: 'placements',
    metadata: {
      placementId,
      applied: {
        page: appliedPage,
        limit: appliedLimit,
        query: appliedQ,
        returned: applied.length,
        total: totalApplied
      },
      notApplied: {
        page: notAppliedPage,
        limit: notAppliedLimit,
        query: notAppliedQ,
        returned: notApplied.length,
        total: totalNotApplied
      }
    }
  });

  return res.json({
    success: true,
    data: {
      placement,
      applied,
      notApplied,
      pagination: {
        applied: {
          page: appliedPage,
          limit: appliedLimit,
          total: totalApplied,
          pages: Math.ceil(totalApplied / appliedLimit) || 1
        },
        notApplied: {
          page: notAppliedPage,
          limit: notAppliedLimit,
          total: totalNotApplied,
          pages: Math.ceil(totalNotApplied / notAppliedLimit) || 1
        }
      },
      filters: {
        appliedQ,
        notAppliedQ
      }
    }
  });
});

module.exports = {
  listPlacements,
  applyToPlacement,
  getMyApplications,
  getPlacementApplications
};