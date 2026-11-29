/**
 * Three languages, English by default: /es and /pt prefix the address. The language can change while
 * the page is open (lib/language.ts), so call t() while rendering or acting, never at module level.
 * Keys are the English strings; a missing one shows in English. New copy: add it to es.json and
 * pt.json, then `node scripts/i18n-strings.mjs --missing`.
 */
// shortcut: both dictionaries ship to every visitor (~12 KB gzipped), load per language if it grows
import { useSyncExternalStore } from 'react';
import es from './es.json';
import pt from './pt.json';

export type Lang = 'en' | 'es' | 'pt';
export const LANGS: readonly Lang[] = ['en', 'es', 'pt'];
const PREFIX = /^\/(es|pt)(?=\/|$)/i;
const here = typeof window === 'undefined' ? '/' : window.location.pathname;
export const langOf = (path: string) => (path.match(PREFIX)?.[1].toLowerCase() ?? 'en') as Lang;
const LOCALES: Record<Lang, string> = { en: 'en-IE', es: 'es-ES', pt: 'pt-PT' };
export let LANG = langOf(here);
export let LOCALE = LOCALES[LANG];

const listeners = new Set<() => void>();
/** Switch the language in use and tell React. Visitors' switches go through lib/language.ts. */
export function applyLang(lang: Lang) {
  LANG = lang;
  LOCALE = LOCALES[lang];
  listeners.forEach((fn) => fn());
}
/** Used at the top of the app: a change re-renders everything below, which re-translates it. */
export const useLang = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
    () => LANG,
    () => 'en' as Lang,
  );
export const DICTS: Record<Lang, Record<string, string>> = { en: {}, es, pt };

export function translate(lang: Lang, text: string, vars?: Record<string, string | number>) {
  const key = text.replace(/\s+/g, ' ').trim();
  const hit = DICTS[lang][key];
  // Keep the spaces around the text: JSX relies on them between neighbouring pieces
  let out = hit === undefined ? text : (text.match(/^\s*/)?.[0] ?? '') + hit + (text.match(/\s*$/)?.[0] ?? '');
  for (const [k, v] of Object.entries(vars ?? {})) out = out.replaceAll(`{${k}}`, String(v));
  return out;
}
export const t = (text: string, vars?: Record<string, string | number>) => translate(LANG, text, vars);

/** An in-app address in the current (or given) language: ('/work', 'es') -> '/es/work'. */
export function localePath(to: string, lang: Lang = LANG) {
  const bare = to.replace(PREFIX, '') || '/';
  if (lang === 'en') return bare;
  return bare === '/' ? `/${lang}` : bare.startsWith('/#') ? `/${lang}${bare.slice(1)}` : `/${lang}${bare}`;
}
