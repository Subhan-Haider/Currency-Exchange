/// <reference types="vite/client" />
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

async function configureServiceWorker() {
  if (!('serviceWorker' in navigator) || !window.location.protocol.startsWith('http')) return;

  if (import.meta.env.DEV) {
    // An installed production worker can serve outdated files on a local dev
    // origin. Remove this app's worker and caches so Vite can update normally.
    const registrations = await navigator.serviceWorker.getRegistrations();
    const isAppWorker = (worker: ServiceWorker | null) =>
      worker !== null && new URL(worker.scriptURL).pathname === '/sw.js';
    const wasControlled = isAppWorker(navigator.serviceWorker.controller);

    await Promise.all(registrations
      .filter((registration) => isAppWorker(registration.active) ||
        isAppWorker(registration.waiting) || isAppWorker(registration.installing))
      .map((registration) => registration.unregister()));

    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('currency-app-cache-'))
      .map((key) => caches.delete(key)));

    if (wasControlled) window.location.reload();
    return;
  }

  const registration = await navigator.serviceWorker.register('/sw.js');
  await registration.update();
}

window.addEventListener('load', () => {
  configureServiceWorker().catch((error) => {
    console.warn('Currency app service worker:', error);
  });
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
