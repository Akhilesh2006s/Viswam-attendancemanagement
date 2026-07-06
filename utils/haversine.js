/**
 * Haversine distance calculation between two GPS coordinates.
 * Returns distance in meters.
 */
function haversineDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Checks whether (lat, lng) is inside the allowed radius of an office location.
 * @returns {{ valid: boolean, distanceMeters: number }}
 */
function isWithinAllowedRadius(lat, lng, office) {
  const distanceMeters = haversineDistanceMeters(lat, lng, office.latitude, office.longitude);
  return {
    valid: distanceMeters <= office.radiusMeters,
    distanceMeters: Math.round(distanceMeters),
  };
}

module.exports = { haversineDistanceMeters, isWithinAllowedRadius };
