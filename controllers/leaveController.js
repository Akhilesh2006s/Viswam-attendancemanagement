const asyncHandler = require('express-async-handler');
const Leave = require('../models/Leave');
const Employee = require('../models/Employee');
const Notification = require('../models/Notification');
const { LEAVE_STATUS } = require('../config/constants');

const daysBetween = (start, end) =>
  Math.round((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24)) + 1;

/**
 * @desc    Employee applies for leave
 * @route   POST /api/leave/apply
 * @access  Private/Employee
 */
const applyLeave = asyncHandler(async (req, res) => {
  const { leaveType, startDate, endDate, reason } = req.body;

  if (!leaveType || !startDate || !endDate || !reason) {
    res.status(400);
    throw new Error('leaveType, startDate, endDate and reason are required');
  }
  if (new Date(startDate) > new Date(endDate)) {
    res.status(400);
    throw new Error('startDate cannot be after endDate');
  }

  const totalDays = daysBetween(startDate, endDate);

  if (['casual', 'sick', 'paid'].includes(leaveType)) {
    const balance = req.user.employee.leaveBalance?.[leaveType];
    if (balance !== undefined && totalDays > balance) {
      res.status(400);
      throw new Error(`Insufficient ${leaveType} leave balance. Available: ${balance} day(s).`);
    }
  }

  const leave = await Leave.create({
    employee: req.user.employee._id,
    leaveType,
    startDate,
    endDate,
    totalDays,
    reason,
  });

  res.status(201).json({ success: true, data: leave });
});

/**
 * @desc    Employee cancels their own pending leave request
 * @route   PUT /api/leave/:id/cancel
 * @access  Private/Employee
 */
const cancelLeave = asyncHandler(async (req, res) => {
  const leave = await Leave.findOne({ _id: req.params.id, employee: req.user.employee._id });
  if (!leave) {
    res.status(404);
    throw new Error('Leave request not found');
  }
  if (leave.status !== LEAVE_STATUS.PENDING) {
    res.status(400);
    throw new Error('Only pending leave requests can be cancelled');
  }
  leave.status = LEAVE_STATUS.CANCELLED;
  await leave.save();
  res.json({ success: true, data: leave });
});

/**
 * @desc    Get leave history (self, or all for admin with filters)
 * @route   GET /api/leave/history
 * @access  Private
 */
const getLeaveHistory = asyncHandler(async (req, res) => {
  const { employeeId, status, page = 1, limit = 20 } = req.query;

  const query = {};
  if (req.user.role === 'admin') {
    if (employeeId) query.employee = employeeId;
  } else {
    query.employee = req.user.employee._id;
  }
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [records, total] = await Promise.all([
    Leave.find(query)
      .populate('employee', 'name employeeId department')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Leave.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: records,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
  });
});

/**
 * @desc    Admin approves a leave request and deducts leave balance
 * @route   PUT /api/leave/:id/approve
 * @access  Private/Admin
 */
const approveLeave = asyncHandler(async (req, res) => {
  const leave = await Leave.findById(req.params.id);
  if (!leave) {
    res.status(404);
    throw new Error('Leave request not found');
  }
  if (leave.status !== LEAVE_STATUS.PENDING) {
    res.status(400);
    throw new Error('Only pending leave requests can be approved');
  }

  leave.status = LEAVE_STATUS.APPROVED;
  leave.reviewedBy = req.user.employee._id;
  leave.reviewedAt = new Date();
  leave.reviewNote = req.body.reviewNote;
  await leave.save();

  // Deduct from leave balance where applicable
  if (['casual', 'sick', 'paid'].includes(leave.leaveType)) {
    const employee = await Employee.findById(leave.employee);
    if (employee && employee.leaveBalance[leave.leaveType] !== undefined) {
      employee.leaveBalance[leave.leaveType] = Math.max(
        0,
        employee.leaveBalance[leave.leaveType] - leave.totalDays
      );
      await employee.save();
    }
  }

  await Notification.create({
    employee: leave.employee,
    type: 'leave_approved',
    title: 'Leave Approved',
    message: `Your ${leave.leaveType} leave from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} was approved.`,
  });

  res.json({ success: true, data: leave });
});

/**
 * @desc    Admin rejects a leave request
 * @route   PUT /api/leave/:id/reject
 * @access  Private/Admin
 */
const rejectLeave = asyncHandler(async (req, res) => {
  const leave = await Leave.findById(req.params.id);
  if (!leave) {
    res.status(404);
    throw new Error('Leave request not found');
  }
  if (leave.status !== LEAVE_STATUS.PENDING) {
    res.status(400);
    throw new Error('Only pending leave requests can be rejected');
  }

  leave.status = LEAVE_STATUS.REJECTED;
  leave.reviewedBy = req.user.employee._id;
  leave.reviewedAt = new Date();
  leave.reviewNote = req.body.reviewNote;
  await leave.save();

  await Notification.create({
    employee: leave.employee,
    type: 'leave_rejected',
    title: 'Leave Rejected',
    message: `Your ${leave.leaveType} leave request was rejected.${
      req.body.reviewNote ? ` Reason: ${req.body.reviewNote}` : ''
    }`,
  });

  res.json({ success: true, data: leave });
});

module.exports = { applyLeave, cancelLeave, getLeaveHistory, approveLeave, rejectLeave };
