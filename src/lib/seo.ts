import { LANG, localePath, translate, type Lang } from '../i18n';
/**
 * Search metadata for every public page. Used twice: the app updates the head as visitors
 * navigate, and the build writes a static HTML file per page (vite.config.ts) so crawlers and
 * link previews see the right title, description and canonical URL without running JavaScript.
 */
export const SITE_URL = 'https://www.ax07.dev';

export const HTML_LANG: Record<Lang, string> = { en: 'en-IE', es: 'es', pt: 'pt-PT' };
export const pageUrl = (path: string, lang: Lang) => SITE_URL + localePath(path, lang);
export const metaFor = (path: string, lang: Lang): PageMeta => {
  const m = PAGES[path] ?? PAGES['/'];
  return { title: translate(lang, m.title), description: translate(lang, m.description) };
};

export interface PageMeta {
  title: string;
  description: string;
}

export const PAGES: Record<string, PageMeta> = {
  '/': {
    title: 'ax07.dev | Websites with a booking system, Ireland & the Algarve',
    description:
      'Websites that turn visitors into booked clients: every booking request in one inbox, and a user dashboard for each client. A free working preview in 48 hours.',
  },
  '/work': {
    title: 'Selected work | ax07.dev',
    description:
      'Websites built from a blank page for tour operators, cafés and local businesses in Ireland and the Algarve, with the results they delivered.',
  },
  '/about': {
    title: 'About the studio | ax07.dev',
    description:
      'ax07 is an independent web studio in Ireland and the Algarve. One small team designs and engineers fast, custom websites with a booking inbox and a user dashboard for every client.',
  },
  '/privacy': { title: 'Privacy policy | ax07.dev', description: 'What data ax07 collects, why, and your rights.' },
  '/terms': { title: 'Terms of service | ax07.dev', description: 'Prices, plans, refunds and ownership for ax07 websites.' },
  '/cookies': { title: 'Cookies and storage | ax07.dev', description: 'No tracking cookies: what this site stores on your device.' },
};

/** Point the head's title, description, canonical and social tags at the current page. */
export function applyPageMeta(path: string) {
  const meta = metaFor(path, LANG);
  const url = pageUrl(path, LANG);
  document.documentElement.lang = HTML_LANG[LANG];
  document.title = meta.title;
  setTag('meta[name="description"]', 'content', meta.description);
  setTag('meta[property="og:title"]', 'content', meta.title);
  setTag('meta[property="og:description"]', 'content', meta.description);
  setTag('meta[property="og:url"]', 'content', url);
  setTag('link[rel="canonical"]', 'href', url);
}

function setTag(selector: string, attr: string, value: string) {
  document.querySelector(selector)?.setAttribute(attr, value);
}
