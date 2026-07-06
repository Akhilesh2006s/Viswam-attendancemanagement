const express = require('express');
const router = express.Router();
const {
  getLocations,
  createLocation,
  updateLocation,
  deleteLocation,
} = require('../controllers/locationController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

router.use(protect);

router.get('/', getLocations);
router.post('/', authorize(ROLES.ADMIN), createLocation);
router.put('/:id', authorize(ROLES.ADMIN), updateLocation);
router.delete('/:id', authorize(ROLES.ADMIN), deleteLocation);

module.exports = router;
