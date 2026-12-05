import type { MouseEvent } from 'react';

const EVENT = 'ax07-quiz';

/** Every "free preview" button asks the business name first (components/PreviewQuiz.tsx); a modified click still follows the link. */
export function openQuiz(e?: MouseEvent) {
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)) return;
  e?.preventDefault();
  window.dispatchEvent(new Event(EVENT));
}

export const onQuiz = (fn: () => void) => {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
};
