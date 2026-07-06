const asyncHandler = require('express-async-handler');
const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Notification = require('../models/Notification');
const { calculateNetSalary, calculateAttendanceDeductions } = require('../services/payrollService');

/**
 * @desc    Get payroll records (self, or filtered for admin)
 * @route   GET /api/payroll
 * @access  Private
 */
const getPayroll = asyncHandler(async (req, res) => {
  const { employeeId, month, year, page = 1, limit = 20 } = req.query;

  const query = {};
  if (req.user.role === 'admin') {
    if (employeeId) query.employee = employeeId;
  } else {
    query.employee = req.user.employee._id;
  }
  if (month) query.month = Number(month);
  if (year) query.year = Number(year);

  const skip = (Number(page) - 1) * Number(limit);
  const [records, total] = await Promise.all([
    Payroll.find(query)
      .populate('employee', 'name employeeId department')
      .sort({ year: -1, month: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Payroll.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: records,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
  });
});

/**
 * @desc    Admin generates/creates a payroll entry for an employee for a month
 * @route   POST /api/payroll
 * @access  Private/Admin
 */
const generatePayroll = asyncHandler(async (req, res) => {
  const { employeeId, month, year, bonus = 0, overtimePay = 0, taxOverride, otherDeduction = 0 } = req.body;

  if (!employeeId || !month || !year) {
    res.status(400);
    throw new Error('employeeId, month and year are required');
  }

  const employee = await Employee.findById(employeeId);
  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  const existing = await Payroll.findOne({ employee: employeeId, month, year });
  if (existing) {
    res.status(409);
    throw new Error('Payroll already generated for this employee and period');
  }

  // Pull attendance for the month to compute late/leave deductions
  const monthStr = String(month).padStart(2, '0');
  const datePrefix = `${year}-${monthStr}`;
  const attendanceRecords = await Attendance.find({
    employee: employeeId,
    date: { $regex: `^${datePrefix}` },
  });

  const daysInMonth = new Date(year, month, 0).getDate();
  const perDaySalary = employee.salary.basic / daysInMonth;

  const unpaidLeaveDays = attendanceRecords.filter((r) => r.status === 'absent').length;
  const lateDays = attendanceRecords.filter((r) => r.status === 'late').length;
  const lateDaysBeyondAllowance = Math.max(0, lateDays - 3); // 3 grace late days per month

  const { leaveDeduction, lateDeduction } = calculateAttendanceDeductions({
    perDaySalary,
    unpaidLeaveDays,
    lateDaysBeyondAllowance,
  });

  const tax = taxOverride !== undefined ? taxOverride : Math.round(employee.salary.basic * 0.1);

  const { netSalary } = calculateNetSalary({
    basicPay: employee.salary.basic,
    allowances: employee.salary.allowances,
    bonus,
    overtimePay,
    tax,
    leaveDeduction,
    lateDeduction,
    other: otherDeduction,
  });

  const payroll = await Payroll.create({
    employee: employeeId,
    month,
    year,
    basicPay: employee.salary.basic,
    allowances: employee.salary.allowances,
    bonus,
    overtimePay,
    deductions: { tax, leaveDeduction, lateDeduction, other: otherDeduction },
    netSalary,
    status: 'generated',
    generatedAt: new Date(),
  });

  await Notification.create({
    employee: employeeId,
    type: 'payroll_generated',
    title: 'Payslip Generated',
    message: `Your payslip for ${month}/${year} has been generated. Net salary: ${netSalary}.`,
  });

  res.status(201).json({ success: true, data: payroll });
});

/**
 * @desc    Admin edits an existing payroll entry
 * @route   PUT /api/payroll/:id
 * @access  Private/Admin
 */
const updatePayroll = asyncHandler(async (req, res) => {
  const payroll = await Payroll.findById(req.params.id);
  if (!payroll) {
    res.status(404);
    throw new Error('Payroll record not found');
  }

  const editableFields = ['basicPay', 'allowances', 'bonus', 'overtimePay', 'deductions', 'status'];
  editableFields.forEach((field) => {
    if (req.body[field] !== undefined) payroll[field] = req.body[field];
  });

  const { netSalary } = calculateNetSalary({
    basicPay: payroll.basicPay,
    allowances: payroll.allowances,
    bonus: payroll.bonus,
    overtimePay: payroll.overtimePay,
    tax: payroll.deductions.tax,
    leaveDeduction: payroll.deductions.leaveDeduction,
    lateDeduction: payroll.deductions.lateDeduction,
    other: payroll.deductions.other,
  });
  payroll.netSalary = netSalary;

  await payroll.save();
  res.json({ success: true, data: payroll });
});

module.exports = { getPayroll, generatePayroll, updatePayroll };
