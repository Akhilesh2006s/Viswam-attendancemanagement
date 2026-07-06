const asyncHandler = require('express-async-handler');
const OfficeLocation = require('../models/OfficeLocation');

/**
 * @desc    List all office locations
 * @route   GET /api/locations
 * @access  Private
 */
const getLocations = asyncHandler(async (req, res) => {
  const locations = await OfficeLocation.find().sort({ name: 1 });
  res.json({ success: true, data: locations });
});

/**
 * @desc    Create a new office location
 * @route   POST /api/locations
 * @access  Private/Admin
 */
const createLocation = asyncHandler(async (req, res) => {
  const { name, latitude, longitude, radiusMeters, address } = req.body;

  if (!name || latitude === undefined || longitude === undefined) {
    res.status(400);
    throw new Error('name, latitude and longitude are required');
  }

  const location = await OfficeLocation.create({
    name,
    latitude,
    longitude,
    radiusMeters: radiusMeters || 100,
    address,
  });

  res.status(201).json({ success: true, data: location });
});

/**
 * @desc    Update an office location
 * @route   PUT /api/locations/:id
 * @access  Private/Admin
 */
const updateLocation = asyncHandler(async (req, res) => {
  const location = await OfficeLocation.findById(req.params.id);
  if (!location) {
    res.status(404);
    throw new Error('Location not found');
  }

  const fields = ['name', 'latitude', 'longitude', 'radiusMeters', 'address', 'status'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) location[field] = req.body[field];
  });

  await location.save();
  res.json({ success: true, data: location });
});

/**
 * @desc    Delete (deactivate) an office location
 * @route   DELETE /api/locations/:id
 * @access  Private/Admin
 */
const deleteLocation = asyncHandler(async (req, res) => {
  const location = await OfficeLocation.findById(req.params.id);
  if (!location) {
    res.status(404);
    throw new Error('Location not found');
  }
  location.status = 'inactive';
  await location.save();
  res.json({ success: true, message: 'Location deactivated' });
});

module.exports = { getLocations, createLocation, updateLocation, deleteLocation };
