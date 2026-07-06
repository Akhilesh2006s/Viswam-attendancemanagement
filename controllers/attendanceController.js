const asyncHandler = require('express-async-handler');
const Attendance = require('../models/Attendance');
const OfficeLocation = require('../models/OfficeLocation');
const Notification = require('../models/Notification');
const { isWithinAllowedRadius } = require('../utils/haversine');
const { toDateKey } = require('../utils/dateUtils');
const { computeAttendanceMetrics, getOfficeStartTime } = require('../services/attendanceService');
const { ATTENDANCE_STATUS, WORK_DAY } = require('../config/constants');

/**
 * @desc    Employee check-in: validates GPS radius, stores selfie + location
 * @route   POST /api/attendance/checkin
 * @access  Private/Employee
 */
const checkIn = asyncHandler(async (req, res) => {
  const employeeId = req.user.employee._id;
  const { latitude, longitude, gpsAccuracy, deviceInfo, notes } = req.body;

  if (latitude === undefined || longitude === undefined) {
    res.status(400);
    throw new Error('GPS latitude and longitude are required');
  }
  if (!req.file) {
    res.status(400);
    throw new Error('A live selfie photo is required to check in');
  }

  const officeLocationId = req.user.employee.assignedLocation;
  if (!officeLocationId) {
    res.status(400);
    throw new Error('No office location assigned to this employee. Contact admin.');
  }

  const office = await OfficeLocation.findById(officeLocationId);
  if (!office || office.status !== 'active') {
    res.status(400);
    throw new Error('Assigned office location is invalid or inactive');
  }

  const { valid, distanceMeters } = isWithinAllowedRadius(Number(latitude), Number(longitude), office);

  if (!valid) {
    res.status(400);
    throw new Error(
      `Invalid Location. You are outside the allowed office premises (${distanceMeters}m away, allowed radius ${office.radiusMeters}m).`
    );
  }

  const dateKey = toDateKey(new Date());

  const existing = await Attendance.findOne({ employee: employeeId, date: dateKey });
  if (existing && existing.checkIn && existing.checkIn.time) {
    res.status(409);
    throw new Error('You have already checked in today');
  }

  const checkInPayload = {
    time: new Date(),
    latitude: Number(latitude),
    longitude: Number(longitude),
    gpsAccuracy: gpsAccuracy ? Number(gpsAccuracy) : undefined,
    photo: `/uploads/attendance/${req.file.filename}`,
    deviceInfo,
    locationValid: true,
  };

  let attendance;
  if (existing) {
    existing.checkIn = checkInPayload;
    existing.officeLocation = office._id;
    existing.notes = notes || existing.notes;
    attendance = await existing.save();
  } else {
    attendance = await Attendance.create({
      employee: employeeId,
      date: dateKey,
      officeLocation: office._id,
      checkIn: checkInPayload,
      status: ATTENDANCE_STATUS.PRESENT,
      notes,
    });
  }

  await Notification.create({
    employee: employeeId,
    type: 'attendance_success',
    title: 'Checked In',
    message: `You checked in successfully at ${office.name} at ${checkInPayload.time.toLocaleTimeString()}.`,
  });

  res.status(201).json({ success: true, data: attendance });
});

/**
 * @desc    Employee check-out: validates GPS, computes work hours/late/overtime
 * @route   POST /api/attendance/checkout
 * @access  Private/Employee
 */
