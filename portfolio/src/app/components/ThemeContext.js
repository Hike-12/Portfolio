"use client";
import React, { createContext, useContext, useState, useEffect, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

const theme = {
  light: {
    background: '#F1EFEC',
    sectionBg: 'rgba(254, 249, 242, 0.5)',
    foreground: '#123458',
    primary: '#123458',
    secondary: '#D4C9BE',
    accent: '#123458',
    cardBg: '#FFFFFF',
    cardBorder: '#D4C9BE',
    primaryText: '#FFFFFF',
    darkBgText: '#FFFFFF',
    lightBgText: '#123458'
  },
  dark: {
    background: '#030303',
    sectionBg: 'transparent',
    foreground: '#F1EFEC',
    primary: '#D8CFC4',
    secondary: '#123458',
    accent: '#D8CFC4',
    cardBg: '#0A0A0A',
    cardBorder: '#1A1A1A',
    primaryText: '#030303',
    darkBgText: '#F1EFEC',
    lightBgText: '#030303'
  }
};

const ThemeContext = createContext();
const subscribeToHydration = () => () => {};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(true);
  const isMounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);

  useEffect(() => {
    document.documentElement.setAttribute('data-style', 'horizontal');
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  const currentTheme = darkMode ? theme.dark : theme.light;

  const toggleTheme = (style = 'horizontal') => {
    const newTheme = !darkMode ? 'dark' : 'light';

    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-style', style);
    }

    if (typeof document !== 'undefined' && document.startViewTransition) {
      document.startViewTransition(() => {
        flushSync(() => {
          document.documentElement.setAttribute('data-theme', newTheme);
          setDarkMode(!darkMode);
        });
      });
    } else {
      document.documentElement.setAttribute('data-theme', newTheme);
      setDarkMode(!darkMode);
    }
  };

  const value = {
    darkMode,
    setDarkMode,
    currentTheme,
    toggleTheme,
    isMounted
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
