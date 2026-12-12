import { useRef } from 'react';
import { openQuiz } from '../lib/quiz';
import { useRange } from '../lib/motion';
import { motion, useScroll, useTransform } from 'motion/react';
import { DashboardCard } from '../components/DashboardCard';
import { LANG } from '../i18n';
import { useTheme } from '../lib/theme';
import { Headline } from '../components/Reveal';
import { DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from '../lib/content';

/**
 * Pinned hero. Beat 1: the promise in one line, one button, and the particle logo large (the page's one big moment). Beat 2: the logo's
 * particles rebuild as a client dashboard on the left while the problem lands on the right. The particles then scatter into the field behind the next chapter.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const theme = useTheme();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  const introOpacity = useRange(scrollYProgress, [0, 0.2], [1, 0]);
  const introY = useRange(scrollYProgress, [0, 0.2], [0, -48]);
  const lineOpacity = useRange(scrollYProgress, [0.24, 0.34, 0.76, 0.86], [0, 1, 1, 0]);
  const lineY = useRange(scrollYProgress, [0.24, 0.34, 0.76, 0.86], [24, 0, 0, -24]);
  // The card takes over from the particles once they have drawn it
  const cardOpacity = useRange(scrollYProgress, [0.47, 0.56, 0.76, 0.82], [0, 1, 1, 0]);
  const cardVisibility = useTransform(cardOpacity, (o) => (o > 0.05 ? 'visible' : 'hidden'));
  const cueOpacity = useRange(scrollYProgress, [0, 0.06], [1, 0]);

  return (
    <section ref={ref} id="hero" className="relative h-[200vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Soft scrim so type stays crisp over the particles */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[64%] h-[70vh] w-[120vw] max-w-[1100px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-ink)_75%,transparent),transparent)]"
        />

        <motion.div
          style={{ opacity: introOpacity, y: introY }}
          className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-5 pt-[9svh] text-center sm:pt-[10svh]"
        >
          {/* The slot gives up height on short screens so the review below stays on screen */}
          {/* The one big moment: the particle logo assembles large in this slot, above a single line and a single button */}
          <div id="hero-logo-slot" aria-hidden="true" className="h-[clamp(80px,calc(100svh-530px),20svh)] w-full sm:h-[clamp(100px,calc(100svh-530px),32svh)] lg:h-[clamp(100px,calc(100svh-530px),36svh)]" />

          {/* Intro copy rises in with CSS, so it plays from first paint even while scripts are still busy */}
          <Headline
            as="h1"
            trigger="mount"
            delay={0.1}
            text={[{ text: 'Websites that turn visitors' }, { text: 'into booked clients.', className: 'accent-serif text-accent' }]}
            className="display text-balance text-display-1"
          />

          <p className="mt-4 max-w-xl text-pretty text-body text-muted">
            Websites with booking built in, for clinics, cafés, tour operators and local businesses. See yours working in 48 hours.
          </p>

          <a
            onClick={openQuiz} href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary mt-6 w-full animate-[hero-in_0.9s_var(--ease-out)_0.4s_both] sm:w-auto"
          >
            Show me my site
          </a>
          <p className="mt-3 text-[13px] text-muted">Free. No deposit. If you don’t approve it, you owe nothing.</p>

          {/* A real Google review, in the client's words */}
          <a href="https://www.google.com/maps/place/Ax07.dev/@53.610463,-6.1782585,17z/data=!4m8!3m7!1s0x486723d9ac8ab287:0xf678bf2be86c6c7f!8m2!3d53.610463!4d-6.1782585!9m1!1b1!16s%2Fg%2F11zz3_6_gw" target="_blank" rel="noopener noreferrer" className="mt-4 block max-w-md text-[13px] text-muted hover:text-fg">
            <span aria-label="5 out of 5 stars" role="img" className="text-accent">★★★★★</span>
            <span className="mt-1 block text-pretty text-fg">“Fast and professional service, and very attentive to your preferences.”</span>
            <span className="mt-1 block">Alejandro Mena Gómez, Google review</span>
          </a>
        </motion.div>

        {/* Beat 2: the logo becomes a dashboard in the left half (above on phones) while the problem lands beside it */}
        <div className="pointer-events-none absolute inset-0 z-10 mx-auto grid max-w-6xl grid-rows-[auto_1fr] gutter pt-[12svh] lg:grid-cols-2 lg:grid-rows-1 lg:items-center lg:gap-12 lg:pt-0">
          <div id="hero-beat-slot" className="flex min-h-[40svh] items-center justify-center [@media(max-height:760px)]:max-lg:min-h-[33svh] lg:h-[56svh]">
            <motion.div style={{ opacity: cardOpacity, visibility: cardVisibility }} className="flex w-full justify-center">
              <DashboardCard id="hero-dash" lang={LANG} theme={theme} />
            </motion.div>
          </div>
          <motion.div style={{ opacity: lineOpacity, y: lineY }} className="mt-6 text-center lg:mt-0 lg:text-left">
            <h2 className="display text-balance text-display-2">
              A website isn’t enough. Give clients their own{' '}
              <span className="accent-serif text-accent">user dashboard.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-[34rem] text-pretty text-lead text-muted lg:mx-0 max-lg:text-body [@media(max-height:760px)]:max-lg:mt-3">
              Clients book, fill in forms and rebook in one place. You see every request in one simple CRM.
            </p>
          </motion.div>
        </div>

        {/* Scroll cue: the hero only ever asks for one thing */}
        <motion.div
          style={{ opacity: cueOpacity }}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-7 z-10 hidden flex-col items-center gap-3 text-[12px] tracking-[0.18em] text-subtle uppercase lg:flex [@media(max-height:960px)]:!hidden"
        >
          <span>Scroll</span>
          <span className="relative h-10 w-px overflow-hidden bg-line">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_1.8s_var(--ease-in-out)_infinite] bg-fg/70" />
          </span>
        </motion.div>
      </div>
    </section>
  );
}
