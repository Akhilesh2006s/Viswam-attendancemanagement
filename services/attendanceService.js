const { diffInHours, diffInMinutes } = require('../utils/dateUtils');
const { ATTENDANCE_STATUS, WORK_DAY } = require('../config/constants');

/**
 * Computes working hours, late minutes, overtime minutes and final
 * status once both checkIn and checkOut are present for the day.
 *
 * officeStartTime should be a Date representing today's official
 * office start time (e.g. today at 09:00) so we can measure lateness.
 */
function computeAttendanceMetrics({ checkInTime, checkOutTime, officeStartTime, settings = WORK_DAY }) {
  const workingHours = Math.max(0, diffInHours(checkInTime, checkOutTime));

  const lateMinutes = officeStartTime
    ? Math.max(0, diffInMinutes(officeStartTime, checkInTime) - settings.GRACE_PERIOD_MINUTES)
    : 0;

  const overtimeMinutes = Math.max(0, Math.round((workingHours - settings.STANDARD_HOURS) * 60));

  let status = ATTENDANCE_STATUS.PRESENT;
  if (workingHours < settings.HALF_DAY_THRESHOLD_HOURS) {
    status = ATTENDANCE_STATUS.HALF_DAY;
  } else if (lateMinutes > 0) {
    status = ATTENDANCE_STATUS.LATE;
  }

  return {
    workingHours: Number(workingHours.toFixed(2)),
    lateMinutes,
    overtimeMinutes,
    status,
  };
}

/**
 * Builds today's office start Date object given an hour (e.g. 9 => 09:00 today).
 */
function getOfficeStartTime(referenceDate, officeStartHour) {
  const d = new Date(referenceDate);
  d.setHours(officeStartHour, 0, 0, 0);
  return d;
}

module.exports = { computeAttendanceMetrics, getOfficeStartTime };
