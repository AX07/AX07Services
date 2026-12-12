import { type ReactNode } from 'react';
import { openQuiz } from '../lib/quiz';
import { DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from '../lib/content';
import { goToSection, linkProps } from '../lib/router';
import { LangThemeEgg } from './LangThemeEgg';

const EMAIL = 'info@ax07.dev';

const socials = [
  { name: 'Instagram', href: 'https://www.instagram.com/ax07.dev/', icon: <InstagramIcon /> },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/ax07dev/', icon: <LinkedInIcon /> },
  { name: 'Google reviews', href: 'https://www.google.com/maps/place/Ax07.dev/@53.610463,-6.1782585,17z/data=!4m8!3m7!1s0x486723d9ac8ab287:0xf678bf2be86c6c7f!8m2!3d53.610463!4d-6.1782585!9m1!1b1!16s%2Fg%2F11zz3_6_gw', icon: <GoogleIcon /> },
  { name: 'GitHub', href: 'https://github.com/AX07', icon: <GitHubIcon /> },
];

const explore = [
  { id: 'showcase', label: 'See it work' },
  { id: 'features', label: 'Features' },
  { id: 'proof', label: 'Speed test' },
  { id: 'work', label: 'Work' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'FAQ' },
];

const pages = [
  { path: '/work', label: 'All work' },
  { path: '/about', label: 'About' },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line px-5 pb-8 pt-16 sm:px-6 sm:pt-20">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <img src="/logo-mark.png" alt="" width={24} height={24} className="h-6 w-6 dark:invert" />
              <span className="font-display text-[18px] font-semibold tracking-tight">ax07</span>
            </div>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-muted">
              Independent web studio. Custom websites, booking systems and calculators, designed and engineered in Dublin and
              Tavira.
            </p>
            <a
              onClick={openQuiz} href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-6 !min-h-[44px] text-[14px]"
            >
              Show me my site
            </a>
          </div>

          {/* Contact */}
          <FooterColumn title="Contact">
            <FooterLink href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)} external>
              WhatsApp +353 89 441 9127
            </FooterLink>
            <FooterLink href={`mailto:${EMAIL}`}>{EMAIL}</FooterLink>
            <li className="text-[14px] text-subtle">Dublin, Ireland · Tavira, Algarve</li>
          </FooterColumn>

          {/* Find us */}
          <FooterColumn title="Find us">
            {socials.map((s) => (
              <li key={s.name}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-[14px] text-fg transition-colors hover:text-accent"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface">{s.icon}</span>
                  {s.name}
                </a>
              </li>
            ))}
          </FooterColumn>

          {/* Explore */}
          <FooterColumn title="Explore">
            {explore.map((l) => (
              <li key={l.id}>
                <button type="button" onClick={() => goToSection(l.id)} className="cursor-pointer text-[14px] text-fg transition-colors hover:text-accent">
                  {l.label}
                </button>
              </li>
            ))}
            {pages.map((pg) => (
              <li key={pg.path}>
                <a {...linkProps(pg.path)} className="text-[14px] text-fg transition-colors hover:text-accent">
                  {pg.label}
                </a>
              </li>
            ))}
          </FooterColumn>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-6 text-[13px] text-subtle sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} ax07. All rights reserved.</span>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {(['Cookies', 'Privacy', 'Terms'] as const).map((label) => (
              <a key={label} {...linkProps(`/${label.toLowerCase()}`)} className="transition-colors hover:text-fg">
                {label}
              </a>
            ))}
            {/* Private: demo links for clients (password-protected, kept out of search) */}
            <a {...linkProps('/admin')} rel="nofollow" className="transition-colors hover:text-fg">
              Admin
            </a>
          </div>
        </div>
      </div>

      <LangThemeEgg />

      {/* Signature: the brand artwork closes the page */}
      <div className="mx-auto mt-8 max-w-6xl overflow-hidden rounded-lg border border-line shadow-card">
        <img
          src="/brand/footer-banner-1400.webp"
          srcSet="/brand/footer-banner-800.webp 800w, /brand/footer-banner-1400.webp 1400w, /brand/footer-banner-2000.webp 2000w"
          sizes="(min-width: 1200px) 72rem, 100vw"
          width={2000}
          height={1116}
          alt="ax07.dev, 3D web experience"
          loading="lazy"
          decoding="async"
          className="block h-auto w-full"
        />
      </div>

    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="eyebrow mb-4">{title}</h2>
      <ul className="space-y-3">{children}</ul>
    </div>
  );
}

function FooterLink({ href, external, children }: { href: string; external?: boolean; children: ReactNode }) {
  return (
    <li>
      <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="text-[14px] text-fg transition-colors hover:text-accent"
      >
        {children}
      </a>
    </li>
  );
}

/* ---------------------------------------------------------------- Icons */

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
      <defs>
        <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#feda75" />
          <stop offset="0.35" stopColor="#fa7e1e" />
          <stop offset="0.6" stopColor="#d62976" />
          <stop offset="1" stopColor="#4f5bd5" />
        </linearGradient>
      </defs>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="url(#ig-grad)" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.3" fill="none" stroke="url(#ig-grad)" strokeWidth="2" />
      <circle cx="17.4" cy="6.6" r="1.3" fill="url(#ig-grad)" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-[#0a66c2]" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.09 3.58-5.17 3.58-8.64z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3A7.2 7.2 0 0 1 12 19.3a7.2 7.2 0 0 1-6.76-4.97H1.24v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.24 14.33A7.2 7.2 0 0 1 4.86 12c0-.81.14-1.6.38-2.33v-3.1h-4A12 12 0 0 0 0 12c0 1.94.46 3.77 1.24 5.43l4-3.1z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43A12 12 0 0 0 1.24 6.57l4 3.1A7.2 7.2 0 0 1 12 4.75z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-fg" aria-hidden="true">
      <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.57v-2.02c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .3" />
    </svg>
  );
}
