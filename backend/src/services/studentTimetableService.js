const timetableService = require('./timetableService');

const toRawRecord = (slot) => ({
  _id: String(slot?._id || ''),
  code: slot?.course?.code || '',
  name: slot?.course?.name || slot?.course?.title || '',
  schedule: `${String(slot?.day || '').slice(0, 3)} ${slot?.startTime || ''}-${slot?.endTime || ''}`.trim(),
  room: slot?.room || '',
  facultyId: String(slot?.faculty?._id || ''),
  day: slot?.day || '',
  startTime: slot?.startTime || '',
  endTime: slot?.endTime || '',
  duration: slot?.duration ?? null
});

const getStudentTimetable = async (student) => {
  if (!student?._id) {
    const error = new Error('Student not found');
    error.statusCode = 404;
    throw error;
  }

  const slots = await timetableService.getStudentSlots({
    actor: { id: String(student._id), role: 'student' }
  });

  const records = slots.map(toRawRecord);
  console.log('Student timetable raw DB records:', records);

  const timetable = slots.map((slot) => ({
    _id: String(slot._id),
    id: String(slot._id),
    code: slot.course?.code || '',
    title: slot.course?.name || slot.course?.title || 'Course',
    courseName: slot.course?.name || slot.course?.title || 'Course',
    day: slot.day,
    startTime: slot.startTime,
    endTime: slot.endTime,
    duration: slot.duration ?? null,
    schedule: `${String(slot.day || '').slice(0, 3)} ${slot.startTime}-${slot.endTime}`,
    room: slot.room || 'TBA',
    facultyId: String(slot.faculty?._id || ''),
    faculty: slot.faculty?.name || 'N/A',
    facultyName: slot.faculty?.name || 'N/A'
  }));

  return { timetable };
};

module.exports = { getStudentTimetable };
