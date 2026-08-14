// ThemeToggle — switches between dark and light themes. The choice is
// persisted to localStorage and applied as a data-attribute on <html> so
// CSS variables can re-skin the entire app instantly.

import React from 'react';
import { SunIcon, MoonIcon } from './icons.jsx';

const STORAGE_KEY = 'stopwatch-theme';

function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onToggle}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <span className="theme-toggle__icon" aria-hidden="true">
        {isDark ? <SunIcon width={18} height={18} /> : <MoonIcon width={18} height={18} />}
      </span>
    </button>
  );
}

/**
 * Read the saved theme from localStorage, falling back to the user's
 * OS preference. Synchronous so it can be applied before first render.
 */
export const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    /* localStorage may be unavailable (private mode, etc.) */
  }
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark';
  }
  return 'dark';
};

export const persistTheme = (theme) => {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* ignore */
  }
};

export default ThemeToggle;
