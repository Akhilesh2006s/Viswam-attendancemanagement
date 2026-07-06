const express = require('express');
const router = express.Router();
const { getPayroll, generatePayroll, updatePayroll } = require('../controllers/payrollController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

router.use(protect);

router.get('/', getPayroll);
router.post('/', authorize(ROLES.ADMIN), generatePayroll);
router.put('/:id', authorize(ROLES.ADMIN), updatePayroll);

module.exports = router;
