import { createContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'blog-theme';

export const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {},
});

// Read the saved theme from localStorage. If nothing is saved yet,
// fall back to the visitor's operating system preference.
function getInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // localStorage can be blocked (e.g. private mode). Ignore and use the default.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  // Whenever the theme changes: update the <html data-theme> attribute (the CSS
  // reads it) and save the choice so it survives a page reload.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Saving failed; the theme still works for this visit.
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
