import { localePath } from '../i18n';
import { Eyebrow, Headline, Reveal, RevealGroup, RevealItem } from '../components/Reveal';
import { plans, whatsappLink } from '../lib/content';
import { useAx } from '../lib/ax';

export function Pricing() {
  const ref = useAx<HTMLElement>();
  return (
    <section ref={ref} id="pricing" className="gutter section-y [--ax-accent:#047857] [--ax-accent-2:#10b981] [--ax-font:var(--font-sans)]">
      <div className="mx-auto max-w-6xl">
        <Eyebrow index="04" className="mb-5">
          Pricing
        </Eyebrow>
        <Headline
          text={[{ text: 'One honest price.' }, { text: 'No surprises after launch.' }]}
          className="display max-w-3xl text-display-2"
        />
        <Reveal className="mt-6 max-w-xl text-body text-muted">
          The 48-hour preview is free either way. You only choose a plan once you’ve seen your site working on your own phone.
        </Reveal>
        <Reveal className="mt-3 max-w-xl text-body text-fg">
          A custom-built site from a studio typically costs €2,500 to €8,000 or more.
        </Reveal>

        <RevealGroup stagger={0.08} className="mt-16 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {plans.map((plan) => (
            <RevealItem
              key={plan.id}
              // The field closes the page's argument by outlining the plan we recommend, in green
              data-scene-target={plan.featured ? 'pricing' : undefined}
              data-scene-tint={plan.featured ? '1' : undefined}
              className={`flex flex-col p-8 sm:p-10 ${plan.featured ? 'ax-card text-fg' : 'ax-glass [--ax-ink:var(--color-fg)] [--ax-tint:var(--glass-bg)] [--ax-edge:var(--color-line-strong)]'}`}
            >
              <div className="relative flex items-center justify-between gap-4">
                <h3 className="font-display text-title">{plan.name}</h3>
                {plan.featured && (
                  <span className="rounded-full bg-accent/15 px-3 py-1 text-[12px] font-medium text-accent">Most chosen</span>
                )}
              </div>
              <p className="relative mt-2 text-body-sm text-muted">{plan.pitch}</p>

              <div className="relative mt-8 flex items-baseline gap-2">
                <span className="sr-only">Was</span>
                <s className="font-display text-title text-subtle decoration-2">{plan.was}</s>
                <span className="sr-only">Now</span>
                <span className={`display text-stat ${plan.featured ? 'text-accent' : ''}`}>{plan.price}</span>
                <span className="text-[15px] text-muted">{plan.cadence}</span>
              </div>
              <p className="relative mt-1 text-[13px] font-semibold text-accent">Launch price until February 2027</p>
              <p className="relative mt-1 text-[14px] text-subtle">{plan.extra}</p>

              <ul className="relative mt-8 flex-1 space-y-3 border-t border-line pt-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-3 text-[15px] text-fg/90">
                    <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-accent">
                      <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>

              <a
                href={whatsappLink(plan.message)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary relative mt-10 w-full"
              >
                {plan.cta}
              </a>
            </RevealItem>
          ))}
        </RevealGroup>
        <p className="mt-8 text-center text-[15px]">
          <a href={localePath('/website-cost')} className="text-muted underline underline-offset-4 hover:text-fg">Compare website prices</a>
        </p>
      </div>
    </section>
  );
}
