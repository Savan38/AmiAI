const Course = require('../models/Course');
const CourseStudent = require('../models/CourseStudent');
const asyncHandler = require('../utils/asyncHandler');
const { registerByRole } = require('../services/roleRegistrationService');

const getCourses = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'faculty' ? { facultyId: req.user.id } : {};
  const rawCount = await Course.countDocuments({});
  const courses = await Course.find(filter).sort({ createdAt: -1 });

  const courseIds = courses.map((course) => course._id);
  const studentCounts = await CourseStudent.aggregate([
    { $match: { courseId: { $in: courseIds } } },
    { $group: { _id: '$courseId', count: { $sum: 1 } } }
  ]);

  const countMap = new Map(studentCounts.map((item) => [String(item._id), item.count]));
  const data = courses.map((course) => {
    const plain = course.toObject();
    plain.students = countMap.get(String(course._id)) || 0;
    return plain;
  });

  console.log('Role:', req.user.role);
  console.log('Courses fetched (raw):', rawCount);
  console.log('Courses returned:', data.length);

  res.json({ success: true, data });
});

const registerFaculty = asyncHandler(async (req, res) => {
  const user = await registerByRole(req.body, 'faculty');

  res.status(201).json({
    success: true,
    message: 'Faculty registered successfully',
    data: { user }
  });
});

module.exports = {
  getCourses,
  registerFaculty
};
