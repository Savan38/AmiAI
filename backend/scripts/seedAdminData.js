require('dotenv').config();

const bcrypt = require('bcryptjs');

const { connectDB } = require('../src/config/db');
const User = require('../src/models/User');
const Approval = require('../src/models/Approval');
const Placement = require('../src/models/Placement');
const Scholarship = require('../src/models/Scholarship');

const ensureAdmin = async () => {
  let admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    const password = await bcrypt.hash('password123', 10);
    admin = await User.create({
      name: 'Admin User',
      email: 'admin.user@amity.edu',
      password,
      role: 'admin',
      department: 'Administration'
    });
  }
  return admin;
};

const run = async () => {
  await connectDB();
  const admin = await ensureAdmin();

  if ((await Approval.countDocuments({})) === 0) {
    await Approval.insertMany([
      {
        type: 'faculty_registration',
        status: 'pending',
        title: 'Faculty Registration: Dr. Nisha Rao',
        details: 'Department: Computer Science',
        requestedBy: admin._id
      },
      {
        type: 'course_creation',
        status: 'pending',
        title: 'New Course Proposal: AI Ethics',
        details: 'Credits: 3 • Semester: 6',
        requestedBy: admin._id
      },
      {
        type: 'exam_schedule',
        status: 'pending',
        title: 'Exam Schedule Change Request',
        details: 'CS302 shifted to next week',
        requestedBy: admin._id
      }
    ]);
  }

  if ((await Placement.countDocuments({})) === 0) {
    await Placement.insertMany([
      {
        company: 'TCS',
        role: 'Software Developer',
        packageLpa: 7.5,
        driveDate: new Date('2026-04-28'),
        status: 'upcoming',
        offerCount: 22,
        createdBy: admin._id
      },
      {
        company: 'Infosys',
        role: 'Systems Engineer',
        packageLpa: 6.5,
        driveDate: new Date('2026-05-05'),
        status: 'upcoming',
        offerCount: 18,
        createdBy: admin._id
      }
    ]);
  }

  if ((await Scholarship.countDocuments({})) === 0) {
    await Scholarship.insertMany([
      {
        title: 'Merit Scholarship',
        year: '2025-26',
        amount: 50000,
        criteria: 'CGPA > 8.5',
        status: 'pending',
        requestedBy: admin._id
      },
      {
        title: 'Need-Based Aid',
        year: '2025-26',
        amount: 30000,
        criteria: 'Family income < 5 LPA',
        status: 'pending',
        requestedBy: admin._id
      }
    ]);
  }

  console.log('Admin control seed completed');
  process.exit(0);
};

run().catch((error) => {
  console.error('Admin control seed failed:', error.message);
  process.exit(1);
});
