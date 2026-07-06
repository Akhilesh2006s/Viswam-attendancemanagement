const asyncHandler = require('express-async-handler');
const { Parser } = require('json2csv');
const ExcelJS = require('exceljs');
const Attendance = require('../models/Attendance');

/**
 * @desc    Export attendance report as CSV or Excel
 * @route   GET /api/reports/attendance?format=csv|excel&from=&to=&employeeId=&department=
 * @access  Private/Admin
 */
const exportAttendanceReport = asyncHandler(async (req, res) => {
  const { format = 'csv', from, to, employeeId } = req.query;

  const query = {};
  if (from || to) {
    query.date = {};
    if (from) query.date.$gte = from;
    if (to) query.date.$lte = to;
  }
  if (employeeId) query.employee = employeeId;

  const records = await Attendance.find(query)
    .populate('employee', 'name employeeId department')
    .populate('officeLocation', 'name')
    .sort({ date: 1 });

  const rows = records.map((r) => ({
    employeeId: r.employee ? r.employee.employeeId : '',
    name: r.employee ? r.employee.name : '',
    department: r.employee ? r.employee.department : '',
    date: r.date,
    officeLocation: r.officeLocation ? r.officeLocation.name : '',
    checkInTime: r.checkIn && r.checkIn.time ? new Date(r.checkIn.time).toLocaleString() : '',
    checkOutTime: r.checkOut && r.checkOut.time ? new Date(r.checkOut.time).toLocaleString() : '',
    workingHours: r.workingHours,
    lateMinutes: r.lateMinutes,
    overtimeMinutes: r.overtimeMinutes,
    status: r.status,
  }));

  if (format === 'excel') {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Attendance');
    sheet.columns = Object.keys(rows[0] || { employeeId: '' }).map((key) => ({
      header: key,
      key,
      width: 20,
    }));
    sheet.addRows(rows);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=attendance_report.xlsx');
    await workbook.xlsx.write(res);
    return res.end();
  }

  // Default: CSV
  const parser = new Parser();
  const csv = parser.parse(rows);
  res.header('Content-Type', 'text/csv');
  res.attachment('attendance_report.csv');
  res.send(csv);
});

module.exports = { exportAttendanceReport };
