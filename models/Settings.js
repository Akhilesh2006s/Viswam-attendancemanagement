const mongoose = require('mongoose');

/**
 * Singleton-style settings document. There should only ever be one
 * Settings row; controllers upsert against a fixed key.
 */
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    officeStartHour: { type: Number, default: 9 },
    gracePeriodMinutes: { type: Number, default: 10 },
    standardWorkHours: { type: Number, default: 8 },
    halfDayThresholdHours: { type: Number, default: 4 },
    storageDriver: { type: String, default: 'local' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
