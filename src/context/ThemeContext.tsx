'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  isTransitioning: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
  setTheme: () => {},
  isTransitioning: false,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Helper to dynamically update browser tab favicon and Apple touch icon
  const updateDynamicFavicon = useCallback((targetTheme: Theme) => {
    if (typeof document === 'undefined') return;

    const iconHref = '/turtle-logo.png';

    // 1. Update standard and shortcut icons
    const iconSelectors = ["link[rel='icon']", "link[rel='shortcut icon']", "link[rel*='icon']"];
    let updatedAny = false;

    iconSelectors.forEach((selector) => {
      const elements = document.querySelectorAll<HTMLLinkElement>(selector);
      elements.forEach((link) => {
        link.href = `${iconHref}?v=${Date.now()}`;
        updatedAny = true;
      });
    });

    if (!updatedAny) {
      const newIcon = document.createElement('link');
      newIcon.rel = 'icon';
      newIcon.type = 'image/png';
      newIcon.href = iconHref;
      document.head.appendChild(newIcon);
    }

    // 2. Update Apple Touch Icons
    const appleIcons = document.querySelectorAll<HTMLLinkElement>("link[rel*='apple-touch-icon']");
    appleIcons.forEach((link) => {
      link.href = iconHref;
    });
  }, []);

  // Apple-grade smooth theme switcher with transition orchestrator
  const applyTheme = useCallback(
    (next: Theme, animate = true) => {
      setThemeState(next);

      try {
        localStorage.setItem('alawi_theme', next);
      } catch {}

      if (typeof document !== 'undefined') {
        const root = document.documentElement;

        if (animate) {
          setIsTransitioning(true);
          root.classList.add('theme-transitioning');
        }

        // Toggle Tailwind dark class on html element
        root.classList.toggle('dark', next === 'dark');

        // Dynamically switch the browser favicon
        updateDynamicFavicon(next);

        if (animate) {
          setTimeout(() => {
            root.classList.remove('theme-transitioning');
            setIsTransitioning(false);
          }, 480);
        }
      }
    },
    [updateDynamicFavicon]
  );

  // Initialize on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('alawi_theme') as Theme | null;
      if (saved === 'dark' || saved === 'light') {
        applyTheme(saved, false);
      } else {
        // Default to clean light mode
        applyTheme('light', false);
      }
    } catch {
      applyTheme('light', false);
    }
    setMounted(true);
  }, [applyTheme]);

  const toggleTheme = useCallback(() => {
    const next = theme === 'light' ? 'dark' : 'light';
    applyTheme(next, true);
  }, [theme, applyTheme]);

  const setTheme = useCallback(
    (next: Theme) => {
      if (next === theme) return;
      applyTheme(next, true);
    },
    [theme, applyTheme]
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, isTransitioning }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
