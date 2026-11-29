import { LANG, localePath } from '../i18n';
import { chooseLang } from '../lib/language';

const OPTIONS = [
  { lang: 'es', name: 'Español' },
  { lang: 'pt', name: 'Português' },
] as const;

// Drawn, not emoji: Windows shows flag emoji as two letters
export function Flag({ lang }: { lang: 'es' | 'pt' }) {
  return (
    <svg viewBox="0 0 18 12" className="h-3 w-[18px] shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgb(0_0_0/0.12)]" aria-hidden="true">
      {lang === 'es' ? (
        <>
          <rect width="18" height="12" fill="#aa151b" />
          <rect y="3" width="18" height="6" fill="#f1bf00" />
        </>
      ) : (
        <>
          <rect width="18" height="12" fill="#da291c" />
          <rect width="7" height="12" fill="#046a38" />
          <circle cx="7" cy="6" r="2.6" fill="#ffe900" />
          <circle cx="7" cy="6" r="1.2" fill="#da291c" />
        </>
      )}
    </svg>
  );
}

/**
 * ES / PT beside the theme switch. English is the default and has no button: pressing the chosen
 * language again goes back to it. Real links (new tab works); a plain click switches in place.
 */
export function LangToggle() {
  const { pathname, search, hash } = window.location;
  const here = pathname.replace(/^\/(?:es|pt|ie)(?=\/|$)/i, '') || '/';
  return (
    <div role="group" aria-label="Language" className="flex h-10 shrink-0 items-center rounded-full border border-line-strong p-[3px]">
      {OPTIONS.map(({ lang, name }) => {
        const on = lang === LANG;
        return (
          <a
            key={lang}
            href={localePath(here, on ? 'en' : lang) + search + hash}
            hrefLang={on ? 'en' : lang}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              chooseLang(on ? 'en' : lang);
            }}
            title={on ? 'English' : name}
            aria-label={on ? `${name}: back to English` : name}
            aria-current={on ? 'true' : undefined}
            className={`flex h-8 items-center justify-center gap-1.5 rounded-full px-2 text-[11px] font-semibold uppercase tracking-wide transition-colors duration-200 ${
              on ? 'bg-fg text-on-fg' : 'text-muted hover:bg-accent-soft hover:text-accent'
            }`}
          >
            <Flag lang={lang} />
            <span className="max-sm:sr-only">{lang}</span>
          </a>
        );
      })}
    </div>
  );
}
