const Timetable = require('../models/Timetable');
const Course = require('../models/Course');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const DAY_SET = new Set(DAY_ORDER.map((day) => day.toLowerCase()));
const DURATION_OPTIONS = new Set([30, 60, 90, 120, 180]);
const WORKDAY_START_MINUTES = 8 * 60;
const WORKDAY_END_MINUTES = 18 * 60;
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const dayRank = (day) => {
  const index = DAY_ORDER.findIndex((value) => value === day);
  return index === -1 ? 999 : index;
};

const formatTime = (hours, minutes) => `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

const fromMinutes = (totalMinutes) => {
  if (!Number.isFinite(totalMinutes)) return null;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours < 0 || hours > 23) return null;
  return formatTime(hours, minutes);
};

const toMinutes = (value) => {
  if (!/^\d{2}:\d{2}$/.test(String(value || ''))) {
    return null;
  }

  const [h, m] = String(value).split(':').map((item) => Number(item));
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }

  return h * 60 + m;
};

const parseDateInput = (value) => {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  if (typeof value === 'string') {
    if (/^\d{2}:\d{2}$/.test(value)) return null;
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
};

const normalizeDuration = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

const normalizeDay = (day) => {
  const raw = String(day || '').trim();
  if (!raw) return '';

  const lower = raw.toLowerCase();
  if (!DAY_SET.has(lower)) return '';

  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
};

const DAY_ALIASES = {
  mon: 'Monday',
  monday: 'Monday',
  tue: 'Tuesday',
  tues: 'Tuesday',
  tuesday: 'Tuesday',
  wed: 'Wednesday',
  wednesday: 'Wednesday',
  thu: 'Thursday',
  thur: 'Thursday',
  thurs: 'Thursday',
  thursday: 'Thursday',
  fri: 'Friday',
  friday: 'Friday'
};

const normalizeDayAlias = (value) => {
  const key = String(value || '').trim().toLowerCase();
  return DAY_ALIASES[key] || '';
};

const parseScheduleFromCourse = (schedule) => {
  const raw = String(schedule || '').trim();
  if (!raw) return [];

  const rangeMatch = raw.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
  if (!rangeMatch) return [];

  const startTime = rangeMatch[1].padStart(5, '0');
  const endTime = rangeMatch[2].padStart(5, '0');
  const beforeRange = raw.slice(0, rangeMatch.index).trim();
  const dayTokens = beforeRange
    .split(/[,&/\-|]+/)
    .map((token) => normalizeDayAlias(token))
    .filter(Boolean);

  const uniqueDays = Array.from(new Set(dayTokens));
  return uniqueDays.map((day) => ({ day, startTime, endTime }));
};

const resolveTimeWindow = ({ startTime, endTime, duration, durationProvided }) => {
  const startMinutes = toMinutes(startTime);
  if (startMinutes === null) {
    throw new ApiError(400, 'startTime must be in HH:mm format');
  }

  const normalizedDuration = normalizeDuration(duration);
  let endMinutes = null;
  let resolvedDuration = normalizedDuration;

  if (normalizedDuration !== null) {
    if (durationProvided && !DURATION_OPTIONS.has(normalizedDuration)) {
      throw new ApiError(400, 'duration must be one of 30, 60, 90, 120, or 180 minutes');
    }
    if (normalizedDuration <= 0) {
      throw new ApiError(400, 'duration must be greater than 0');
    }
    endMinutes = startMinutes + normalizedDuration;
  } else if (endTime) {
    endMinutes = toMinutes(endTime);
    if (endMinutes === null) {
      throw new ApiError(400, 'endTime must be in HH:mm format');
    }
    resolvedDuration = endMinutes - startMinutes;
  } else {
    throw new ApiError(400, 'startTime and duration are required');
  }

  if (endMinutes <= startMinutes) {
    throw new ApiError(400, 'End time must be after start time');
  }

  if (endMinutes > 24 * 60) {
    throw new ApiError(400, 'End time must be within the same day');
  }

  if (startMinutes < WORKDAY_START_MINUTES || endMinutes > WORKDAY_END_MINUTES) {
    throw new ApiError(400, 'Slots must fall within working hours (08:00 - 18:00)');
  }

  const resolvedEndTime = fromMinutes(endMinutes);
  if (!resolvedEndTime) {
    throw new ApiError(400, 'Unable to calculate end time');
  }

  return { endTime: resolvedEndTime, duration: resolvedDuration };
};

const validateCourseFaculty = async ({ courseId, facultyId }) => {
  const course = await Course.findById(courseId).select('_id code name title');
  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  const faculty = await User.findById(facultyId).select('_id name email role');
  if (!faculty || faculty.role !== 'faculty') {
    throw new ApiError(404, 'Faculty user not found');
  }

  return { course, faculty };
};

const overlapFilter = ({ day, startTime, endTime, excludeId }) => {
  const filter = {
    day,
    startTime: { $lt: endTime },
    endTime: { $gt: startTime }
  };

  if (excludeId) {
    filter._id = { $ne: excludeId };
  }

  return filter;
};

const ensureNoConflicts = async ({ day, startTime, endTime, room, facultyId, excludeId }) => {
  const roomConflict = await Timetable.findOne({
    ...overlapFilter({ day, startTime, endTime, excludeId }),
    room
  }).select('_id');

  if (roomConflict) {
    throw new ApiError(409, 'Room already has another timetable slot in this time range');
  }

  const facultyConflict = await Timetable.findOne({
    ...overlapFilter({ day, startTime, endTime, excludeId }),
    faculty: facultyId
  }).select('_id');

  if (facultyConflict) {
    throw new ApiError(409, 'Faculty already has another timetable slot in this time range');
  }
};

const withDetails = (query) => query
  .populate('course', 'code name title department semester')
  .populate('faculty', 'name email role');

const sortSlots = (slots) => slots.sort((a, b) => {
  const dayDiff = dayRank(a.day) - dayRank(b.day);
  if (dayDiff !== 0) return dayDiff;
  return String(a.startTime).localeCompare(String(b.startTime));
});

const normalizePayload = (payload = {}, fallback = {}) => {
  const parsedStartDate = parseDateInput(payload.startTime);
  const derivedDay = parsedStartDate ? WEEKDAY_NAMES[parsedStartDate.getDay()] : '';
  const derivedStartTime = parsedStartDate ? formatTime(parsedStartDate.getHours(), parsedStartDate.getMinutes()) : '';
  const normalizedDay = normalizeDay(payload.day ?? fallback.day ?? derivedDay);
  const rawStartTime = payload.startTime ?? fallback.startTime;
  const normalizedStartTime = /^\d{2}:\d{2}$/.test(String(rawStartTime || ''))
    ? String(rawStartTime)
    : (derivedStartTime || fallback.startTime);
  return {
    courseId: payload.course || payload.courseId || fallback.courseId,
    facultyId: payload.faculty || payload.facultyId || fallback.facultyId,
    day: normalizedDay,
    startTime: normalizedStartTime,
    endTime: payload.endTime || fallback.endTime,
    duration: normalizeDuration(payload.duration ?? fallback.duration),
    durationProvided: payload.duration !== undefined && payload.duration !== null && payload.duration !== '',
    room: String(payload.room ?? fallback.room ?? '').trim()
  };
};

const createAdminSlot = async ({ actor, payload }) => {
  const normalized = normalizePayload(payload);

  if (!normalized.courseId || !normalized.facultyId || !normalized.startTime || !normalized.room) {
    throw new ApiError(400, 'courseId, facultyId, startTime and room are required');
  }

  if (!normalized.day) {
    throw new ApiError(400, 'day must be Monday to Friday');
  }

  const { endTime, duration } = resolveTimeWindow(normalized);
  await validateCourseFaculty({ courseId: normalized.courseId, facultyId: normalized.facultyId });
  await ensureNoConflicts({ ...normalized, endTime });

  const slot = await Timetable.create({
    course: normalized.courseId,
    faculty: normalized.facultyId,
    day: normalized.day,
    startTime: normalized.startTime,
    endTime,
    duration,
    room: normalized.room,
    createdBy: actor.id,
    updatedBy: actor.id
  });

  return withDetails(Timetable.findById(slot._id));
};

const getAllSlots = async () => {
  const slots = await withDetails(Timetable.find({}));
  return sortSlots(slots);
};

const updateAdminSlot = async ({ actor, slotId, payload }) => {
  const existing = await Timetable.findById(slotId);
  if (!existing) {
    throw new ApiError(404, 'Timetable slot not found');
  }

  const normalized = normalizePayload(payload, {
    courseId: existing.course,
    facultyId: existing.faculty,
    day: existing.day,
    startTime: existing.startTime,
    endTime: existing.endTime,
    duration: existing.duration,
    room: existing.room
  });

  if (!normalized.courseId || !normalized.facultyId || !normalized.startTime || !normalized.room) {
    throw new ApiError(400, 'courseId, facultyId, startTime and room are required');
  }

  if (!normalized.day) {
    throw new ApiError(400, 'day must be Monday to Friday');
  }

  const { endTime, duration } = resolveTimeWindow(normalized);
  await validateCourseFaculty({ courseId: normalized.courseId, facultyId: normalized.facultyId });
  await ensureNoConflicts({ ...normalized, endTime, excludeId: existing._id });

  existing.course = normalized.courseId;
  existing.faculty = normalized.facultyId;
  existing.day = normalized.day;
  existing.startTime = normalized.startTime;
  existing.endTime = endTime;
  existing.duration = duration;
  existing.room = normalized.room;
  existing.updatedBy = actor.id;
  await existing.save();

  return withDetails(Timetable.findById(existing._id));
};

const deleteAdminSlot = async ({ slotId }) => {
  const removed = await Timetable.findByIdAndDelete(slotId);
  if (!removed) {
    throw new ApiError(404, 'Timetable slot not found');
  }

  return { deleted: true };
};

const getFacultySlots = async ({ actor }) => {
  const filter = actor.role === 'faculty' ? { faculty: actor.id } : {};
  const slots = await withDetails(Timetable.find(filter));
  return sortSlots(slots);
};

const updateFacultySlot = async ({ actor, slotId, payload }) => {
  const existing = await Timetable.findById(slotId);
  if (!existing) {
    throw new ApiError(404, 'Timetable slot not found');
  }

  if (String(existing.faculty) !== String(actor.id) && actor.role === 'faculty') {
    throw new ApiError(403, 'You can edit only your own timetable slots');
  }

  if (payload.course || payload.courseId || payload.faculty || payload.facultyId) {
    throw new ApiError(400, 'Faculty cannot modify course or faculty for a slot');
  }

  const normalized = normalizePayload(payload, {
    courseId: existing.course,
    facultyId: existing.faculty,
    day: existing.day,
    startTime: existing.startTime,
    endTime: existing.endTime,
    duration: existing.duration,
    room: existing.room
  });

  if (!normalized.startTime || !normalized.room) {
    throw new ApiError(400, 'startTime and room are required');
  }

  if (!normalized.day) {
    throw new ApiError(400, 'day must be Monday to Friday');
  }

  const { endTime, duration } = resolveTimeWindow(normalized);
  await ensureNoConflicts({ ...normalized, endTime, excludeId: existing._id });

  existing.day = normalized.day;
  existing.startTime = normalized.startTime;
  existing.endTime = endTime;
  existing.duration = duration;
  existing.room = normalized.room;
  existing.updatedBy = actor.id;
  await existing.save();

  return withDetails(Timetable.findById(existing._id));
};

const getStudentSlots = async ({ actor }) => {
  const user = await User.findById(actor.id)
    .select('_id department semester')
    .lean();
  if (!user) {
    return [];
  }

  console.log('User Dept:', user.department);
  console.log('User Sem:', user.semester);

  const courses = await Course.find({
    department: user.department,
    semester: user.semester,
    active: true
  })
    .lean();

  console.log('Courses Found:', courses.length);

  const courseIds = Array.from(new Set(courses.map((row) => String(row._id)).filter(Boolean)));
  if (!courseIds.length) {
    return [];
  }

  const slots = await withDetails(Timetable.find({ course: { $in: courseIds } }));
  return sortSlots(slots);
};

module.exports = {
  DAY_ORDER,
  createAdminSlot,
  getAllSlots,
  updateAdminSlot,
  deleteAdminSlot,
  getFacultySlots,
  updateFacultySlot,
  getStudentSlots
};
