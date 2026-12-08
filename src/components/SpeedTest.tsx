import { t } from '../i18n';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_OUT } from './Reveal';
import { Gauge } from './Gauge';
import { QuotaError, quickEstimate, runSpeedTest, scoreTone, type SpeedResult } from '../lib/pagespeed';
import { linkProps } from '../lib/router';
import { railPulse } from '../lib/rail';

const OUR_SCORE = 98;

/**
 * Well-known sites to try when the visitor has no site of their own to hand. No labels: the test
 * itself tells them how each one does.
 */
const SUGGESTED = ['google.com', 'ikea.com', 'ebay.com'] as const;

// Google's own bands for a mobile performance score
const VERDICT = {
  good: { word: 'Fast', className: 'bg-accent-soft text-accent' },
  average: { word: 'Average', className: 'bg-warn-soft text-warn' },
  poor: { word: 'Slow', className: 'bg-danger-soft text-danger' },
} as const;
const STEPS = ['Contacting Google PageSpeed…', 'Loading your site on a simulated 4G phone…', 'Measuring first paint and layout…', 'Scoring performance…'];

type State =
  | { kind: 'idle' }
  | { kind: 'running'; step: number }
  | { kind: 'done'; result: SpeedResult }
  | { kind: 'error'; message: string }
  | { kind: 'shown' }; // the scripted run on ax07.dev (see demo)

const DEMO_SITE = 'ax07.dev';

/**
 * Live Google PageSpeed test: the visitor's own site against an ax07 build.
 * `demo` plays a scripted run when the Proof section comes into view: 'type' types ax07.dev into the box, 'run' presses
 * the button and shows ax07's score, 'ready' keeps the score and empties the box (yourbusiness.com) for the visitor. The moment the visitor types or taps here themselves, the script stops for good.
 */
