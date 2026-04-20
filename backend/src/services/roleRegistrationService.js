const bcrypt = require('bcryptjs');
const { z } = require('zod');

const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const Student = require('../models/Student');

const baseSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8)
});

const schemaByRole = {
  student: baseSchema,
  faculty: baseSchema.extend({ department: z.string().min(2) }),
  admin: baseSchema,
  superadmin: baseSchema
};

const registerByRole = async (payload, role) => {
  const schema = schemaByRole[role];
  if (!schema) {
    throw new ApiError(500, 'Invalid role registration configuration');
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiError(400, 'Validation failed', parsed.error.flatten());
  }

  const data = parsed.data;
  const email = data.email.toLowerCase();

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'User already exists');
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);

  const user = await User.create({
    name: data.name,
    email,
    password: hashedPassword,
    role,
    department: role === 'faculty' ? data.department : undefined
  });

  if (role === 'student') {
    const enrollmentNo = await Student.generateUniqueEnrollmentNo();
    await Student.updateOne(
      { userId: user._id },
      {
        $setOnInsert: {
          userId: user._id,
          name: user.name || 'Student',
          cgpa: 0,
          department: user.department || 'Unknown',
          semester: 1,
          enrollmentNo
        }
      },
      { upsert: true }
    );
  }

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department
  };
};

module.exports = {
  registerByRole
};
