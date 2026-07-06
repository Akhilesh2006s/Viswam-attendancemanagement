import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ACCESS_TOKEN: '@viswam_access_token',
  REFRESH_TOKEN: '@viswam_refresh_token',
  USER: '@viswam_user',
  THEME: '@viswam_theme',
};

export const storage = {
  async getAccessToken() {
    return AsyncStorage.getItem(KEYS.ACCESS_TOKEN);
  },
  async setAccessToken(token) {
    return AsyncStorage.setItem(KEYS.ACCESS_TOKEN, token);
  },
  async getRefreshToken() {
    return AsyncStorage.getItem(KEYS.REFRESH_TOKEN);
  },
  async setRefreshToken(token) {
    return AsyncStorage.setItem(KEYS.REFRESH_TOKEN, token);
  },
  async getUser() {
    const raw = await AsyncStorage.getItem(KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  },
  async setUser(user) {
    return AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
  },
  async getThemeMode() {
    return AsyncStorage.getItem(KEYS.THEME);
  },
  async setThemeMode(mode) {
    return AsyncStorage.setItem(KEYS.THEME, mode);
  },
  async clearAuth() {
    await AsyncStorage.multiRemove([KEYS.ACCESS_TOKEN, KEYS.REFRESH_TOKEN, KEYS.USER]);
  },
};
