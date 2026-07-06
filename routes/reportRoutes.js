const express = require('express');
const router = express.Router();
const { exportAttendanceReport } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

router.use(protect);
router.get('/attendance', authorize(ROLES.ADMIN), exportAttendanceReport);

module.exports = router;
