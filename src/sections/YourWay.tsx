import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { DashboardCard } from '../components/DashboardCard';
import { Flag } from '../components/LangToggle';
import { Headline } from '../components/Reveal';
import { LANG, type Lang } from '../i18n';
import { EASE_OUT } from '../lib/tokens';
import { chooseLang, setSiteLang, visitorLang } from '../lib/language';
import { useRange } from '../lib/motion';
import { getTheme, setTheme, toggleTheme, useTheme, type Theme } from '../lib/theme';

type Target = 'es' | 'pt' | 'theme';
/** The points of the pinned stretch where the cursor presses a switch: two languages the visitor isn't in, then
 *  back to theirs, in whatever theme the site is in; the last press flips the theme, so each pass down ends in the
 *  other one. */
const STEPS = [0.45, 0.57, 0.69, 0.8];
const THEME_STEP = STEPS.length - 1;

/** The languages those first three presses show, for a visitor reading `home`: all three get a turn, and from
 *  Spanish or Portuguese the first press switches their own language off, to English. */
const tour = (home: Lang): Lang[] => (home === 'en' ? ['es', 'pt', 'en'] : ['en', home === 'es' ? 'pt' : 'es', home]);

/**
 * Languages and light/dark, shown on the whole site and on the user dashboard: an easter egg at the
 * end of the page. Pinned: the particle logo gathers as the section arrives, turns, and rebuilds as
 * the dashboard (lib/smooth-scroll.ts, same ranges as the card's fade here). Scrolling down makes a
 * cursor click each switch in turn, whatever the visitor had chosen, every time they come down: the
 * other languages and back to theirs, then dark to light or light to dark. Scrolling up changes nothing,
 * except handing their language back if they turn round halfway. Their own clicks always work.
 */
export function YourWay() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const cardOpacity = useRange(scrollYProgress, [0.36, 0.44, 0.95, 1], [0, 1, 1, 0]);
  const cardVisibility = useTransform(cardOpacity, (o) => (o > 0.05 ? 'visible' : 'hidden'));

  const theme = useTheme();
  const reduce = useReducedMotion();
  const buttons = useRef<Partial<Record<Target, HTMLButtonElement | null>>>({});
  // The scripted cursor: which switch it is on, where that is, and whether it is pressing
  const [click, setClick] = useState<{ button: Target; x: number; y: number; phase: 'move' | 'is-hover' | 'is-down' } | null>(null);
  const timers = useRef<number[]>([]);
  const last = useRef(0);
  const clear = () => timers.current.forEach((t) => window.clearTimeout(t));
  useEffect(() => clear, []);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    // Only points passed on the way down; a fast scroll passes several and clicks the latest
    const step = STEPS.reduce((found, at, i) => (last.current < at && p >= at ? i : found), -1);
    const turnedBack = p < last.current && p < STEPS[0];
    last.current = p;
    if (turnedBack) {
      clear();
      setClick(null);
      setSiteLang(visitorLang());
    }
    if (step < 0) return;
    const flip = step === THEME_STEP;
    const lang = flip ? visitorLang() : tour(visitorLang())[step];
    // English has no switch of its own: pressing the lit one again goes back to it
    const button: Target = flip ? 'theme' : lang !== 'en' ? lang : LANG === 'es' ? 'es' : 'pt';
    // Decided now, so the press shows one definite change
    const want: Theme = getTheme() === 'dark' ? 'light' : 'dark';
    const act = () => {
      setSiteLang(lang);
      // Instant: a sweeping reveal would freeze the page mid-scroll
      if (flip) setTheme(want);
    };
    clear();
    const el = buttons.current[button];
    // Nothing to change, nothing to click
    if (!flip && lang === LANG) return setClick(null);
    if (reduce || !el) return act();
    const at = { button, x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 };
    setClick({ ...at, phase: 'move' });
    timers.current = [
      window.setTimeout(() => setClick({ ...at, phase: 'is-hover' }), 220),
      window.setTimeout(() => setClick({ ...at, phase: 'is-down' }), 420),
      window.setTimeout(act, 520),
      window.setTimeout(() => setClick({ ...at, phase: 'is-hover' }), 700),
      window.setTimeout(() => setClick(null), 1800),
    ];
  });

  const hold = (button: Target) => (el: HTMLButtonElement | null) => {
    buttons.current[button] = el;
  };
  // The site's own buttons, so a real pointer and the scripted one look the same on them
  const look = (button: Target, on: boolean) =>
    `btn !px-5 text-[14px] ${on ? 'btn-primary' : 'btn-quiet'}${click?.button === button && click.phase !== 'move' ? ` ${click.phase}` : ''}`;

  return (
    <section ref={ref} id="your-way" className="relative h-[500vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center-safe overflow-hidden gutter pt-20">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-5 lg:grid-cols-2 lg:gap-12">
          <div className="text-center lg:order-2 lg:text-left">
            <Headline
              text={[{ text: 'One user dashboard,' }, { text: 'their way.', className: 'accent-serif text-accent' }]}
              className="display text-balance text-display-2 max-lg:text-display-3"
            />
            <p className="mx-auto mt-3 max-w-[30rem] text-body text-muted max-lg:text-body-sm lg:mx-0 lg:mt-5">
              This whole page, in English, Spanish or Portuguese, light or dark. Try it.
            </p>
            <div className="relative mt-4 flex flex-wrap justify-center gap-2 lg:mt-7 lg:justify-start">
              {(['es', 'pt'] as const).map((l) => (
                <button
                  key={l}
                  ref={hold(l)}
                  type="button"
                  aria-pressed={LANG === l}
                  onClick={() => chooseLang(LANG === l ? 'en' : l)}
                  className={look(l, LANG === l)}
                >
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

          <div id="your-way-slot" className="flex h-[42svh] items-center justify-center lg:order-1 lg:h-[56svh]">
            <motion.div style={{ opacity: cardOpacity, visibility: cardVisibility }} className="flex w-full justify-center">
              <DashboardCard id="your-way-dash" lang={LANG} theme={theme} />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
