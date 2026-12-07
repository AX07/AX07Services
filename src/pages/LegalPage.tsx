import { LANG, type Lang } from '../i18n';
import legal from '../data/legal.json';
import { linkProps } from '../lib/router';

export type LegalSlug = 'privacy' | 'terms' | 'cookies';

// Whole documents per language (data/legal.json), not string-by-string keys: each section is [heading, ...paragraphs]
export function LegalPage({ slug }: { slug: LegalSlug }) {
  const docs = legal[LANG as Lang];
  const doc = docs[slug];
  return (
    <main className="relative z-10 px-5 pb-28 pt-32 sm:px-6 sm:pt-40">
      <article className="mx-auto max-w-2xl">
        <span className="eyebrow">{docs.updated}</span>
        <h1 className="display mt-3 text-title-lg">{doc.title}</h1>
        {doc.sections.map(([heading, ...paragraphs]) => (
          <section key={heading} className="mt-10 space-y-3 text-body-sm text-muted">
            <h2 className="text-[18px] font-semibold text-fg">{heading}</h2>
            {paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
        <nav aria-label="ax07" className="mt-14 flex flex-wrap gap-5 border-t border-line pt-6 text-[14px]">
          {(['privacy', 'terms', 'cookies'] as const)
            .filter((s) => s !== slug)
            .map((s) => (
              <a key={s} {...linkProps(`/${s}`)} className="text-accent">
                {docs[s].title}
              </a>
            ))}
        </nav>
      </article>
    </main>
  );
}
