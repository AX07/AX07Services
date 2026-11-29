import { motion, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EASE_OUT, Eyebrow, Headline, Reveal } from '../components/Reveal';
import { CountTo } from '../components/Gauge';
import { SpeedTest } from '../components/SpeedTest';
import { LogoStrip } from '../components/LogoStrip';
import { FOUND_ON } from '../data/tech';
import { useMedia, useRange } from '../lib/motion';

/** Wide, tall screens pin the section and give each card its own stretch of scroll; elsewhere each card is drawn as it rises into view. */
const PIN = '(min-width: 1024px) and (min-height: 760px)';
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** A card that isn't there until the particles have drawn it: `drawn` runs 0 → 1 with the scroll,
 *  and lib/smooth-scroll.ts reads it from data-draw to aim the particles. */
function Drawn({ drawn, className, children }: { drawn: MotionValue<number>; className?: string; children: ReactNode }) {
  const opacity = useRange(drawn, [0.55, 0.85], [0, 1]);
  const visibility = useTransform(opacity, (o) => (o > 0.05 ? 'visible' : 'hidden'));
  return (
    <motion.div style={{ opacity, visibility }} className={className}>
      {children}
    </motion.div>
  );
}

export function Proof() {
  const ref = useRef<HTMLElement>(null);
  const paintRef = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const reduce = useReducedMotion();
  const pinned = useMedia(PIN) && !reduce;
  const speed = useMotionValue(0);
  const paint = useMotionValue(0);
  const preview = useMotionValue(0);
  // The speed test plays its demo and the paint race runs once their cards have been drawn
  const [ready, setReady] = useState({ speed: false, paint: false });
  const paintSeen = useInView(paintRef, { amount: 0.6 });

  useEffect(() => {
    const draw = () => {
      const el = ref.current;
      if (!el) return;
      const s = el.getBoundingClientRect();
      const turn = ((-s.top / Math.max(1, s.height - innerHeight) - 0.06) / 0.8) * 3;
      [speed, paint, preview].forEach((value, i) => {
        const card = cards.current[i];
        if (!card) return;
        const q = reduce ? 1 : pinned ? clamp(turn - i) : clamp((innerHeight * 0.95 - card.getBoundingClientRect().top) / (innerHeight * 0.6));
        value.set(q);
        card.dataset.draw = q.toFixed(3);
      });
      setReady((r) => {
        const next = { speed: speed.get() > 0.85, paint: paint.get() > 0.85 };
        return next.speed === r.speed && next.paint === r.paint ? r : next;
      });
    };
    draw();
    window.addEventListener('scroll', draw, { passive: true });
    window.addEventListener('resize', draw);
    return () => {
      window.removeEventListener('scroll', draw);
      window.removeEventListener('resize', draw);
    };
  }, [pinned, reduce, speed, paint, preview]);

  const [demo, setDemo] = useState<'off' | 'type' | 'run' | 'ready'>('off');
  useEffect(() => {
    if (reduce || !ready.speed) return setDemo('off');
    const timers = ([['type', 300], ['run', 1500], ['ready', 5000]] as const).map(([d, ms]) => window.setTimeout(() => setDemo(d), ms));
    return () => timers.forEach(window.clearTimeout);
  }, [ready.speed, reduce]);
  const paintOn = reduce ? paintSeen : ready.paint;
  const card = (i: number) => (el: HTMLDivElement | null) => {
    cards.current[i] = el;
  };

  return (
    <section ref={ref} id="proof" className={`relative isolate ${pinned ? 'h-[360vh]' : 'gutter section-y'}`}>
      <div className={pinned ? 'sticky top-0 flex h-[100svh] flex-col justify-center-safe overflow-hidden gutter pt-20' : ''}>
      <div className="mx-auto w-full max-w-6xl">
        <Eyebrow index="05" className="mb-5">
          Proof, not promises
        </Eyebrow>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-14">
          <Headline
            text={[{ text: 'Fast is a feature.' }, { text: 'Test it yourself.', className: 'text-muted' }]}
            className="display max-w-3xl text-display-2"
          />
          <Reveal delay={0.1} className="max-w-xl text-body text-muted">
            Customers searching on their phone don’t wait for a slow page. They go back to Google and ring the next result. Run
            your own site against ours.
          </Reveal>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-4 lg:mt-8 lg:grid-cols-3 lg:grid-rows-[auto_auto]">
          {/* Live speed test: the visitor's own site vs ours */}
          <Drawn drawn={speed} className="lg:col-span-2 lg:row-span-2">
            <div ref={card(0)} className="card h-full p-6 sm:p-8">
              <SpeedTest demo={demo} />
            </div>
          </Drawn>

          {/* First paint timeline */}
          <Drawn drawn={paint}>
            <div ref={card(1)} className="card flex h-full flex-col justify-between gap-6 p-6 sm:p-7">
              <span className="eyebrow">First paint on 4G</span>
              <div className="display text-stat">
                <CountTo to={0.4} decimals={1} />
                <span className="text-muted">s</span>
              </div>
              <div ref={paintRef}>
                <div className="relative h-2 rounded-full bg-raised">
                  {/* The race runs when its card is spotlit */}
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: paintOn ? 0.1 : 0 }}
                    transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.2 }}
                    className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-accent-bright"
                  />
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: paintOn ? 0.8 : 0 }}
                    transition={{ duration: paintOn ? 2.4 : 0.3, ease: 'linear', delay: paintOn ? 0.2 : 0 }}
                    className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-danger/25"
                  />
                </div>
                <div className="mt-2 flex justify-between text-[12px] text-muted">
                  <span className="text-accent">ax07 · 0.4s</span>
                  <span>Template · 3.2s</span>
                </div>
              </div>
            </div>
          </Drawn>

          {/* 48h + €0 */}
          <Drawn drawn={preview}>
            <div ref={card(2)} className="card grid h-full grid-cols-2 gap-4 p-6 sm:p-7">
              <div className="flex flex-col justify-between gap-4">
                <span className="eyebrow">To your preview</span>
                <div className="display text-stat-sm">
                  <CountTo to={48} duration={1.4} />
                  <span className="text-muted">h</span>
                </div>
              </div>
              <div className="flex flex-col justify-between gap-4 border-l border-line pl-4">
                <span className="eyebrow">Before you approve</span>
                <div className="display text-stat-sm">€0</div>
              </div>
            </div>
          </Drawn>
        </div>

        {/* Where that speed and structure pays off: the search and AI answer engines the site is built to be read by */}
        <LogoStrip label="SEO-optimised and fast, ready to be found on" items={FOUND_ON} className={pinned ? 'mt-6' : 'mt-12'} />
      </div>
      </div>
    </section>
  );
}
