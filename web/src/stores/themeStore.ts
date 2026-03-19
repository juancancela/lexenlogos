import { create } from 'zustand';
import type { Theme } from '@lexenlogos/shared';

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

interface ThemeState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
}

const stored = (typeof localStorage !== 'undefined' && localStorage.getItem('theme')) as Theme | null;
const initial: Theme = stored || 'system';

export const useThemeStore = create<ThemeState>((set) => ({
  theme: initial,
  resolvedTheme: initial === 'system' ? getSystemTheme() : initial,

  setTheme: (theme) => {
    localStorage.setItem('theme', theme);
    const resolved = theme === 'system' ? getSystemTheme() : theme;
    set({ theme, resolvedTheme: resolved });
  },
}));

if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const state = useThemeStore.getState();
    if (state.theme === 'system') {
      useThemeStore.setState({ resolvedTheme: getSystemTheme() });
    }
  });
}
