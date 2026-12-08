import { useEffect, useState } from 'react';
import { localePath, t } from '../i18n';
import { Gauge } from '../components/Gauge';
import { runSpeedTest } from '../lib/pagespeed';
import { whatsappLink } from '../lib/content';
import { SITE_URL } from '../lib/seo';

interface Report {
  url: string;
  score: number;
  verdict: string;
  checks: { name: string; ok: boolean | null; weight: number; pain: string }[];
}

/**
 * /report?url=their-site.com: the full website report. The button sends its summary and link to Alex
 * on WhatsApp, which is how the visitor becomes an enquiry. Nothing is stored: the link runs the check again.
 */
export function ReportPage() {
  const site = (new URLSearchParams(window.location.search).get('url') ?? '').trim().slice(0, 200);
  const [report, setReport] = useState<Report | null>(null);
  const [failed, setFailed] = useState(!site);
  // Google's speed score arrives later, and is left out when Google refuses: no estimates in a report
  const [speed, setSpeed] = useState<number | null>(null);

  useEffect(() => {
    if (!site) return;
    const controller = new AbortController();
    fetch(`/api/check?url=${encodeURIComponent(site)}`, { signal: controller.signal })
      .then(async (r) => (r.ok ? setReport(await r.json()) : setFailed(true)))
      .catch(() => controller.signal.aborted || setFailed(true));
    runSpeedTest(site, controller.signal)
      .then((r) => setSpeed(r.score))
      .catch(() => {});
    return () => controller.abort();
  }, [site]);

  const host = site.replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
  const problems = report?.checks.filter((c) => c.ok === false).sort((a, b) => b.weight - a.weight) ?? [];
  const passed = report?.checks.filter((c) => c.ok === true) ?? [];

  const message = report
    ? [
        t('Hi Alex, here is my website report from ax07.dev.'),
        `${host}: ${report.score}/100, ${t(report.verdict)}`,
        speed === null ? '' : t('Google phone speed: {n}/100', { n: speed }),
        ...problems.slice(0, 3).map((c) => `• ${t(c.pain)}`),
        `${SITE_URL}${localePath(`/report?url=${encodeURIComponent(host)}`)}`,
        t('Can you tell me how to fix it?'),
      ]
        .filter(Boolean)
        .join('\n')
    : t('Hi Alex, the website check could not read my site, can you look at it? {host}', { host });

  const send = (label: string) => (
    <div className="mt-8">
      <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full">
        {label}
      </a>
      <p className="mt-3 text-center text-[13px] text-subtle">
        <a href={`mailto:info@ax07.dev?subject=${encodeURIComponent(host)}&body=${encodeURIComponent(message)}`} className="underline">
          Or send it by email
        </a>
      </p>
    </div>
  );

  return (
    <main className="relative z-10 px-5 pb-28 pt-32 sm:px-6 sm:pt-40">
      <article className="card mx-auto max-w-2xl p-6 sm:p-10" aria-live="polite">
        <span className="eyebrow">Website report</span>
        <h1 className="display mt-3 break-words text-title-lg">{host || 'ax07.dev'}</h1>

        {!report && !failed && <p className="mt-6 text-body-sm text-muted">Reading your site…</p>}

        {failed && (
          <>
            <p className="mt-6 text-body-sm text-muted">We couldn’t read that site automatically. Send it to us and we’ll check it by hand.</p>
            {host && send(t('Ask for a hand check on WhatsApp'))}
          </>
        )}

        {report && (
          <>
            <div className="mt-8 flex justify-center gap-8">
              <Gauge score={report.score} size={120} label={t('Website checklist')} />
              {speed !== null && <Gauge score={speed} size={120} label={t('Speed on a phone')} />}
            </div>
            <p className="mt-4 text-center text-[17px] font-semibold">{t(report.verdict)}</p>
            {send(t('Send me this report on WhatsApp'))}

            {problems.length > 0 && <h2 className="mt-10 text-[18px] font-semibold">What to fix</h2>}
            <ul className="mt-3 space-y-2">
              {problems.map((c) => (
                <li key={c.name} className="rounded-sm bg-raised px-4 py-3">
                  <p className="text-[15px] font-semibold">{t(c.name)}</p>
                  <p className="mt-0.5 text-[14px] leading-snug text-muted">{t(c.pain)}</p>
                </li>
              ))}
            </ul>

            <h2 className="mt-10 text-[18px] font-semibold">Already fine</h2>
            <ul className="mt-3 grid gap-1.5 text-[14px] text-muted sm:grid-cols-2">
              {passed.map((c) => (
                <li key={c.name}>
                  <span aria-hidden="true" className="text-accent">✓ </span>
                  {t(c.name)}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[12px] leading-relaxed text-subtle">
              Automatic check of your home page. It does not judge design, so ask us for that part.
            </p>
          </>
        )}
      </article>
    </main>
  );
}
