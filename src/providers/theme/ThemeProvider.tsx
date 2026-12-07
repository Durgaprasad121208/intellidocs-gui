'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ConfigProvider, App, ThemeConfig } from 'antd';
import { darkThemeConfig, lightThemeConfig } from './themeConfig';
import { NotificationProvider } from '@/lib/utils/notification';

export interface ThemeContextType {
  isDarkMode: boolean;
  toggleTheme: () => void;
  setTheme: (mode: 'dark' | 'light') => void;
  themeMode: 'dark' | 'light';
}

const ThemeContext = createContext<ThemeContextType>({
  isDarkMode: false,
  toggleTheme: () => {},
  setTheme: () => {},
  themeMode: 'light',
});

export const useTheme = () => useContext(ThemeContext);

export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultMode?: 'dark' | 'light';
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  defaultMode = 'light',
}) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(defaultMode === 'dark');

  useEffect(() => {
    const saved = localStorage.getItem('app_theme');
    if (saved === 'dark' || saved === 'light') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsDarkMode(saved === 'dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('app_theme', next ? 'dark' : 'light');
      return next;
    });
  };

  const setTheme = (mode: 'dark' | 'light') => {
    setIsDarkMode(mode === 'dark');
    localStorage.setItem('app_theme', mode);
  };

  useEffect(() => {
    const themeClass = isDarkMode ? 'dark-theme' : 'light-theme';
    const removeClass = isDarkMode ? 'light-theme' : 'dark-theme';

    document.body.classList.add(themeClass);
    document.body.classList.remove(removeClass);

    document.documentElement.classList.add(isDarkMode ? 'dark' : 'light');
    document.documentElement.classList.remove(isDarkMode ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const currentThemeConfig: ThemeConfig = isDarkMode ? darkThemeConfig : lightThemeConfig;

  return (
    <ThemeContext.Provider
      value={{
        isDarkMode,
        toggleTheme,
        setTheme,
        themeMode: isDarkMode ? 'dark' : 'light',
      }}
    >
      <ConfigProvider theme={currentThemeConfig}>
        <App>
          <NotificationProvider>{children}</NotificationProvider>
        </App>
      </ConfigProvider>
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
