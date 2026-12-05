import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Flag } from '../components/LangToggle';
import { EASE_OUT } from '../lib/tokens';
import { LANG, type Lang } from '../i18n';
import { chooseLang, setSiteLang, visitorLang } from '../lib/language';
import { jumpBy } from '../lib/smooth-scroll';
import { getTheme, setTheme, toggleTheme, useTheme, type Theme } from '../lib/theme';

type Target = 'es' | 'pt' | 'theme';
/** Ms after the row comes into view at which the cursor presses each switch: two languages the visitor isn't
 *  in, then back to theirs; the last press flips the theme, so each visit ends in the other one. */
const STEPS = [500, 2300, 4100, 5900];
const THEME_STEP = STEPS.length - 1;

/** The languages those first three presses show, for a visitor reading `home`: all three get a turn, and from
 *  Spanish or Portuguese the first press switches their own language off, to English. */
const tour = (home: Lang): Lang[] => (home === 'en' ? ['es', 'pt', 'en'] : ['en', home === 'es' ? 'pt' : 'es', home]);

/**
 * Languages and light/dark: an easter egg above the footer banner. When the row scrolls into view a cursor
 * clicks each switch in turn, whatever the visitor had chosen, every time they come down. Leaving halfway
 * hands their language back. Their own clicks always work, and stop the cursor.
 */
export function LangThemeEgg() {
  const row = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const reduce = useReducedMotion();
  const buttons = useRef<Partial<Record<Target, HTMLButtonElement | null>>>({});
  // The scripted cursor: which switch it is on, where that is, and whether it is pressing
  const [click, setClick] = useState<{ button: Target; x: number; y: number; phase: 'move' | 'is-hover' | 'is-down' } | null>(null);
  const timers = useRef<number[]>([]);
  const running = useRef(false);
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const press = (step: number) => {
    const flip = step === THEME_STEP;
    const lang = flip ? visitorLang() : tour(visitorLang())[step];
    // English has no switch of its own: pressing the lit one again goes back to it
    const button: Target = flip ? 'theme' : lang !== 'en' ? lang : LANG === 'es' ? 'es' : 'pt';
    // Decided now, so the press shows one definite change
    const want: Theme = getTheme() === 'dark' ? 'light' : 'dark';
    const act = () => {
      const top = row.current?.getBoundingClientRect().top ?? 0;
      setSiteLang(lang);
      // Instant: a sweeping reveal would freeze the page mid-scroll
      if (flip) setTheme(want);
      // The new words re-wrap the footer above: keep this row where the visitor is looking at it
      const moved = (row.current?.getBoundingClientRect().top ?? 0) - top;
      if (moved) jumpBy(moved);
    };
    const el = buttons.current[button];
    // Nothing to change, nothing to click
    if (!flip && lang === LANG) return setClick(null);
    if (reduce || !el) return act();
    const at = { button, x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 };
    setClick({ ...at, phase: 'move' });
    const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    later(220, () => setClick({ ...at, phase: 'is-hover' }));
    later(420, () => setClick({ ...at, phase: 'is-down' }));
    later(520, act);
    later(700, () => setClick({ ...at, phase: 'is-hover' }));
    later(1500, () => setClick(null));
  };

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    // Starts when the row is fully in view, ends only when it is fully out: a shift of a few pixels
    // while the words change must not read as leaving and restart the show
    const io = new IntersectionObserver(
      ([entry]) => {
        const seen = entry.intersectionRatio;
        if (seen >= 0.9 && !running.current) {
          running.current = true;
          STEPS.forEach((ms, i) => timers.current.push(window.setTimeout(() => press(i), ms)));
        } else if (seen === 0 && running.current) {
          running.current = false;
          clear();
          setClick(null);
          setSiteLang(visitorLang());
        }
      },
      { threshold: [0, 0.9] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clear();
    };
    // press reads only refs and module state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hold = (button: Target) => (el: HTMLButtonElement | null) => {
    buttons.current[button] = el;
  };
  // The site's own buttons, so a real pointer and the scripted one look the same on them
  const look = (button: Target, on: boolean) =>
    `btn !px-5 text-[14px] ${on ? 'btn-primary' : 'btn-quiet'}${click?.button === button && click.phase !== 'move' ? ` ${click.phase}` : ''}`;

  return (
    <div className="mx-auto mt-10 max-w-6xl text-center">
      <p className="text-[14px] text-muted">This whole page, in English, Spanish or Portuguese, light or dark. Try it.</p>
      <div ref={row} onPointerDown={clear} className="relative mt-4 flex flex-wrap justify-center gap-2">
        {(['es', 'pt'] as const).map((l) => (
          <button key={l} ref={hold(l)} type="button" aria-pressed={LANG === l} onClick={() => chooseLang(LANG === l ? 'en' : l)} className={look(l, LANG === l)}>
            <Flag lang={l} />
            <span translate="no">{l === 'es' ? 'Español' : 'Português'}</span>
          </button>
        ))}
        <button
          ref={hold('theme')}
          type="button"
          aria-pressed={theme === 'dark'}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
          }}
          className={look('theme', theme === 'dark')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7z" />
          </svg>
          Dark mode
        </button>

        <AnimatePresence>
          {click && (
            // Its tip sits on the middle of the switch it is clicking
            <motion.span
              key="cursor"
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-20"
              initial={{ opacity: 0, x: click.x + 80, y: click.y + 90 }}
              animate={{ opacity: 1, x: click.x, y: click.y }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
            >
              {click.phase === 'is-down' && (
                <motion.span
                  className="absolute -left-6 -top-6 h-12 w-12 rounded-full border-2 border-accent-bright bg-accent-bright/25"
                  initial={{ scale: 0.2, opacity: 1 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              )}
              <motion.svg viewBox="0 0 24 24" className="relative h-9 w-9 drop-shadow-lg" animate={{ scale: click.phase === 'is-down' ? 0.78 : 1 }} style={{ originX: 0, originY: 0 }}>
                <path d="M2 2l7.2 18.2 2.6-7.4 7.4-2.6z" fill="#fff" stroke="#111" strokeWidth="1.5" strokeLinejoin="round" />
              </motion.svg>
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
