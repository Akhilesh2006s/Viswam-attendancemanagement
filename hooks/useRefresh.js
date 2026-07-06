import { useState, useCallback } from 'react';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

export function useRefresh(fetchFn) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
      return result;
    } catch (err) {
      setError(err.message || 'Failed to load data');
      throw err;
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchFn]);

  const refresh = useCallback(() => load(true), [load]);

  return { data, loading, refreshing, error, load, refresh, setData };
}

export const getDeviceInfo = () => ({
  brand: Device.brand,
  modelName: Device.modelName,
  osName: Device.osName,
  osVersion: Device.osVersion,
  platform: Platform.OS,
});
