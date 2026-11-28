require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const createAdmin = async () => {
  await connectDB();

  const name = process.env.ADMIN_NAME || 'Super Admin';
  const email = (process.env.ADMIN_EMAIL || 'admin@eventsphere.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';

  let admin = await User.findOne({ email });
  if (admin) {
    admin.name = name;
    admin.role = 'admin';
    admin.password = password;
    admin.isActive = true;
    await admin.save();
    console.log(`Updated admin account: ${email}`);
  } else {
    admin = await User.create({
      name,
      email,
      password,
      role: 'admin',
      isActive: true,
    });
    console.log(`Created admin account: ${email}`);
  }

  await mongoose.disconnect();
};

createAdmin().catch((err) => {
  console.error('Create admin failed:', err);
  process.exit(1);
});
