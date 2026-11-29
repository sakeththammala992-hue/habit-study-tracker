import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { dataApi } from '../services/api';

export type ThemeName = 'dark' | 'light' | 'purple' | 'blue' | 'green' | 'pink';
const THEMES: ThemeName[] = ['dark', 'light', 'purple', 'blue', 'green', 'pink'];
interface ThemeCtx { theme: ThemeName; setTheme: (t: ThemeName) => void; accent: string; setAccent: (c: string) => void; themes: ThemeName[]; }
const Ctx = createContext<ThemeCtx>(null as any);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>((localStorage.getItem('theme') as ThemeName) || 'dark');
  const [accent, setAccentState] = useState(localStorage.getItem('accent') || '#22c55e');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.setProperty('--accent', accent);
    localStorage.setItem('theme', theme);
    localStorage.setItem('accent', accent);
  }, [theme, accent]);

  // Load saved preferences from the server once (persists after logout/login).
  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    dataApi.preferences().then(({ data }) => {
      if (data.theme) setThemeState(data.theme);
      if (data.accentColor) setAccentState(data.accentColor);
    }).catch(() => {});
  }, []);

  const setTheme = (t: ThemeName) => { setThemeState(t); dataApi.updatePreferences({ theme: t }).catch(() => {}); };
  const setAccent = (c: string) => { setAccentState(c); dataApi.updatePreferences({ accentColor: c }).catch(() => {}); };

  return <Ctx.Provider value={{ theme, setTheme, accent, setAccent, themes: THEMES }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);
