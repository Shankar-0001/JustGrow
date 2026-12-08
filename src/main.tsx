import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { loadPage } from './loadPage';
import './index.css';

// Partytown previously registered a worker scoped to /~partytown/. Remove only
// that legacy registration for returning visitors; preserve unrelated workers.
if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.getRegistrations().then(registrations => {
    const retired = registrations.filter(registration =>
      [registration.active, registration.waiting, registration.installing].some(worker => {
        if (!worker) return false;
        try {
          const scriptUrl = new URL(worker.scriptURL);
          return scriptUrl.origin === window.location.origin && scriptUrl.pathname.startsWith('/~partytown/');
        } catch {
          return false;
        }
      }),
    );
    return Promise.all(retired.map(registration => registration.unregister()));
  }).catch(() => { /* Service worker cleanup must never block the app. */ });
}

const root = document.getElementById('root')!;
const path = window.location.pathname;
async function start() {
const page = await loadPage(path);
if (!root.hasChildNodes()) {
  const { metadataFor } = await import('./data/metadata');
  const meta = metadataFor(path);
  document.title = meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  createRoot(root).render(<StrictMode><App path={path}>{page}</App></StrictMode>);
} else hydrateRoot(root, <StrictMode><App path={path}>{page}</App></StrictMode>);
}
void start();
