import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useReducedMotion } from 'motion/react';
import { Headline } from '../components/Reveal';
import { LANG, localePath, t } from '../i18n';
import { NICHE_WORDS, score } from '../lib/niche-match';
import { scrollToId } from '../lib/smooth-scroll';
import templates from '../../scripts/showcase.json';

type Niche = { key: string; name: string; href: string; video: string; poster: string };

// The trades with a page or template, each with its own loop. Names come from the /templates list.
const NICHES: Niche[] = [
  { key: 'dentist', name: { en: 'Dental clinic', es: 'Clínica dental', pt: 'Clínica dentária' }[LANG], href: localePath('/dentist'), video: '/templates/media/harbour-dental.mp4', poster: '/templates/media/harbour-dental.jpg' },
  { key: 'real-estate', name: { en: 'Estate agent', es: 'Inmobiliaria', pt: 'Imobiliária' }[LANG], href: localePath('/real-estate'), video: '/realestate/media/hero-beach.mp4', poster: '/realestate/media/hero-beach.jpg' },
  ...templates.map((x) => {
    const page = 'page' in x ? x.page : undefined;
    return {
      key: page || x.slug,
      name: x.kind[LANG],
      // no trade page yet: straight to the template
      href: page ? localePath(`/${page}`) : `/templates/${x.slug}`,
      video: `/templates/media/${x.slug}.mp4`,
      poster: `/templates/media/${x.slug}.jpg`,
    };
  }),
];

const TYPE_MS = 70;
const HOLD_MS = 3000; // time to watch a loop before the next search is typed

/** A search bar that types each trade by itself and plays its site. Clicking in it hands it to the visitor. */
export function Niches() {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [step, setStep] = useState({ i: 0, chars: 0 });
  const [shown, setShown] = useState(0);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);

  const searching = focused || query !== '';
  const auto = seen && !searching && !paused && !reduce;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  // type a name, play its site, wait, move on
  useEffect(() => {
    if (!auto) return;
    const name = NICHES[step.i].name;
    const done = step.chars >= name.length;
    if (done) setShown(step.i);
    const timer = window.setTimeout(
      () => setStep(done ? { i: (step.i + 1) % NICHES.length, chars: 0 } : { i: step.i, chars: step.chars + 1 }),
      done ? HOLD_MS : TYPE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [auto, step]);

  const matches = query
    ? NICHES.map((n) => [score(query, `${n.name} ${NICHE_WORDS[n.key] ?? ''}`), n] as const).filter(([s]) => s).sort((a, b) => b[0] - a[0]).map(([, n]) => n)
    : NICHES;
  const current = query ? matches[0] : NICHES[shown];
  const rolling = !query && !reduce;

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (seen && !paused && !reduce) v.play().catch(() => {});
    else v.pause();
  }, [seen, paused, reduce, current?.key]);

  // not on the list: down to the form at the bottom, with what they typed already in it
  const askForIt = () => {
    window.dispatchEvent(new CustomEvent('ax07:trade', { detail: query.trim() }));
    scrollToId('final-cta');
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!current) askForIt();
    else if (query) window.location.assign(current.href);
  };

  return (
    <section id="niches" aria-labelledby="niches-title" className="relative px-5 py-12 sm:px-6 sm:py-14">
      <div ref={box} className="mx-auto max-w-4xl text-center">
        <div id="niches-title">
          <Headline text={[{ text: 'Customers on their phones don’t wait for a slow page.' }, { text: 'They go back to Google and', className: 'text-muted' }, { text: 'ring the next one.', className: 'text-accent' }]} className="display text-balance text-[clamp(1.6rem,3.2vw,2.5rem)]" />
        </div>
        <p className="mt-4 text-body text-muted">{t('Find your business and see what yours could look like.')}</p>

        <form role="search" onSubmit={submit} className="mx-auto flex max-w-xl items-center gap-2 rounded-full border border-line-strong bg-surface p-1.5 shadow-[var(--shadow-card)] focus-within:border-accent">
          <label htmlFor="niche-search" className="sr-only">{t('Search for your business')}</label>
          <span aria-hidden="true" className="pl-4 text-[18px] text-subtle">⌕</span>
          <input
            id="niche-search"
            type="search"
            autoComplete="off"
            enterKeyHint="search"
            value={searching ? query : reduce ? '' : NICHES[step.i].name.slice(0, step.chars)}
            placeholder={searching || reduce ? t('Search your business') : ''}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="min-h-[48px] min-w-0 flex-1 bg-transparent text-[17px] text-fg placeholder:text-subtle focus:outline-none focus-visible:!outline-none"
          />
          <button type="submit" className="btn btn-primary">{t('Search')}</button>
        </form>

        <div className="relative mx-auto mt-4 aspect-video max-w-[min(42rem,70svh)] overflow-hidden rounded-[clamp(16px,2.4vw,28px)] border-4 border-surface bg-night shadow-[var(--shadow-card)]">
          {current ? (
            <a href={current.href} className="group block h-full text-left">
              <video ref={video} key={current.key} src={seen ? current.video : undefined} poster={current.poster} muted loop playsInline preload="none" aria-hidden="true" className="h-full w-full object-cover object-top" />
              <span className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-4 bg-gradient-to-t from-black/85 to-transparent px-4 pb-3 pt-10 text-white sm:px-6 sm:pb-5">
                <span className="display text-[clamp(18px,3vw,28px)]">{current.name}</span>
                <span className="text-[13px] font-semibold sm:text-[15px]">{t('See the website, CRM and customer page')} →</span>
              </span>
            </a>
          ) : (
            <div role="status" className="flex h-full flex-col items-center justify-center gap-4 px-6 text-white">
              <p className="display text-[clamp(22px,4vw,36px)]">{t('Yours could be next.')}</p>
              <button type="button" onClick={askForIt} className="btn btn-primary">{t('Tell us your trade')}</button>
            </div>
          )}
        </div>

        {/* one rolling line; it stands still while the visitor searches or points at it */}
        <div className={`mx-auto mt-4 max-w-xl overflow-hidden motion-reduce:overflow-x-auto ${rolling ? '[mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]' : ''}`}>
          <div className={rolling ? `flex w-max animate-[roll_50s_linear_infinite] hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none ${paused ? '[animation-play-state:paused]' : ''}` : 'flex flex-wrap justify-center'}>
            {(rolling ? [0, 1] : [0]).map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined} className={rolling ? 'flex shrink-0 gap-2 pr-2' : 'flex flex-wrap justify-center gap-2'}>
                {matches.map((n) => (
                  <li key={n.key}>
                    <a href={n.href} tabIndex={copy === 1 ? -1 : undefined} className={`block whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] transition-colors duration-500 ${n.key === current?.key ? 'border-accent bg-accent font-semibold text-on-accent' : 'border-line bg-surface text-muted hover:text-fg'}`}>{n.name}</a>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-3">
          {!reduce && (
            <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused} className="cursor-pointer rounded-full border border-line px-4 py-2 text-[14px] text-muted hover:text-fg">
              {paused ? t('Play') : t('Pause')}
            </button>
          )}
          <a href={localePath('/templates')} className="rounded-full border border-line px-4 py-2 text-[14px] text-muted hover:text-fg">{t('See all templates')}</a>
        </div>
      </div>
    </section>
  );
}
