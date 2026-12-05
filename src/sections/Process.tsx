import { useEffect, useRef, useState, type ReactNode } from 'react';
import { openQuiz } from '../lib/quiz';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { Eyebrow, Headline, Reveal, RevealGroup, RevealItem } from '../components/Reveal';

/** A preview we built from public information only, before the first conversation */
const EXAMPLE = { name: 'Miguel Reis Digital Dentistry', url: 'https://digital-dentistry-ten.vercel.app/' };
import { DEFAULT_WHATSAPP_MESSAGE, processSteps, whatsappLink } from '../lib/content';
import { railPulse } from '../lib/rail';
import { StepBar } from '../components/StepBar';
import { EASE_OUT } from '../lib/tokens';
import { useMinWidth } from '../lib/motion';

// Share of the pinned stretch before the first step lights (the whole section is seen first) and after the last
const HOLD = 0.12;
const TAIL = 0.1;

/**
 * A step card's way in. Phones (`stacked`): one card at a time; the one on screen lifts away and fades out, then the
 * next rises into its place, so two cards' words never sit on top of each other and the stack never rests halfway.
 * Wide screens: it rises in when its step is reached and stays, and leaves again on the way back up.
 */
function Slide({ at, pos, stacked, reached, children }: { at: number; pos: MotionValue<number>; stacked: boolean; reached: boolean; children: ReactNode }) {
  const d = useTransform(pos, (v) => at - v);
  const opacity = useTransform(d, (v) => Math.max(0, 1 - Math.abs(v) * 2));
  const y = useTransform(d, (v) => `${Math.max(-1, Math.min(1, v)) * (v > 0 ? 56 : 28)}%`);
  const scale = useTransform(d, (v) => 1 - Math.min(1, Math.abs(v)) * 0.08);
  const visibility = useTransform(opacity, (o) => (o > 0.01 ? 'visible' : 'hidden'));
  // Two keyed boxes: the first render assumes a phone, and motion would keep the phone's styles on a reused one
  return stacked ? (
    <motion.div key="stacked" style={{ y, scale, opacity, visibility }}>
      {children}
    </motion.div>
  ) : (
    <motion.div
      key="wide"
      initial={false}
      animate={reached ? { opacity: 1, y: 0, visibility: 'visible' } : { opacity: 0, y: 48, transitionEnd: { visibility: 'hidden' } }}
      transition={{ duration: 0.6, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

/**
 * "Your free preview", pinned like "See it work": the section is taller than the screen and its content stays put
 * (sticky) while the visitor scrolls through it, so the normal scroll plays the steps: each one lights up and the line
 * draws on to it, and a step bar shows how far along it is. Nothing takes over the scroll wheel, so it can't get stuck.
 * Phones show one step at a time in the same pinned frame. Reduced motion shows every step as done.
 */
export function Process() {
  const section = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const n = processSteps.length;
  // -1 before the first step, then the lit step
  const [active, setActive] = useState(reduce ? n - 1 : -1);
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const phone = !useMinWidth(1024);
  // Which card the phone stack shows: the scroll picks it, a spring plays the swap at its own pace
  const shown = useMotionValue(Math.max(0, active));
  useEffect(() => shown.set(Math.max(0, active)), [active, shown]);
  const pos = useSpring(shown, { stiffness: 90, damping: 20, mass: 0.7 });
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (reduce) return;
    const next = p < HOLD ? -1 : Math.min(n - 1, Math.floor(((p - HOLD) / (1 - HOLD - TAIL)) * n));
    setActive((prev) => {
      // Story beat: each step reached on the way down ripples the field gathered along the line
      if (next > prev && next >= 0 && window.innerWidth >= 1024)
        railPulse({ tone: 'accent', size: next === n - 1 ? 'lg' : 'sm', label: `${processSteps[next].step} · ${processSteps[next].title}` });
      return next;
    });
  });

  const line = (active + 1) / n;
  const ref = useRef<HTMLDivElement>(null);

  return (
    <section ref={section} id="process" className="relative h-[340vh] max-lg:h-[400vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center-safe overflow-hidden gutter pb-4 pt-20">
      <div className="relative isolate mx-auto w-full max-w-6xl">
        <Eyebrow index="04" className="mb-3 sm:mb-5">
          Your free preview
        </Eyebrow>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-14">
          <Headline
            text={[{ text: 'See it working' }, { text: 'before you pay.', className: 'text-accent' }]}
            className="display max-w-3xl text-balance text-display-2 lg:[@media(max-height:900px)]:text-display-3"
          />
          <Reveal delay={0.1}>
            <p className="max-w-md text-body text-muted max-lg:hidden">
              Send us your business name. Within 48 hours you get a link to your own site, built and working. You decide after
              you’ve used it.
            </p>
            {/* Desktop: the actions sit beside the headline, so the pinned section fits short screens */}
            <PreviewActions className="mt-6 hidden lg:flex" />
          </Reveal>
        </div>

        <div ref={ref} className="relative mt-6 lg:mt-12 lg:[@media(max-height:900px)]:mt-8">
          {/* Track + drawn line: horizontal on desktop, vertical on mobile */}
          <div aria-hidden="true" className="absolute left-[11px] top-2 bottom-2 w-px bg-line lg:left-0 lg:right-0 lg:top-[11px] lg:bottom-auto lg:h-px lg:w-auto">
            <motion.div data-scene-target="process" data-scene-line="1" data-scene-pad="3" data-scene-share="0.35" initial={false} animate={{ scaleY: line }} transition={{ duration: 0.6 }} className="h-full w-px origin-top bg-accent lg:hidden" />
            <motion.div data-scene-target="process-wide" data-scene-pad="6" data-scene-share="0.35" initial={false} animate={{ scaleX: line }} transition={{ duration: 0.6 }} className="hidden h-px w-full origin-left bg-accent lg:block" />
          </div>

          <RevealGroup stagger={0.08} className="grid grid-cols-1 gap-6 max-lg:py-8 lg:grid-cols-3 lg:gap-6">
            {processSteps.map((s, i) => {
              const isActive = i === active;
              const done = i < active;
              return (
                <RevealItem key={s.step} className="relative pl-12 max-lg:[grid-area:1/1] lg:pl-0 lg:pt-14">
                  <span
                    className={`absolute left-0 top-0 flex h-[23px] w-[23px] items-center justify-center rounded-full border transition-colors duration-500 max-lg:hidden lg:top-0 ${
                      isActive || done ? 'border-accent-bright bg-accent-bright' : 'border-line-strong bg-ink'
                    }`}
                  >
                                        <span className={`relative h-1.5 w-1.5 rounded-full ${isActive || done ? 'bg-white' : 'bg-accent'}`} />
                  </span>
                  <Slide at={i} pos={pos} stacked={phone} reached={i <= active}>
                  <div
                    ref={(el) => {
                      cards.current[i] = el;
                    }}
                    className={`rounded-md border p-5 sm:p-6 max-lg:border-line max-lg:bg-surface max-lg:shadow-raised lg:transition-[background-color,border-color,box-shadow,opacity,transform] lg:duration-500 lg:ease-out ${
                      isActive ? 'lg:-translate-y-1 lg:border-line lg:bg-surface lg:opacity-100 lg:shadow-raised' : 'lg:border-transparent lg:opacity-75'
                    }`}
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-[15px] font-semibold text-accent tabular-nums">{s.step}</span>
                      <span className="text-[13px] text-subtle">{s.meta}</span>
                    </div>
                    <h3 className="display mt-3 text-title-lg lg:[@media(max-height:900px)]:mt-2 lg:[@media(max-height:900px)]:text-title">{s.title}</h3>
                    <p className="mt-3 max-w-sm text-body text-muted lg:[@media(max-height:900px)]:mt-2 lg:[@media(max-height:900px)]:text-body-sm">{s.body}</p>
                    <ul className="mt-4 space-y-1.5 max-lg:hidden lg:[@media(max-height:900px)]:mt-3 lg:[@media(max-height:820px)]:hidden">
                      {s.points.map((pt) => (
                        <li key={pt} className="flex gap-2 text-body-sm text-fg/85">
                          <svg viewBox="0 0 16 16" className="mt-[5px] h-3 w-3 shrink-0 text-accent" aria-hidden="true">
                            <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                  </Slide>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>

        {/* Where the pinned section is */}
        {!reduce && <StepBar steps={n} active={active} className="mt-6" />}

        <Reveal delay={0.1} className="lg:hidden">
          <PreviewActions className="mt-4 flex" />
        </Reveal>
      </div>
      </div>
    </section>
  );
}

function PreviewActions({ className = '' }: { className?: string }) {
  return (
    <div className={`flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6 lg:flex-col lg:items-start lg:gap-3 xl:flex-row xl:items-center xl:gap-5 ${className}`}>
      <a onClick={openQuiz} href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
        Get your free 48h preview
      </a>
      <a
        href={EXAMPLE.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[14px] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-fg"
      >
        See a real preview ↗
      </a>
    </div>
  );
}
