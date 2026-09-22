import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { applyTheme, getStoredTheme, toggleTheme, type ThemeMode } from '../lib/theme';
import { cn } from '../lib/utils';

export default function ThemeToggle({ className }: { className?: string }) {
  const [mode, setMode] = useState<ThemeMode>(() => getStoredTheme());

  useEffect(() => {
    setMode(getStoredTheme());
  }, []);

  const cycle = () => {
    const next = toggleTheme(mode);
    setMode(next);
    applyTheme(next);
  };

  const Icon = mode === 'dark' ? Moon : Sun;
  const label = mode === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro';

  return (
    <button
      type="button"
      onClick={cycle}
      title={label}
      aria-label={label}
      className={cn(
        'p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-text-main transition-all cursor-pointer',
        className
      )}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}
