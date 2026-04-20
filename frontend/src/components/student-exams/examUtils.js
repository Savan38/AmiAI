export const fallbackExams = [
  {
    id: 'f1',
    subjectCode: 'CS301',
    title: 'Mid-Semester Exam',
    dateLabel: 'Mon, 20 Apr, 2026',
    timeLabel: '10:00 AM • 2 hours',
    location: 'Hall-A',
    maxMarks: 50,
    status: 'upcoming'
  },
  {
    id: 'f2',
    subjectCode: 'CS302',
    title: 'Mid-Semester Exam',
    dateLabel: 'Wed, 22 Apr, 2026',
    timeLabel: '02:00 PM • 2 hours',
    location: 'Hall-B',
    maxMarks: 50,
    status: 'upcoming'
  },
  {
    id: 'f3',
    subjectCode: 'MA201',
    title: 'Quiz 3',
    dateLabel: 'Wed, 15 Apr, 2026',
    timeLabel: '09:00 AM • 30 min',
    location: 'LH-302',
    maxMarks: 10,
    status: 'upcoming'
  },
  {
    id: 'f4',
    subjectCode: 'CS303',
    title: 'Mid-Semester Exam',
    dateLabel: 'Sat, 25 Apr, 2026',
    timeLabel: '10:00 AM • 2 hours',
    location: 'Hall-A',
    maxMarks: 50,
    status: 'upcoming'
  }
];

export const formatExamRows = (rows = []) => {
  if (!Array.isArray(rows) || rows.length === 0) {
    return [];
  }

  return rows.map((row, index) => {
    const date = row.date ? new Date(row.date) : null;
    const hasDate = date && !Number.isNaN(date.getTime());
    const dateLabel = hasDate
      ? date.toLocaleDateString('en-IN', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })
      : 'Date TBA';

    const timeLabel = hasDate
      ? `${date.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        })} • ${row.durationMinutes || 0} min`
      : `${row.durationMinutes || 0} min`;

    return {
      id: row._id || `exam-${index}`,
      subjectCode: row.courseCode || row.code || `COURSE-${index + 1}`,
      title: row.name || 'Examination',
      dateLabel,
      timeLabel,
      location: row.room || 'TBA',
      maxMarks: row.maxMarks || 0,
      status: row.status || 'upcoming'
    };
  });
};
