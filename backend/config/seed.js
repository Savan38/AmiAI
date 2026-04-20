require('dotenv').config();

const bcrypt = require('bcryptjs');

const { connectDB } = require('../src/config/db');
const User = require('../src/models/User');

const run = async () => {
  const superadminEmail = process.env.SUPERADMIN_EMAIL;
  const superadminPassword = process.env.SUPERADMIN_PASSWORD;

  if (!superadminEmail || !superadminPassword) {
    throw new Error('SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD are required');
  }

  await connectDB();

  const existingSuperadmin = await User.findOne({ role: 'superadmin' });
  if (existingSuperadmin) {
    console.log('Superadmin already exists. Seed skipped.');
    process.exit(0);
  }

  const password = await bcrypt.hash(superadminPassword, 12);

  const user = await User.create({
    name: 'Super Admin',
    email: superadminEmail.toLowerCase(),
    password,
    role: 'superadmin'
  });

  console.log(`Superadmin created: ${user.email}`);
  process.exit(0);
};

run().catch((error) => {
  console.error('Superadmin seed failed:', error.message);
  process.exit(1);
});