const checkOut = asyncHandler(async (req, res) => {
  const employeeId = req.user.employee._id;
  const { latitude, longitude, gpsAccuracy, deviceInfo } = req.body;

  if (latitude === undefined || longitude === undefined) {
    res.status(400);
    throw new Error('GPS latitude and longitude are required');
  }
  if (!req.file) {
    res.status(400);
    throw new Error('A live selfie photo is required to check out');
  }

  const dateKey = toDateKey(new Date());
  const attendance = await Attendance.findOne({ employee: employeeId, date: dateKey }).populate(
    'officeLocation'
  );

  if (!attendance || !attendance.checkIn || !attendance.checkIn.time) {
    res.status(400);
    throw new Error('Cannot check out before checking in');
  }
  if (attendance.checkOut && attendance.checkOut.time) {
    res.status(409);
    throw new Error('You have already checked out today');
  }

  const office = attendance.officeLocation;
  if (!office || office.status !== 'active') {
    res.status(400);
    throw new Error('Assigned office location is invalid or inactive');
  }

  const { valid, distanceMeters } = isWithinAllowedRadius(Number(latitude), Number(longitude), office);
  if (!valid) {
    res.status(400);
    throw new Error(
      `Invalid Location. You are outside the allowed office premises (${distanceMeters}m away, allowed radius ${office.radiusMeters}m).`
    );
  }

  const locationValid = true;

  const checkOutTime = new Date();
  attendance.checkOut = {
    time: checkOutTime,
    latitude: Number(latitude),
    longitude: Number(longitude),
    gpsAccuracy: gpsAccuracy ? Number(gpsAccuracy) : undefined,
    photo: `/uploads/attendance/${req.file.filename}`,
    deviceInfo,
    locationValid,
  };

  const officeStartTime = getOfficeStartTime(attendance.checkIn.time, WORK_DAY.OFFICE_START_HOUR);
  const metrics = computeAttendanceMetrics({
    checkInTime: attendance.checkIn.time,
    checkOutTime,
    officeStartTime,
  });

  attendance.workingHours = metrics.workingHours;
  attendance.lateMinutes = metrics.lateMinutes;
  attendance.overtimeMinutes = metrics.overtimeMinutes;
  attendance.status = metrics.status;

  await attendance.save();

  await Notification.create({
    employee: employeeId,
    type: 'attendance_success',
    title: 'Checked Out',
    message: `You checked out. Working hours today: ${metrics.workingHours}h.`,
  });

  res.json({ success: true, data: attendance, distanceMeters });
});

/**
 * @desc    Get today's attendance status for the logged-in employee
 * @route   GET /api/attendance/today
 * @access  Private
 */
const getTodayAttendance = asyncHandler(async (req, res) => {
  const { employeeId } = req.query;
  if (employeeId && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view another employee\'s attendance');
  }
  const targetEmployee = employeeId || req.user.employee._id;
  const dateKey = toDateKey(new Date());
  const attendance = await Attendance.findOne({ employee: targetEmployee, date: dateKey })
    .populate('officeLocation', 'name');
  res.json({ success: true, data: attendance || null });
});

/**
 * @desc    Get attendance history with filters (self or, for admin, any employee)
 * @route   GET /api/attendance/history
 * @access  Private
 */
const getAttendanceHistory = asyncHandler(async (req, res) => {
  const { employeeId, from, to, status, page = 1, limit = 31 } = req.query;

  const targetEmployee =
    req.user.role === 'admin' && employeeId ? employeeId : req.user.employee._id;

  const query = { employee: targetEmployee };
  if (from || to) {
    query.date = {};
    if (from) query.date.$gte = from;
    if (to) query.date.$lte = to;
  }
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);

  const [records, total] = await Promise.all([
    Attendance.find(query)
      .populate('officeLocation', 'name')
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Attendance.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: records,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
  });
});

/**
 * @desc    Admin regularizes a missed checkout or corrects a record
 * @route   PUT /api/attendance/:id/regularize
 * @access  Private/Admin
 */
const regularizeAttendance = asyncHandler(async (req, res) => {
  const { checkOutTime, status, reason } = req.body;
  const attendance = await Attendance.findById(req.params.id);

  if (!attendance) {
    res.status(404);
    throw new Error('Attendance record not found');
  }

  if (checkOutTime) {
    attendance.checkOut = attendance.checkOut || {};
    attendance.checkOut.time = new Date(checkOutTime);

    if (attendance.checkIn && attendance.checkIn.time) {
      const officeStartTime = getOfficeStartTime(attendance.checkIn.time, WORK_DAY.OFFICE_START_HOUR);
      const metrics = computeAttendanceMetrics({
        checkInTime: attendance.checkIn.time,
        checkOutTime: attendance.checkOut.time,
        officeStartTime,
      });
      attendance.workingHours = metrics.workingHours;
      attendance.lateMinutes = metrics.lateMinutes;
      attendance.overtimeMinutes = metrics.overtimeMinutes;
    }
  }

  if (status) attendance.status = status;
  attendance.regularized = true;
  attendance.regularizedBy = req.user.employee._id;
  attendance.regularizationReason = reason;

  await attendance.save();
  res.json({ success: true, data: attendance });
});

module.exports = {
  checkIn,
  checkOut,
  getTodayAttendance,
  getAttendanceHistory,
  regularizeAttendance,
};
