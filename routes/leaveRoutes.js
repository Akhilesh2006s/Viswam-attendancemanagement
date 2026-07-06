const express = require('express');
const router = express.Router();
const {
  applyLeave,
  cancelLeave,
  getLeaveHistory,
  approveLeave,
  rejectLeave,
} = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

router.use(protect);

router.post('/apply', applyLeave);
router.put('/:id/cancel', cancelLeave);
router.get('/history', getLeaveHistory);
router.put('/:id/approve', authorize(ROLES.ADMIN), approveLeave);
router.put('/:id/reject', authorize(ROLES.ADMIN), rejectLeave);

module.exports = router;
