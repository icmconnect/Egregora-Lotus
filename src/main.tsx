// Polyfills para Safari antigo (iOS < 15.4)
if (typeof window !== 'undefined') {
  if (typeof (window as any).crypto === 'undefined') {
    (window as any).crypto = {};
  }
  if (!window.crypto?.randomUUID) {
    (window.crypto as any).randomUUID = () => {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    };
  }
  if (!Array.prototype.at) {
    (Array.prototype as any).at = function (n: number) {
      const len = this.length;
      const idx = n < 0 ? len + n : n;
      return this[idx];
    };
  }
  if (typeof (window as any).structuredClone === 'undefined') {
    (window as any).structuredClone = (obj: any) => JSON.parse(JSON.stringify(obj));
  }
}

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyTheme, getStoredTheme } from './lib/theme';

// Limpar chave antiga (one-shot)
try {
  localStorage.removeItem('lotus-theme');
} catch {}

// Apply saved or system theme immediately before rendering
applyTheme(getStoredTheme());

// TypeScript global window declarations
declare global {
  interface Window {
    deferredPrompt?: any;
  }
}

// Intercept beforeinstallprompt for custom install UX
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.deferredPrompt = e;
  // Dispatch custom event to notify components
  window.dispatchEvent(new Event('pwa-installable'));
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
