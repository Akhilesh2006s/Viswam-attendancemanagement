import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { MD3DarkTheme, MD3LightTheme, adaptNavigationTheme } from 'react-native-paper';
import { DarkTheme as NavDarkTheme, DefaultTheme as NavDefaultTheme } from '@react-navigation/native';
import { lightTheme, darkTheme } from '../constants/theme';
import { storage } from '../utils/storage';

const ThemeContext = createContext(null);

const { LightTheme: PaperNavLight, DarkTheme: PaperNavDark } = adaptNavigationTheme({
  reactNavigationLight: NavDefaultTheme,
  reactNavigationDark: NavDarkTheme,
});

export const ThemeProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState('light');

  useEffect(() => {
    storage.getThemeMode().then((saved) => {
      if (saved) setMode(saved);
    });
  }, []);

  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';

  const paperTheme = useMemo(() => {
    const base = isDark ? MD3DarkTheme : MD3LightTheme;
    const custom = isDark ? darkTheme : lightTheme;
    return {
      ...base,
      colors: { ...base.colors, ...custom.colors },
    };
  }, [isDark]);

  const navigationTheme = isDark ? PaperNavDark : PaperNavLight;

  const toggleTheme = async () => {
    const next = isDark ? 'light' : 'dark';
    setMode(next);
    await storage.setThemeMode(next);
  };

  const setThemeMode = async (newMode) => {
    setMode(newMode);
    await storage.setThemeMode(newMode);
  };

  return (
    <ThemeContext.Provider
      value={{ isDark, mode, paperTheme, navigationTheme, toggleTheme, setThemeMode }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useAppTheme must be used within ThemeProvider');
  return ctx;
};
