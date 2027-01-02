import { useEffect, useState } from 'react';

const STORAGE_KEY = 'max-mobiles-theme';
const THEME_EVENT = 'max-mobiles-theme-change';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

function applyThemeClass(theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

export default function useTheme() {
  const [theme, setTheme] = useState(() => {
    const initial = getInitialTheme();
    applyThemeClass(initial);
    return initial;
  });

  useEffect(() => {
    applyThemeClass(theme);
  }, [theme]);

  useEffect(() => {
    const handleSync = () => {
      setTheme(getInitialTheme());
    };
    window.addEventListener(THEME_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(THEME_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
    applyThemeClass(next);
    setTheme(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
  };
}
