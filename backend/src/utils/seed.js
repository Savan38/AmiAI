require('dotenv').config();

const bcrypt = require('bcryptjs');

const { connectDB } = require('../config/db');
const User = require('../models/User');
const Course = require('../models/Course');
const Notification = require('../models/Notification');

const run = async () => {
  await connectDB();

  const password = await bcrypt.hash('password123', 10);

  const users = await User.insertMany([
    {
      name: 'Arjun Sharma',
      email: 'arjun@amity.edu',
      password,
      role: 'student',
      department: 'Computer Science',
      phone: '+91 98765 43210'
    },
    {
      name: 'Dr. Priya Mehta',
      email: 'priya.mehta@amity.edu',
      password,
      role: 'faculty',
      department: 'Computer Science',
      phone: '+91 91234 56789'
    },
    {
      name: 'Rajesh Kumar',
      email: 'rajesh.admin@amity.edu',
      password,
      role: 'admin',
      department: 'Administration'
    },
    {
      name: 'System Admin',
      email: 'superadmin@amity.edu',
      password,
      role: 'superadmin',
      department: 'Administration'
    }
  ]);

  await Course.insertMany([
    {
      code: 'CS301',
      name: 'Data Structures & Algorithms',
      department: 'Computer Science',
      credits: 4,
      schedule: 'Mon/Wed 10:00-11:30',
      facultyId: users[1]._id
    },
    {
      code: 'CS302',
      name: 'Database Management Systems',
      department: 'Computer Science',
      credits: 4,
      schedule: 'Tue/Thu 14:00-15:30',
      facultyId: users[1]._id
    }
  ]);

  await Notification.insertMany([
    {
      userId: users[0]._id,
      type: 'exam',
      title: 'Mid-Semester Exams Schedule Released',
      message: 'Check your exam portal for dates and room details.'
    },
    {
      userId: users[0]._id,
      type: 'fee',
      title: 'Fee Payment Reminder',
      message: 'Semester fee due on Jul 15. Please clear dues on time.'
    }
  ]);

  console.log('Seed completed');
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
