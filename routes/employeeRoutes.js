const express = require('express');
const router = express.Router();
const {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  updateMyProfile,
} = require('../controllers/employeeController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

router.use(protect);

router.put('/me/profile', updateMyProfile);

router.get('/', authorize(ROLES.ADMIN), getEmployees);
router.post('/', authorize(ROLES.ADMIN), createEmployee);
router.get('/:id', getEmployeeById);
router.put('/:id', authorize(ROLES.ADMIN), updateEmployee);
router.delete('/:id', authorize(ROLES.ADMIN), deleteEmployee);

module.exports = router;
