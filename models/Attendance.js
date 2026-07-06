const mongoose = require('mongoose');
const { ATTENDANCE_STATUS } = require('../config/constants');

const attendanceEventSchema = new mongoose.Schema(
  {
    time: Date,
    latitude: Number,
    longitude: Number,
    gpsAccuracy: Number,
    photo: String,
    deviceInfo: String,
    locationValid: { type: Boolean, default: false },
  },
  { _id: false }
);

/**
 * One Attendance document per employee per calendar day.
 * checkIn/checkOut are sub-documents capturing the full context
 * (selfie, GPS, device) required by the attendance rules.
 */
const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    date: { type: String, required: true }, // stored as YYYY-MM-DD for uniqueness/indexing
    officeLocation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'OfficeLocation',
    },
    checkIn: attendanceEventSchema,
    checkOut: attendanceEventSchema,
    workingHours: { type: Number, default: 0 }, // decimal hours
    lateMinutes: { type: Number, default: 0 },
    overtimeMinutes: { type: Number, default: 0 },
    status: {
      type: String,
      enum: Object.values(ATTENDANCE_STATUS),
      default: ATTENDANCE_STATUS.ABSENT,
    },
    notes: String,
    regularized: { type: Boolean, default: false },
    regularizedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    regularizationReason: String,
  },
  { timestamps: true }
);

// One attendance record per employee per day
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
