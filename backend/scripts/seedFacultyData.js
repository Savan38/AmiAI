require('dotenv').config();

const bcrypt = require('bcryptjs');

const { connectDB } = require('../src/config/db');
const User = require('../src/models/User');
const Student = require('../src/models/Student');
const Course = require('../src/models/Course');
const CourseStudent = require('../src/models/CourseStudent');
const Attendance = require('../src/models/Attendance');
const Exam = require('../src/models/Exam');

const ensureFaculty = async () => {
  let faculty = await User.findOne({ role: 'faculty' });
  if (!faculty) {
    const password = await bcrypt.hash('password123', 10);
    faculty = await User.create({
      name: 'Faculty One',
      email: 'faculty.one@amity.edu',
      password,
      role: 'faculty',
      department: 'Computer Science'
    });
  }
  return faculty;
};

const ensureStudents = async () => {
  const existing = await Student.find({}).limit(5).populate('userId', 'name email');
  if (existing.length > 0) {
    return existing;
  }

  const password = await bcrypt.hash('password123', 10);
  const stamp = Date.now();
  const created = [];

  for (let i = 1; i <= 5; i += 1) {
    const user = await User.create({
      name: `Student ${i}`,
      email: `student${i}.${stamp}@amity.edu`,
      password,
      role: 'student',
      department: 'Computer Science'
    });

    const student = await Student.create({
      userId: user._id,
      enrollmentNo: `ENR${stamp}${i}`,
      program: 'MCA',
      semester: 3,
      cgpa: 8
    });

    created.push({ ...student.toObject(), userId: { name: user.name, email: user.email } });
  }

  return created;
};

const ensureCourses = async (facultyId) => {
  let courses = await Course.find({ facultyId }).sort({ code: 1 });
  if (courses.length > 0) {
    return courses;
  }

  courses = await Course.insertMany([
    {
      code: 'CS301',
      name: 'Data Structures & Algorithms',
      department: 'Computer Science',
      credits: 4,
      schedule: 'Mon, Wed 10:00-11:30',
      room: 'LH-105',
      facultyId
    },
    {
      code: 'CS302',
      name: 'Database Management Systems',
      department: 'Computer Science',
      credits: 4,
      schedule: 'Tue, Thu 14:00-15:30',
      room: 'LH-204',
      facultyId
    },
    {
      code: 'CS303',
      name: 'Operating Systems',
      department: 'Computer Science',
      credits: 3,
      schedule: 'Mon, Fri 09:00-10:00',
      room: 'LH-201',
      facultyId
    }
  ]);

  return courses;
};

const ensureEnrollments = async (courses, students) => {
  for (const course of courses) {
    for (const student of students) {
      await CourseStudent.updateOne(
        { courseId: course._id, studentId: student._id },
        {
          $setOnInsert: {
            courseId: course._id,
            studentId: student._id,
            name: student.userId.name,
            email: student.userId.email,
            enrollmentNo: student.enrollmentNo
          }
        },
        { upsert: true }
      );
    }
  }
};

const ensureAttendance = async (courses, students, facultyId) => {
  const count = await Attendance.countDocuments({ courseId: { $in: courses.map((course) => course._id) } });
  if (count > 0) return;

  const statuses = ['present', 'present', 'present', 'absent', 'present'];
  const days = [0, 1, 2, 3, 4];

  const docs = [];
  for (const course of courses) {
    for (const student of students) {
      for (const dayOffset of days) {
        const date = new Date();
        date.setDate(date.getDate() - dayOffset);
        date.setHours(0, 0, 0, 0);

        docs.push({
          studentId: student._id,
          courseId: course._id,
          date,
          status: statuses[(dayOffset + 1) % statuses.length],
          markedBy: facultyId
        });
      }
    }
  }

  await Attendance.insertMany(docs, { ordered: false });
};

const ensureExams = async (courses) => {
  const count = await Exam.countDocuments({ courseId: { $in: courses.map((course) => course._id) } });
  if (count > 0) return;

  const now = new Date();
  const docs = courses.slice(0, 3).map((course, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() + 7 + index * 2);

    return {
      courseId: course._id,
      name: index === 1 ? 'Quiz 3' : 'Mid-Semester Exam',
      date,
      durationMinutes: index === 1 ? 30 : 120,
      room: index === 1 ? 'LH-302' : 'Hall-A',
      maxMarks: index === 1 ? 10 : 50,
      status: 'upcoming'
    };
  });

  await Exam.insertMany(docs);
};

const run = async () => {
  await connectDB();

  const faculty = await ensureFaculty();
  const students = await ensureStudents();
  const courses = await ensureCourses(faculty._id);

  await ensureEnrollments(courses, students);
  await ensureAttendance(courses, students, faculty._id);
  await ensureExams(courses);

  console.log('Faculty visibility seed completed');
  process.exit(0);
};

run().catch((error) => {
  console.error('Faculty visibility seed failed:', error.message);
  process.exit(1);
});