export function SpeedTest({ demo = 'off' }: { demo?: 'off' | 'type' | 'run' | 'ready' }) {
  const [url, setUrl] = useState('');
  const [state, setState] = useState<State>({ kind: 'idle' });
  const abortRef = useRef<AbortController | null>(null);
  const [touched, setTouched] = useState(false);
  // What else is wrong with their site, from our own checker (api/check.js). Optional: the speed test stands alone.
  const [issues, setIssues] = useState<string[]>([]);

  useEffect(() => {
    if (touched) return;
    if (demo === 'off') {
      setUrl('');
      setState({ kind: 'idle' });
      return;
    }
    if (demo === 'type') {
      setState({ kind: 'idle' });
      let n = 0;
      const id = window.setInterval(() => {
        n += 1;
        setUrl(DEMO_SITE.slice(0, n));
        if (n >= DEMO_SITE.length) window.clearInterval(id);
      }, 75);
      return () => window.clearInterval(id);
    }
    if (demo === 'ready') {
      setUrl('');
      setState({ kind: 'shown' });
      return;
    }
    setUrl(DEMO_SITE);
    setState({ kind: 'running', step: 0 });
    const id = window.setTimeout(() => setState({ kind: 'shown' }), 1500);
    return () => window.clearTimeout(id);
  }, [demo, touched]);

  // Step the loading copy while Google works (a real test takes 10–30s)
  useEffect(() => {
    if (state.kind !== 'running') return;
    const id = window.setInterval(() => {
      setState((s) => (s.kind === 'running' ? { kind: 'running', step: Math.min(STEPS.length - 1, s.step + 1) } : s));
    }, 5000);
    return () => window.clearInterval(id);
  }, [state.kind]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    run(url);
  };

  // A suggested site fills the box and runs straight away
  const trySite = (site: string) => {
    setTouched(true);
    setUrl(site);
    run(site);
  };

  const run = async (url: string) => {
    if (!url.trim() || state.kind === 'running') return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setState({ kind: 'running', step: 0 });
    setIssues([]);
    fetch(`/api/check?url=${encodeURIComponent(url.trim())}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((r: { checks: { ok: boolean | null; area: string; weight: number; pain: string }[] } | null) => {
        if (!r || controller.signal.aborted) return;
        const failed = r.checks.filter((c) => c.ok === false && c.area !== 'Speed').sort((a, b) => b.weight - a.weight);
        setIssues(failed.slice(0, 3).map((c) => c.pain));
      })
      .catch(() => {});
    try {
      let result: SpeedResult;
      try {
        result = await runSpeedTest(url, controller.signal);
      } catch (err) {
        // Google's shared quota is often exhausted: fall back to a clearly labelled estimate
        if (!(err instanceof QuotaError)) throw err;
        result = await quickEstimate(url, controller.signal);
      }
      setState({ kind: 'done', result });
      // Story beat: the field flashes their score's traffic-light colour, then ours answers in green
      railPulse({ tone: result.score >= 90 ? 'accent' : result.score >= 50 ? 'warn' : 'danger', size: 'lg', label: t('Your site · {n}', { n: result.score }) });
      window.setTimeout(() => railPulse({ tone: 'accent', size: 'lg', label: t('ax07 build · {n}', { n: OUR_SCORE }) }), 1400);
    } catch (err) {
      if (controller.signal.aborted) return;
      setState({ kind: 'error', message: err instanceof Error ? err.message : 'Something went wrong. Please try again.' });
    }
  };

  const result = state.kind === 'done' ? state.result : null;
  const host = result ? new URL(result.url).hostname.replace(/^www\./, '') : '';

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="absolute inset-0 animate-[pulse-ring_1.8s_var(--ease-out)_infinite] rounded-full bg-accent-bright" />
          <span className="relative h-2 w-2 rounded-full bg-accent-bright" />
        </span>
        <span className="eyebrow">Live test · Google PageSpeed, mobile</span>
      </div>
      <h3 className="display mt-3 text-[28px] sm:text-[34px]">How fast is your site?</h3>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-2 sm:flex-row sm:rounded-full sm:border sm:border-line-strong sm:bg-raised sm:p-1.5">
        <label htmlFor="speed-url" className="sr-only">
          Your website address
        </label>
        <input
          id="speed-url"
          inputMode="url"
          autoComplete="url"
          value={url}
          onChange={(e) => {
            setTouched(true);
            setUrl(e.target.value);
          }}
          placeholder="yourbusiness.com"
          className="min-h-[48px] flex-1 rounded-full border border-line-strong bg-raised px-5 text-[15px] placeholder:text-subtle focus:outline-none sm:border-0 sm:bg-transparent"
        />
        <button type="submit" disabled={state.kind === 'running'} className="btn btn-primary disabled:opacity-60">
          {state.kind === 'running' ? 'Testing…' : 'Run free test'}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="w-full text-[13px] text-subtle">No site to hand? Try one everyone knows:</span>
        {SUGGESTED.map((site) => (
          <button
            key={site}
            type="button"
            onClick={() => trySite(site)}
            disabled={state.kind === 'running'}
            className="btn btn-quiet !min-h-[34px] !px-3.5 text-[13px] disabled:opacity-60"
          >
            {site}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-1 items-center justify-center">
        <AnimatePresence mode="wait">
          {state.kind === 'running' && (
            <motion.div
              key="running"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className="flex w-full flex-col items-center gap-4 text-center"
            >
              <div className="h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-raised">
                <div className="h-full w-1/3 animate-[shimmer_1.2s_var(--ease-in-out)_infinite] rounded-full bg-accent-bright" />
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={state.step}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="text-[15px] text-muted"
                >
                  {STEPS[state.step]}
                </motion.p>
              </AnimatePresence>
              <p className="text-[12px] text-subtle">A real test takes 10–30 seconds.</p>
            </motion.div>
          )}

          {state.kind === 'error' && (
            <motion.p
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-sm text-center text-[15px] text-danger"
            >
              {state.message}
            </motion.p>
          )}

          {state.kind === 'shown' && (
            <motion.div
              key="shown"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="flex w-full items-center justify-center gap-6 sm:gap-10"
            >
              <Gauge score={OUR_SCORE} size={128} label={DEMO_SITE} />
              <p className="max-w-[12rem] text-[15px] leading-relaxed text-muted">
                {DEMO_SITE} is{' '}
                <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${VERDICT.good.className}`}>{VERDICT.good.word}</span> on
                a phone. Now try yours.
              </p>
            </motion.div>
          )}

          {state.kind === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex w-full items-center justify-center gap-6 sm:gap-10"
            >
              <Gauge score={OUR_SCORE} size={128} label="An ax07 build" />
              <div className="max-w-[12rem] text-[14px] leading-relaxed text-muted">
                Most small-business sites score under 50. Enter yours and see where it lands.
              </div>
            </motion.div>
          )}

          {result && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="w-full"
            >
              <div className="flex items-start justify-center gap-6 sm:gap-12">
                <Gauge score={result.score} size={120} label={result.estimated ? `${host} · estimate` : host} />
                <Gauge score={OUR_SCORE} size={120} label="ax07 build" />
              </div>
              <p className="mt-4 text-center text-[15px] text-muted">
                {host} is{' '}
                <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${VERDICT[scoreTone(result.score)].className}`}>
                  {VERDICT[scoreTone(result.score)].word}
                </span>{' '}
                on a phone
              </p>
              {result.estimated && (
                <p className="mt-4 text-center text-[12px] leading-relaxed text-subtle">
                  Google’s full test is unavailable right now, so this is a quick estimate from your site’s response time
                  ({result.responseMs} ms from your browser).
                </p>
              )}
              <dl className={`mt-5 grid-cols-3 gap-2 text-center ${result.estimated ? 'hidden' : 'grid'}`}>
                {[
                  ['First paint', result.fcp],
                  ['Main content', result.lcp],
                  ['Blocked', result.tbt],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-sm bg-raised px-2 py-2.5">
                    <dt className="text-[11px] text-muted">{k}</dt>
                    <dd className="mt-0.5 font-display text-[16px] font-semibold tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              {issues.length > 0 && (
                <div className="mt-5">
                  <p className="text-[13px] font-semibold">Also costing this site visitors</p>
                  <ul className="mt-2 space-y-1.5">
                    {issues.map((pain) => (
                      <li key={pain} className="rounded-sm bg-raised px-3 py-2 text-[13px] leading-snug text-muted">
                        {t(pain)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <a {...linkProps(`/report?url=${encodeURIComponent(new URL(result.url).host)}`)} className="btn btn-primary mt-5 w-full">
                Get my full report
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
