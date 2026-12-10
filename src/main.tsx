import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
// Self-hosted fonts: served from our own domain with the page, no third-party round trips.
// Each file is split by unicode-range, so browsers only download the Latin subset they need.
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/inter-tight/wght.css';
import '@fontsource/instrument-serif/400-italic.css';
import App from './App';
import './index.css';

// Admin and client previews are private: keep them out of the stats (portfolio views still count)
const isPrivate = (url: string) => {
  const u = new URL(url, window.location.origin);
  return /\/(admin|demo\/)/.test(u.pathname) && u.searchParams.get('view') !== 'work';
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Analytics beforeSend={(event) => (isPrivate(event.url) ? null : event)} />
    <SpeedInsights beforeSend={(event) => (isPrivate(event.url) ? null : event)} />
  </StrictMode>,
);

// the main button's highlight follows the pointer
addEventListener(
  'pointermove',
  (e) => {
    const b = (e.target as Element).closest?.<HTMLElement>('.btn-primary, .btn-light');
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--x', `${e.clientX - r.left}px`);
    b.style.setProperty('--y', `${e.clientY - r.top}px`);
  },
  { passive: true },
);
