const StudentDashboardRepository = require('../repositories/StudentDashboardRepository');
const { summarizeFees } = require('./studentFinanceService');
const Student = require('../models/Student');
const User = require('../models/User');

const repository = new StudentDashboardRepository();

const fromNow = (dateValue) => {
  const date = new Date(dateValue);
  const minutes = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 60) return `${minutes} minutes ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  return `${days} days ago`;
};

const getStudentDashboard = async (user) => {
  const userId = user._id || user.id;
  let student = await repository.findStudentByUserId(userId);
  if (!student) {
    const userProfile = await User.findById(userId).select('name department role').lean();
    if (userProfile?.role !== 'student') {
      return {
        cgpa: 0,
        attendance: 0,
        courses: 0,
        pendingAssignments: 0,
        upcomingExams: 0,
        feesDue: 0,
        pendingFeeCount: 0,
        nextUpcomingExamDate: null,
        courseProgress: [],
        notifications: []
      };
    }

    const created = await Student.create({
      userId,
      name: userProfile?.name || 'Student',
      cgpa: 0,
      department: userProfile?.department || 'Unknown',
      semester: 1
    });
    student = created.toObject();
  }

  const [courses, attendanceSummary, fees, notifications, marks, results] = await Promise.all([
    repository.listEnrolledCourses(student._id),
    repository.getAttendanceSummary(userId),
    repository.listFees(student._id),
    repository.listNotificationsForUser(userId, 6),
    repository.getMarksByStudent(student._id),
    repository.getResultsByStudent(student._id)
  ]);

  const courseIds = courses.map((course) => course._id);
  const [pendingAssignments, exams] = await Promise.all([
    repository.getPendingAssignmentsCount(courseIds),
    repository.getExamsForCourses(courseIds)
  ]);

  const attendanceTotals = attendanceSummary.reduce(
    (acc, row) => ({
      present: acc.present + Number(row.present || 0),
      total: acc.total + Number(row.total || 0)
    }),
    { present: 0, total: 0 }
  );
  const attendance = attendanceTotals.total
    ? Math.round((attendanceTotals.present / attendanceTotals.total) * 100)
    : 0;

  const marksByCourse = marks.reduce((acc, row) => {
    const key = String(row.courseId);
    if (!acc[key]) acc[key] = { obtained: 0, total: 0 };
    acc[key].obtained += Number(row.obtained || 0);
    acc[key].total += Number(row.total || 0);
    return acc;
  }, {});

  const courseProgress = courses.map((course) => {
    const markStats = marksByCourse[String(course._id)];
    let progress = 0;
    if (markStats && markStats.total > 0) {
      progress = Math.round((markStats.obtained / markStats.total) * 100);
    } else {
      const attendanceRow = attendanceSummary.find((row) => String(row.courseId) === String(course._id));
      progress = attendanceRow?.percentage || 0;
    }

    return {
      name: course.code || course.name,
      progress
    };
  });

  const notificationItems = notifications.map((item) => ({
    title: item.title,
    description: item.message,
    time: fromNow(item.createdAt)
  }));

  const feeSummary = summarizeFees(fees);
  const upcomingExams = exams.filter((exam) => new Date(exam.date) >= new Date());
  const nextUpcomingExam = upcomingExams.length ? upcomingExams[0] : null;

  const pendingFeeCount = fees.filter((fee) => fee.status !== 'paid').length;

  const cgpa = results.length
    ? Number(
      (
        results.reduce((sum, item) => sum + Number(item.percentage || 0), 0) /
        (results.length * 10)
      ).toFixed(2)
    )
    : Number(student.cgpa || 0);

  return {
    cgpa,
    attendance,
    courses: courses.length,
    pendingAssignments,
    upcomingExams: upcomingExams.length,
    feesDue: feeSummary.totalDue,
    pendingFeeCount,
    nextUpcomingExamDate: nextUpcomingExam?.date || null,
    courseProgress,
    notifications: notificationItems
  };
};

module.exports = { getStudentDashboard };
