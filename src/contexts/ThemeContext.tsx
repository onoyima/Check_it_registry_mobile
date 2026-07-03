import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { colors as lightColors, darkColors } from '../constants/theme';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  theme: ThemeMode;
  colors: typeof lightColors;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemColorScheme = useColorScheme();
  const [theme, setThemeState] = useState<ThemeMode>('light');

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const stored = await SecureStore.getItemAsync('theme');
      if (stored === 'light' || stored === 'dark') {
        setThemeState(stored);
      } else if (systemColorScheme === 'dark') {
        setThemeState('dark');
      }
    } catch {
      if (systemColorScheme === 'dark') setThemeState('dark');
    }
  };

  const toggleTheme = async () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setThemeState(next);
    await SecureStore.setItemAsync('theme', next).catch(() => {});
  };

  const setTheme = async (mode: ThemeMode) => {
    setThemeState(mode);
    await SecureStore.setItemAsync('theme', mode).catch(() => {});
  };

  const colors = theme === 'dark' ? { ...lightColors, ...darkColors } as typeof lightColors : lightColors;
  const isDark = theme === 'dark';

  return (
    <ThemeContext.Provider value={{ theme, colors, isDark, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
