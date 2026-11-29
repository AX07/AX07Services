// Translates what React is about to render on a DOM element: text children and the readable attributes.
// Components keep their English strings; nothing else needs to know about languages.
import { LANG, t } from './index';

const ATTRS = ['aria-label', 'title', 'alt', 'placeholder'] as const;

export function localise(type: unknown, props: Record<string, unknown>) {
  // translate="no" (the HTML attribute) keeps an element's own text as written
  if (LANG === 'en' || !props || props.translate === 'no') return props;
  const { children } = props;
  let next: Record<string, unknown> | null = null;
  const set = (k: string, v: unknown) => ((next ??= { ...props })[k] = v);
  if (typeof children === 'string') set('children', t(children));
  else if (Array.isArray(children) && children.some((c) => typeof c === 'string')) set('children', children.map((c) => (typeof c === 'string' ? t(c) : c)));
  // Attributes only on real DOM elements: a component's props may be ids it looks things up by
  if (typeof type === 'string') for (const a of ATTRS) if (typeof props[a] === 'string') set(a, t(props[a] as string));
  return next ?? props;
}
