const mongoose = require('mongoose');

/**
 * Approved office location for GPS-fenced attendance.
 * radiusMeters defines the allowed check-in radius around (lat, lng).
 */
const officeLocationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    latitude: { type: Number, required: true, min: -90, max: 90 },
    longitude: { type: Number, required: true, min: -180, max: 180 },
    radiusMeters: { type: Number, required: true, default: 100, min: 10 },
    address: { type: String, trim: true },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('OfficeLocation', officeLocationSchema);
