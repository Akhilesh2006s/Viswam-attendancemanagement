const asyncHandler = require('express-async-handler');
const Employee = require('../models/Employee');
const User = require('../models/User');
const { ROLES } = require('../config/constants');

/**
 * @desc    List employees with search, filter, pagination
 * @route   GET /api/employees
 * @access  Private/Admin
 */
const getEmployees = asyncHandler(async (req, res) => {
  const { search, department, status, page = 1, limit = 20 } = req.query;

  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { employeeId: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (department) query.department = department;
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);

  const [employees, total] = await Promise.all([
    Employee.find(query)
      .populate('assignedLocation', 'name')
      .populate('reportingManager', 'name employeeId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Employee.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: employees,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
  });
});

/**
 * @desc    Get single employee by id
 * @route   GET /api/employees/:id
 * @access  Private
 */
const getEmployeeById = asyncHandler(async (req, res) => {
  const isOwnProfile =
    req.user.employee && req.user.employee._id.toString() === req.params.id;
  if (req.user.role !== ROLES.ADMIN && !isOwnProfile) {
    res.status(403);
    throw new Error('Not authorized to view this employee profile');
  }

  const employee = await Employee.findById(req.params.id)
    .populate('assignedLocation')
    .populate('reportingManager', 'name employeeId');

  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }
  res.json({ success: true, data: employee });
});

/**
 * @desc    Create employee + linked login user
 * @route   POST /api/employees
 * @access  Private/Admin
 */
const createEmployee = asyncHandler(async (req, res) => {
  const {
    employeeId,
    name,
    email,
    phone,
    department,
    designation,
    salary,
    joiningDate,
    reportingManager,
    role,
    password,
    assignedLocation,
  } = req.body;

  if (!employeeId || !name || !email || !password) {
    res.status(400);
    throw new Error('employeeId, name, email and password are required');
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    res.status(409);
    throw new Error('A user with this email already exists');
  }

  const employee = await Employee.create({
    employeeId,
    name,
    email: email.toLowerCase(),
    phone,
    department,
    designation,
    salary,
    joiningDate,
    reportingManager: reportingManager || null,
    role: role || ROLES.EMPLOYEE,
    assignedLocation: assignedLocation || null,
  });

  const user = await User.create({
    email: email.toLowerCase(),
    password,
    role: role || ROLES.EMPLOYEE,
    employee: employee._id,
  });

  employee.user = user._id;
  await employee.save();

  res.status(201).json({ success: true, data: employee });
});

/**
 * @desc    Update employee profile fields
 * @route   PUT /api/employees/:id
 * @access  Private/Admin
 */
const updateEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  const updatableFields = [
    'name',
    'phone',
    'emergencyContact',
    'department',
    'designation',
    'salary',
    'status',
    'reportingManager',
    'assignedLocation',
    'photo',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) employee[field] = req.body[field];
  });

  await employee.save();
  res.json({ success: true, data: employee });
});

/**
 * @desc    Deactivate employee (soft delete) and disable their login
 * @route   DELETE /api/employees/:id
 * @access  Private/Admin
 */
const deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  employee.status = 'terminated';
  await employee.save();

  if (employee.user) {
    await User.findByIdAndUpdate(employee.user, { isActive: false });
  }

  res.json({ success: true, message: 'Employee deactivated' });
});

/**
 * @desc    Update own profile (employee self-service)
 * @route   PUT /api/employees/me/profile
 * @access  Private
 */
const updateMyProfile = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.user.employee._id);
  if (!employee) {
    res.status(404);
    throw new Error('Employee profile not found');
  }

  const selfServiceFields = ['phone', 'emergencyContact', 'photo'];
  selfServiceFields.forEach((field) => {
    if (req.body[field] !== undefined) employee[field] = req.body[field];
  });

  await employee.save();
  res.json({ success: true, data: employee });
});

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  updateMyProfile,
};
