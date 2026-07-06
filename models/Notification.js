const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'attendance_success',
        'attendance_failed',
        'leave_approved',
        'leave_rejected',
        'payroll_generated',
        'general',
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ employee: 1, read: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
