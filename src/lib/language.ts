import { flushSync } from 'react-dom';
import { applyLang, LANG, localePath, type Lang } from '../i18n';
import { jumpBy } from './smooth-scroll';

let chosen = LANG;
/** The language the visitor is in by their own choice: the address they came on, or their last press of a switch. */
export const visitorLang = () => chosen;
/** A visitor's own switch. setSiteLang alone changes the page for a moment (the showcase) without forgetting theirs. */
export function chooseLang(lang: Lang) {
  chosen = lang;
  setSiteLang(lang);
}

/**
 * Change the whole site's language without reloading: the address takes its prefix, React re-renders
 * from the top (App uses useLang) and the section being read stays where it was.
 */
export function setSiteLang(lang: Lang) {
  if (lang === LANG) return;
  const middle = window.innerHeight / 2;
  const anchor = Array.from(document.querySelectorAll('section')).find((s) => {
    const r = s.getBoundingClientRect();
    return r.top <= middle && r.bottom > middle;
  });
  const before = anchor?.getBoundingClientRect().top ?? 0;
  const root = document.documentElement;
  // We correct the position ourselves; the browser's own anchoring would correct it a second time
  root.style.overflowAnchor = 'none';
  const { pathname, search, hash } = window.location;
  window.history.replaceState(window.history.state, '', localePath(pathname.replace(/^\/ie(?=\/|$)/i, '') || '/', lang) + search + hash);
  flushSync(() => applyLang(lang));
  const moved = anchor ? anchor.getBoundingClientRect().top - before : 0;
  if (moved) jumpBy(moved);
  root.style.overflowAnchor = '';
}
