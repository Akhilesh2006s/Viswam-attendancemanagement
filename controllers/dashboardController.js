const asyncHandler = require('express-async-handler');
const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const Leave = require('../models/Leave');
const Payroll = require('../models/Payroll');
const { toDateKey } = require('../utils/dateUtils');
const { ATTENDANCE_STATUS, LEAVE_STATUS } = require('../config/constants');

/**
 * @desc    Admin dashboard summary stats
 * @route   GET /api/dashboard/admin
 * @access  Private/Admin
 */
const getAdminDashboard = asyncHandler(async (req, res) => {
  const todayKey = toDateKey(new Date());

  const [totalEmployees, todayRecords, pendingLeaves, pendingPayroll] = await Promise.all([
    Employee.countDocuments({ status: 'active' }),
    Attendance.find({ date: todayKey }),
    Leave.countDocuments({ status: LEAVE_STATUS.PENDING }),
    Payroll.countDocuments({ status: 'draft' }),
  ]);

  const present = todayRecords.filter((r) => r.checkIn && r.checkIn.time).length;
  const late = todayRecords.filter((r) => r.status === ATTENDANCE_STATUS.LATE).length;
  const checkedOut = todayRecords.filter((r) => r.checkOut && r.checkOut.time).length;
  const absent = Math.max(0, totalEmployees - present);

  // Last 30 days attendance trend for the monthly graph
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const trendRecords = await Attendance.aggregate([
    { $match: { date: { $gte: toDateKey(thirtyDaysAgo) } } },
    { $group: { _id: '$date', presentCount: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    data: {
      totalEmployees,
      today: { present, absent, late, checkedIn: present, checkedOut, workingNow: present - checkedOut },
      pendingLeaves,
      pendingPayroll,
      attendancePercentage: totalEmployees ? Number(((present / totalEmployees) * 100).toFixed(1)) : 0,
      monthlyTrend: trendRecords.map((r) => ({ date: r._id, present: r.presentCount })),
    },
  });
});

/**
 * @desc    Employee dashboard summary
 * @route   GET /api/dashboard/employee
 * @access  Private/Employee
 */
const getEmployeeDashboard = asyncHandler(async (req, res) => {
  const employeeId = req.user.employee._id;
  const todayKey = toDateKey(new Date());

  const [todayAttendance, pendingLeaves, latestPayroll, monthAttendance] = await Promise.all([
    Attendance.findOne({ employee: employeeId, date: todayKey }),
    Leave.countDocuments({ employee: employeeId, status: LEAVE_STATUS.PENDING }),
    Payroll.findOne({ employee: employeeId }).sort({ year: -1, month: -1 }),
    Attendance.find({
      employee: employeeId,
      date: { $regex: `^${todayKey.slice(0, 7)}` },
    }),
  ]);

  const presentDays = monthAttendance.filter((r) => r.checkIn && r.checkIn.time).length;
  const attendancePercentage = monthAttendance.length
    ? Number(((presentDays / monthAttendance.length) * 100).toFixed(1))
    : 0;

  res.json({
    success: true,
    data: {
      todayStatus: todayAttendance
        ? {
            checkInTime: todayAttendance.checkIn && todayAttendance.checkIn.time,
            checkOutTime: todayAttendance.checkOut && todayAttendance.checkOut.time,
            workingHours: todayAttendance.workingHours,
            status: todayAttendance.status,
          }
        : { checkInTime: null, checkOutTime: null, workingHours: 0, status: 'not_checked_in' },
      attendancePercentage,
      pendingLeaves,
      leaveBalance: req.user.employee.leaveBalance,
      salarySummary: latestPayroll
        ? { month: latestPayroll.month, year: latestPayroll.year, netSalary: latestPayroll.netSalary }
        : null,
    },
  });
});

module.exports = { getAdminDashboard, getEmployeeDashboard };
