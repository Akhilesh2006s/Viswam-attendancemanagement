const express = require('express');
const router = express.Router();
const {
  checkIn,
  checkOut,
  getTodayAttendance,
  getAttendanceHistory,
  regularizeAttendance,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { ROLES } = require('../config/constants');

router.use(protect);

router.post('/checkin', upload.single('photo'), checkIn);
router.post('/checkout', upload.single('photo'), checkOut);
router.get('/today', getTodayAttendance);
router.get('/history', getAttendanceHistory);
router.put('/:id/regularize', authorize(ROLES.ADMIN), regularizeAttendance);

module.exports = router;
