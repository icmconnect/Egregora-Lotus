window.addEventListener('error', (event) => {
  console.error('[Global Error]', event.error);
  // Mostrar no DOM para debug
  const errDiv = document.createElement('div');
  errDiv.style.cssText = 'position:fixed;top:0;left:0;right:0;background:#c00;color:#fff;padding:10px;z-index:99999;font-size:12px;font-family:monospace';
  errDiv.textContent = `ERRO: ${event.message} - ${event.filename}:${event.lineno}`;
  document.body?.appendChild(errDiv);
});

// Polyfills APENAS se realmente faltar
if (typeof (window as any).crypto === 'undefined') {
  (window as any).crypto = {};
}
if (typeof (window as any).crypto.randomUUID === 'undefined') {
  let counter = 0;
  (window as any).crypto.randomUUID = () => {
    counter++;
    return `fallback-${Date.now()}-${counter}`;
  };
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

// Unregister all existing Service Workers to prevent stale registrations
navigator.serviceWorker?.getRegistrations().then(registrations => {
  registrations.forEach(reg => reg.unregister());
});
