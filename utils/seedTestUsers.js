/**
 * Seeds test employee accounts for development / QA.
 * Run with: npm run seed:test
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Employee = require('../models/Employee');
const OfficeLocation = require('../models/OfficeLocation');
const { ROLES } = require('../config/constants');

const TEST_USERS = [
  {
    employeeId: 'EMP-001',
    name: 'Rahul Sharma',
    email: 'rahul@viswam.com',
    password: 'Employee@123',
    phone: '9876543210',
    department: 'Engineering',
    designation: 'Software Developer',
    salary: { basic: 45000, allowances: 5000 },
  },
  {
    employeeId: 'EMP-002',
    name: 'Priya Reddy',
    email: 'priya@viswam.com',
    password: 'Employee@123',
    phone: '9876543211',
    department: 'Human Resources',
    designation: 'HR Executive',
    salary: { basic: 38000, allowances: 4000 },
  },
  {
    employeeId: 'EMP-003',
    name: 'Vikram Singh',
    email: 'vikram@viswam.com',
    password: 'Employee@123',
    phone: '9876543212',
    department: 'Operations',
    designation: 'Operations Manager',
    salary: { basic: 52000, allowances: 6000 },
  },
];

const run = async () => {
  await connectDB();

  const headOffice = await OfficeLocation.findOne({ name: 'Head Office', status: 'active' });
  if (!headOffice) {
    console.error('Head Office location not found. Run npm run seed first.');
    process.exit(1);
  }

  console.log('\n--- AF-ATTENDANCE Test Logins ---\n');
  console.log('ADMIN');
  console.log(`  Email:    ${process.env.DEFAULT_ADMIN_EMAIL || 'admin@viswam.com'}`);
  console.log(`  Password: ${process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123'}`);
  console.log('');

  for (const testUser of TEST_USERS) {
    const email = testUser.email.toLowerCase();
    const existing = await User.findOne({ email });

    if (existing) {
      console.log(`EMPLOYEE (exists) — ${testUser.name}`);
      console.log(`  Email:    ${email}`);
      console.log(`  Password: ${testUser.password}`);
      console.log('');
      continue;
    }

    const employee = await Employee.create({
      employeeId: testUser.employeeId,
      name: testUser.name,
      email,
      phone: testUser.phone,
      department: testUser.department,
      designation: testUser.designation,
      salary: testUser.salary,
      role: ROLES.EMPLOYEE,
      assignedLocation: headOffice._id,
      status: 'active',
    });

    const user = await User.create({
      email,
      password: testUser.password,
      role: ROLES.EMPLOYEE,
      employee: employee._id,
    });

    employee.user = user._id;
    await employee.save();

    console.log(`EMPLOYEE (created) — ${testUser.name}`);
    console.log(`  Email:    ${email}`);
    console.log(`  Password: ${testUser.password}`);
    console.log(`  Office:   Head Office (GPS attendance enabled)`);
    console.log('');
  }

  console.log('--- Done ---\n');
  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('Test seed failed:', err);
  process.exit(1);
});
