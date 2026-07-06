import { useState, useCallback } from 'react';
import * as Location from 'expo-location';

export function useLocation() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getCurrentLocation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission is required to mark attendance.');
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const result = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        gpsAccuracy: pos.coords.accuracy,
      };
      setLocation(result);
      return result;
    } catch (err) {
      const message = err.message || 'Failed to get GPS location';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { location, loading, error, getCurrentLocation };
}
