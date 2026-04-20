const DAY_MAP = {
  Mon: 'Monday',
  Monday: 'Monday',
  Tue: 'Tuesday',
  Tuesday: 'Tuesday',
  Wed: 'Wednesday',
  Wednesday: 'Wednesday',
  Thu: 'Thursday',
  Thursday: 'Thursday',
  Fri: 'Friday',
  Friday: 'Friday',
  Sat: 'Saturday',
  Saturday: 'Saturday',
  Sun: 'Sunday',
  Sunday: 'Sunday'
};

const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const normalizeDay = (value) => {
  const key = String(value || '').trim();
  return DAY_MAP[key] || '';
};

const parseSchedule = (schedule) => {
  const raw = String(schedule || '').trim();
  if (!raw) return [];

  const timeMatch = raw.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
  if (!timeMatch) return [];

  const startTime = timeMatch[1].padStart(5, '0');
  const endTime = timeMatch[2].padStart(5, '0');
  const daysPart = raw.slice(0, timeMatch.index).trim();

  const dayTokens = daysPart
    .split(/[,&/\-|]+/)
    .map((token) => normalizeDay(token))
    .filter(Boolean);

  const uniqueDays = [...new Set(dayTokens)];
  return uniqueDays.map((day) => ({ day, startTime, endTime }));
};

const toNormalizedEntries = (item, index) => {
  const idBase = String(item?._id || item?.id || `row-${index}`);
  const code = item?.code || item?.courseCode || item?.course?.code || '';
  const title = item?.title || item?.courseName || item?.name || item?.course?.name || item?.course?.title || 'Course';
  const room = item?.room || 'TBA';
  const facultyName = item?.facultyName || item?.faculty || item?.faculty?.name || 'N/A';

  const day = normalizeDay(item?.day);
  const startTime = String(item?.startTime || '').trim();
  const endTime = String(item?.endTime || '').trim();

  if (day && startTime && endTime) {
    return [{
      id: `${idBase}-${day}-${startTime}-${endTime}`,
      code,
      title,
      day,
      startTime,
      endTime,
      room,
      facultyName
    }];
  }

  const parsed = parseSchedule(item?.schedule);
  if (!parsed.length) {
    console.warn('Skipping invalid student timetable entry:', item);
    return [];
  }

  return parsed.map((slot) => ({
    id: `${idBase}-${slot.day}-${slot.startTime}-${slot.endTime}`,
    code,
    title,
    day: slot.day,
    startTime: slot.startTime,
    endTime: slot.endTime,
    room,
    facultyName
  }));
};

export const normalizeStudentTimetable = (rawData) => {
  if (!Array.isArray(rawData)) return [];

  const expanded = rawData.flatMap((item) => {
    if (Array.isArray(item?.slots)) {
      const normalizedDay = normalizeDay(item.day);
      return item.slots.map((slot, idx) => ({
        ...slot,
        _id: slot?._id || `${item.day || 'day'}-${idx}`,
        day: slot?.day || normalizedDay
      }));
    }
    return [item];
  });

  return expanded.flatMap((item, index) => toNormalizedEntries(item, index));
};

export const groupStudentTimetableByDay = (normalizedEntries) => {
  const grouped = {
    Monday: [],
    Tuesday: [],
    Wednesday: [],
    Thursday: [],
    Friday: [],
    Saturday: [],
    Sunday: []
  };

  (normalizedEntries || []).forEach((entry) => {
    if (grouped[entry.day]) {
      grouped[entry.day].push({ ...entry });
    }
  });

  DAY_ORDER.forEach((day) => {
    grouped[day] = grouped[day].sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));
  });

  return grouped;
};
