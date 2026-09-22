export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'lotus-theme-v2';

export function getStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {}
  
  return 'dark';
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  
  document.documentElement.setAttribute('data-theme', mode);
  
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {}
}

export function toggleTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}
