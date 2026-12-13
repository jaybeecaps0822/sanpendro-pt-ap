import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

export type DashboardWidgetId =
  | 'kpis'
  | 'soapAnalytics'
  | 'activityChart'
  | 'recentPatients'
  | 'upcomingTasks'
  | 'activityFeed';

export const DEFAULT_WIDGETS: Record<DashboardWidgetId, boolean> = {
  kpis: true,
  soapAnalytics: true,
  activityChart: true,
  recentPatients: true,
  upcomingTasks: true,
  activityFeed: true,
};

const STORAGE_KEY = 'apex.ui.preferences.v1';

interface StoredPrefs {
  theme: ThemeMode;
  reducedMotion: boolean;
  sidebarCollapsed: boolean;
  widgets: Record<DashboardWidgetId, boolean>;
}

function loadPrefs(): StoredPrefs {
  const systemDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const systemReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const fallback: StoredPrefs = {
    theme: systemDark ? 'dark' : 'light',
    reducedMotion: Boolean(systemReduced),
    sidebarCollapsed: false,
    widgets: { ...DEFAULT_WIDGETS },
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      reducedMotion: typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : fallback.reducedMotion,
      sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
      widgets: { ...DEFAULT_WIDGETS, ...(parsed.widgets ?? {}) },
    };
  } catch {
    return fallback;
  }
}

interface PreferencesContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (t: ThemeMode) => void;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  widgets: Record<DashboardWidgetId, boolean>;
  toggleWidget: (id: DashboardWidgetId) => void;
  resetWidgets: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<StoredPrefs>(loadPrefs);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', prefs.theme === 'dark');
    root.classList.toggle('reduce-motion', prefs.reducedMotion);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* ignore storage quota */
    }
  }, [prefs]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      theme: prefs.theme,
      toggleTheme: () => setPrefs((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' })),
      setTheme: (theme) => setPrefs((p) => ({ ...p, theme })),
      reducedMotion: prefs.reducedMotion,
      toggleReducedMotion: () => setPrefs((p) => ({ ...p, reducedMotion: !p.reducedMotion })),
      sidebarCollapsed: prefs.sidebarCollapsed,
      toggleSidebar: () => setPrefs((p) => ({ ...p, sidebarCollapsed: !p.sidebarCollapsed })),
      widgets: prefs.widgets,
      toggleWidget: (id) =>
        setPrefs((p) => ({
          ...p,
          widgets: { ...p.widgets, [id]: !p.widgets[id] },
        })),
      resetWidgets: () => setPrefs((p) => ({ ...p, widgets: { ...DEFAULT_WIDGETS } })),
    }),
    [prefs],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider');
  return ctx;
}
