/**
 * Seeds a default admin user + office location so you can log in
 * immediately after connecting a fresh MongoDB Atlas database.
 * Run with: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Employee = require('../models/Employee');
const OfficeLocation = require('../models/OfficeLocation');
const { ROLES } = require('../config/constants');

const run = async () => {
  await connectDB();

  const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@viswam.com';
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123';

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (existingAdmin) {
    console.log(`Admin user already exists: ${adminEmail}`);
  } else {
    const adminEmployee = await Employee.create({
      employeeId: 'ADMIN-001',
      name: 'System Administrator',
      email: adminEmail,
      department: 'Management',
      designation: 'Administrator',
      role: ROLES.ADMIN,
    });

    const adminUser = await User.create({
      email: adminEmail,
      password: adminPassword,
      role: ROLES.ADMIN,
      employee: adminEmployee._id,
    });

    adminEmployee.user = adminUser._id;
    await adminEmployee.save();

    console.log(`Created default admin: ${adminEmail} / ${adminPassword}`);
  }

  const existingLocation = await OfficeLocation.findOne({ name: 'Head Office' });
  if (!existingLocation) {
    await OfficeLocation.create({
      name: 'Head Office',
      latitude: 17.385044,
      longitude: 78.486671,
      radiusMeters: 100,
      address: 'Update this to your actual office address',
    });
    console.log('Created default "Head Office" location (update lat/lng before real use).');
  }

  console.log('Seeding complete.');
  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
