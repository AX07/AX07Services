import { useMemo, type CSSProperties } from 'react';
import { t, translate, type Lang } from '../i18n';
import { DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from '../lib/content';
import type { Theme } from '../lib/theme';

const LOCALES: Record<Lang, string> = { en: 'en-IE', es: 'es-ES', pt: 'pt-PT' };
/** The sample appointment: two days after the page loaded, so it is never an old date */
const loaded = Date.now();
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * The sample user dashboard the particle logo rebuilds itself into (hero beat 2 and "your way").
 * It has its own language and theme, whatever the page is showing. `data-dot` marks the shapes the
 * particles draw (lib/smooth-scroll.ts measures them): "box" is an outline, "fill" a solid block,
 * "text" a line of writing. Sample content, not a real user.
 */

// The card's own colours, so its theme can differ from the page's (values from index.css)
const PALETTE: Record<Theme, Record<string, string>> = {
  light: { surface: '#ffffff', line: 'rgb(0 0 0 / 0.08)', fg: '#1d1d1f', muted: '#6e6e73', 'on-fg': '#ffffff', accent: '#047857', 'accent-soft': '#d1fae5' },
  dark: { surface: '#141417', line: 'rgb(255 255 255 / 0.09)', fg: '#f5f5f7', muted: '#a1a1a8', 'on-fg': '#0a0a0c', accent: '#34d399', 'accent-soft': '#0d2a20' },
};

export function DashboardCard({ id, lang, theme }: { id: string; lang: Lang; theme: Theme }) {
  // translate="no": the page's own language must not rewrite what the card is showing
  const s = (text: string) => translate(lang, text);
  const { when, ics } = useMemo(() => {
    const day = new Date(loaded + 2 * 864e5);
    day.setHours(10, 30, 0, 0);
    const end = new Date(day.getTime() + 30 * 6e4);
    // Floating local time: the calendar app puts it at 10:30 wherever the visitor is
    const stamp = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const file = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ax07//dashboard//EN', 'BEGIN:VEVENT',
      `UID:${stamp(day)}@ax07.dev`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(day)}`, `DTEND:${stamp(end)}`,
      `SUMMARY:${translate(lang, 'Call with ax07: your free website preview')}`,
      `DESCRIPTION:${translate(lang, 'A quick chat about your free 48-hour website preview.')}`,
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    return {
      when: day.toLocaleDateString(LOCALES[lang], { weekday: 'short', day: 'numeric', month: 'long' }) + ', 10:30',
      ics: 'data:text/calendar;charset=utf-8,' + encodeURIComponent(file),
    };
  }, [lang]);
  const style = Object.fromEntries(Object.entries(PALETTE[theme]).map(([k, v]) => [`--color-${k}`, v])) as CSSProperties;

  return (
    <div
      id={id}
      data-dot="box"
      lang={lang}
      style={style}
      className="flex w-full max-w-[27rem] flex-col gap-2.5 rounded-[24px] border border-line bg-surface p-3.5 text-left text-fg shadow-raised transition-colors duration-500 sm:gap-3.5 sm:p-5"
    >
      <div className="flex items-center gap-2">
        <img data-dot="fill" src="/logo-mark.png" alt="" width={26} height={26} className={`h-[26px] w-[26px] ${theme === 'dark' ? 'invert' : ''}`} />
        <span data-dot="text" translate="no" className="mr-auto font-display text-[15px] font-semibold">
          ax07<span className="text-muted">.dev</span>
        </span>
        <span data-dot="box" aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full border border-line text-[12px] font-semibold">
          M
        </span>
      </div>

      <p>
        <span data-dot="text" translate="no" className="font-display text-[19px] font-semibold sm:text-[24px]">
          {s('Hi Maria')}
        </span>
      </p>

      <div data-dot="box" className="rounded-[16px] bg-accent-soft p-3 sm:p-4">
        <span data-dot="text" translate="no" className="block w-fit text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
          {s('Next appointment')}
        </span>
        <span data-dot="text" translate="no" className="mt-1 block w-fit font-display text-[17px] font-semibold sm:text-[20px]">
          {when}
        </span>
        {/* The card sits in a layer that ignores the pointer; its two buttons take it back */}
        <div className="mt-2.5 flex gap-2 text-[13px] font-semibold sm:mt-3">
          <a data-dot="fill" translate="no" href={ics} download="ax07-call.ics" className="pointer-events-auto rounded-full bg-fg px-4 py-1.5 text-on-fg">
            {s('Add to calendar')}
          </a>
          <a
            data-dot="box"
            translate="no"
            href={whatsappLink(t(DEFAULT_WHATSAPP_MESSAGE))}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto rounded-full border border-line bg-surface px-4 py-1.5"
          >
            {s('Manage')}
          </a>
        </div>
      </div>

      <ul className="text-[13px] sm:text-[14px] [@media(max-height:700px)]:hidden">
        {[
          ['Your forms', 'Done'],
          ['Messages', '1 new'],
        ].map(([name, state]) => (
          <li key={name} data-dot="box" className="mt-1.5 flex items-center justify-between rounded-[12px] border border-line px-3 py-2 first:mt-0 sm:py-2.5">
            <span data-dot="text" translate="no">
              {s(name)}
            </span>
            <span data-dot="text" translate="no" className="flex items-center gap-2 text-muted">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
              {s(state)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
