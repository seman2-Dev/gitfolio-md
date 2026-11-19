'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type PageTheme = 'light' | 'dark';

const STORAGE_KEY = 'gitfolio:page-theme:v1';

const PageThemeContext = createContext<{
  theme: PageTheme;
  setTheme: (theme: PageTheme) => void;
}>({
  theme: 'light',
  setTheme: () => undefined,
});

export function PageThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<PageTheme>('light');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Older builds stored under profilecraft:*; migrate the value once, then keep only the new key.
    // A legacy 'default' value simply won't match light/dark and falls back to light.
    let stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === null) {
      stored = window.localStorage.getItem('profilecraft:page-theme:v1');
      if (stored !== null) {
        window.localStorage.setItem(STORAGE_KEY, stored);
        window.localStorage.removeItem('profilecraft:page-theme:v1');
      }
    }
    if (stored === 'light' || stored === 'dark') setThemeState(stored);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    document.documentElement.dataset.pageTheme = theme;
    window.localStorage.setItem(STORAGE_KEY, theme);
  }, [loaded, theme]);

  return <PageThemeContext.Provider value={{ theme, setTheme: setThemeState }}>{children}</PageThemeContext.Provider>;
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current stroke-2">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current stroke-2">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z" />
    </svg>
  );
}

const OPTIONS: { id: PageTheme; label: string; Icon: () => JSX.Element }[] = [
  { id: 'light', label: 'Use light theme', Icon: SunIcon },
  { id: 'dark', label: 'Use dark theme', Icon: MoonIcon },
];

export function PageThemeToggle() {
  const { theme, setTheme } = useContext(PageThemeContext);

  return (
    <div className="inline-flex items-center rounded-lg border border-ink/15 bg-card p-0.5" role="group" aria-label="Page theme">
      {OPTIONS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-label={label}
          aria-pressed={theme === id}
          title={label}
          onClick={() => setTheme(id)}
          className={`grid h-7 w-7 place-items-center rounded-md transition ${
            theme === id ? 'bg-ink text-paper shadow-sm' : 'text-ink/55 hover:bg-ink/5 hover:text-ink'
          }`}
        >
          <Icon />
        </button>
      ))}
    </div>
  );
}
