import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { t } from '../i18n';
import { DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from '../lib/content';
import { onQuiz } from '../lib/quiz';
import { EASE_OUT } from '../lib/tokens';

type Pt = { x: number; y: number };

/** A point on the outline of a rounded rectangle, `u` from 0 to 1 once round it. */
function onOutline(r: DOMRect, rad: number, u: number): Pt {
  const w = r.width - 2 * rad;
  const h = r.height - 2 * rad;
  const arc = (Math.PI * rad) / 2;
  let d = u * (2 * w + 2 * h + 4 * arc);
  const at = (cx: number, cy: number, a: number, k: number): Pt => ({ x: cx + rad * Math.cos(a + k), y: cy + rad * Math.sin(a + k) });
  const { left: L, top: T, right: R, bottom: B } = r;
  if (d < w) return { x: L + rad + d, y: T };
  d -= w;
  if (d < arc) return at(R - rad, T + rad, -Math.PI / 2, d / rad);
  d -= arc;
  if (d < h) return { x: R, y: T + rad + d };
  d -= h;
  if (d < arc) return at(R - rad, B - rad, 0, d / rad);
  d -= arc;
  if (d < w) return { x: R - rad - d, y: B };
  d -= w;
  if (d < arc) return at(L + rad, B - rad, Math.PI / 2, d / rad);
  d -= arc;
  if (d < h) return { x: L, y: B - rad - d };
  d -= h;
  return at(L + rad, T + rad, Math.PI, d / rad);
}

const inside = (r: DOMRect): Pt => ({ x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height });
const easeOut = (x: number) => 1 - (1 - x) ** 3;

/** Time the particles take to gather, then to fade once the card has taken over (ms) */
const GATHER = 1000;
const FADE = 1500;

/**
 * The "free preview" question: every such button opens this small card, drawn out of particles that fly in
 * from the whole screen and settle on its outline, the field and the button before the real card fades in.
 * The answer fills the WhatsApp message (the same one as the form at the end of the page).
 */
export function PreviewQuiz() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [business, setBusiness] = useState('');
  const reduce = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const words = useRef<HTMLDivElement>(null);

  useEffect(() => onQuiz(() => setOpen(true)), []);
  const close = () => {
    setOpen(false);
    setReady(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // The particles
  useEffect(() => {
    if (!open) return;
    if (reduce) return setReady(true);
    const cv = canvas.current;
    const els = { card: card.current, input: input.current, button: button.current, words: words.current };
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx || !els.card || !els.input || !els.button || !els.words) return setReady(true);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.scale(dpr, dpr);

    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue('--color-fg').trim() || '#111';
    const accent = css.getPropertyValue('--color-accent').trim() || '#047857';
    const rad = (el: HTMLElement) => Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, el.offsetHeight / 2);
    const shapes: { n: number; color: string; to: () => Pt }[] = [
      { n: 360, color: ink, to: () => onOutline(els.card!.getBoundingClientRect(), rad(els.card!), Math.random()) },
      { n: 150, color: ink, to: () => onOutline(els.input!.getBoundingClientRect(), rad(els.input!), Math.random()) },
      { n: 170, color: accent, to: () => inside(els.button!.getBoundingClientRect()) },
      { n: 200, color: ink, to: () => inside(els.words!.getBoundingClientRect()) },
    ];
    const dots = shapes.flatMap((s) =>
      Array.from({ length: s.n }, () => {
        const to = s.to();
        return { to, from: { x: Math.random() * W, y: Math.random() * H }, delay: Math.random() * 320, color: s.color, size: 1.2 + Math.random() * 1.4 };
      }),
    );

    const start = performance.now();
    let raf = 0;
    let shown = false;
    const frame = (now: number) => {
      const ms = now - start;
      if (!shown && ms > GATHER - 150) {
        shown = true;
        setReady(true);
      }
      ctx.clearRect(0, 0, W, H);
      const alpha = ms < GATHER ? 1 : Math.max(0, 1 - (ms - GATHER) / (FADE - GATHER));
      for (const d of dots) {
        const k = easeOut(Math.min(1, Math.max(0, (ms - d.delay) / 700)));
        ctx.globalAlpha = alpha * (0.35 + 0.65 * k);
        ctx.fillStyle = d.color;
        ctx.fillRect(d.from.x + (d.to.x - d.from.x) * k, d.from.y + (d.to.y - d.from.y) * k, d.size, d.size);
      }
      if (ms < FADE) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [open, reduce]);

  useEffect(() => {
    if (ready) input.current?.focus({ preventScroll: true });
  }, [ready]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    window.open(whatsappLink(t(DEFAULT_WHATSAPP_MESSAGE) + business.trim()), '_blank', 'noopener,noreferrer');
    close();
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="quiz"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-5"
        >
          <div onClick={close} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
          <motion.div
            ref={card}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quiz-title"
            animate={{ opacity: ready ? 1 : 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="card relative w-full max-w-md !bg-surface p-7 text-left sm:p-9"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-raised text-muted transition-colors hover:text-fg"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
            <div ref={words} className="pr-10">
              <span className="eyebrow">Free 48-hour preview</span>
              <h2 id="quiz-title" className="display mt-2 text-title-lg">
                What’s your business called?
              </h2>
              <p className="mt-3 text-body-sm text-muted">Type its name or website. We’ll open WhatsApp with it filled in.</p>
            </div>
            <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
              <label htmlFor="quiz-business" className="sr-only">
                Your business name or website
              </label>
              <input
                ref={input}
                id="quiz-business"
                value={business}
                onChange={(e) => setBusiness(e.target.value)}
                placeholder="Your business name or website"
                autoComplete="organization"
                className="min-h-[52px] rounded-full border border-line-strong bg-surface px-5 text-[15px] text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
              />
              <button ref={button} type="submit" className="btn btn-primary">
                Open WhatsApp
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
