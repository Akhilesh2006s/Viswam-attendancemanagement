/**
 * App-wide constants. Centralizing these avoids magic strings/numbers
 * scattered across controllers and services.
 */
module.exports = {
  ROLES: {
    ADMIN: 'admin',
    EMPLOYEE: 'employee',
  },
  ATTENDANCE_STATUS: {
    PRESENT: 'present',
    ABSENT: 'absent',
    LEAVE: 'leave',
    HALF_DAY: 'half_day',
    LATE: 'late',
  },
  LEAVE_TYPES: ['casual', 'sick', 'paid', 'unpaid', 'emergency', 'wfh', 'half_day'],
  LEAVE_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    CANCELLED: 'cancelled',
  },
  // Standard working day config - kept here so admins can eventually
  // move these into the Settings collection without code changes.
  WORK_DAY: {
    STANDARD_HOURS: 8,
    GRACE_PERIOD_MINUTES: 10,
    OFFICE_START_HOUR: 9, // 9:00 AM
    HALF_DAY_THRESHOLD_HOURS: 4,
  },
  STORAGE_DRIVERS: {
    LOCAL: 'local',
    S3: 's3',
    CLOUDINARY: 'cloudinary',
  },
};
