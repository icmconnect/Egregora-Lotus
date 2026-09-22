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

