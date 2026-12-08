import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { HTML_LANG, metaFor, PAGES, pageUrl, SITE_URL } from './src/lib/seo';
import { LANGS, localePath, translate, type Lang } from './src/i18n';
import { faqs, plans, processSteps, projects, WHATSAPP_NUMBER } from './src/lib/content';
import legal from './src/data/legal.json';
import demoPreviews from './src/data/demo-previews.json';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const NICHES = [['vet', 'Vet clinics'], ['dentist', 'Dental clinics'], ['physiotherapy', 'Physiotherapy clinics'], ['hair-salon', 'Hair and nail salons'], ['personal-trainer', 'Personal trainers'], ['photographer', 'Photographers'], ['wedding-planner', 'Wedding planners'], ['holiday-rental', 'Holiday rentals and guesthouses'], ['real-estate', 'Estate agents'], ['architects', 'Architecture studios'], ['builders', 'Builders'], ['car-rental', 'Car rental'], ['yacht-rental', 'Yacht rental'], ['website-cost', 'Price guide for 2026']];

/**
 * The page's words as plain HTML inside #root, for AI assistants and crawlers that do not run
 * JavaScript. Built from the same data the app renders; React replaces it when it mounts.
 * Hidden until then so visitors see no unstyled flash; shown if JavaScript is off.
 */
function pageText(path: string, lang: Lang) {
  const t = (s: string) => escape(translate(lang, s));
  const h = (level: number, s: string) => `<h${level}>${s}</h${level}>`;
  const p = (s: string) => `<p>${s}</p>`;
  const meta = metaFor(path, lang);
  const page = path.slice(1) as 'privacy' | 'terms' | 'cookies';
  const doc = legal[lang][page];
  const work = () => projects.map((x) => h(3, t(x.title)) + p(`${t(x.kind)}, ${t(x.place)}. ${t(x.description)}`)).join('');
  const body = doc
    ? h(1, escape(doc.title)) + doc.sections.map(([head, ...ps]) => h(2, escape(head)) + ps.map((s) => p(escape(s))).join('')).join('')
    : h(1, path === '/' ? `${t('Websites that turn visitors')} ${t('into booked clients.')}` : escape(meta.title)) +
      p(escape(meta.description)) +
      (path === '/work' ? work() : '') +
      (path === '/'
        ? processSteps.map((s) => h(2, t(s.title)) + p(t(s.body))).join('') +
          plans.map((x) => h(2, `${t(x.name)}: ${x.price} ${t(x.cadence)}`) + p(t(x.extra)) + `<ul>${x.features.map((f) => `<li>${t(f)}</li>`).join('')}</ul>`).join('') +
          work() +
          faqs.map((f) => h(2, t(f.q)) + p(t(f.a)) + (f.parts ?? []).map((x) => p(`${t(x.lead)} ${t(x.text)}`)).join('')).join('') +
          `<ul>${NICHES.map(([slug, name]) => `<li><a href="/${slug}">${t(name)}</a></li>`).join('')}</ul>`
        : '');
  const links = ['/', '/work', '/about', '/privacy', '/terms'].map((to) => `<a href="${localePath(to, lang)}">${escape(metaFor(to, lang).title)}</a>`).join(' · ');
  const contact = p(`WhatsApp: <a href="https://wa.me/${WHATSAPP_NUMBER}">+353 89 441 9127</a>. Email: <a href="mailto:info@ax07.dev">info@ax07.dev</a>`);
  return `<main id="prerender">${body}${contact}<nav>${links}</nav></main>
    <style>#prerender{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}</style>
    <noscript><style>#prerender{position:relative;z-index:2;width:auto;height:auto;overflow:visible;clip-path:none;max-width:720px;margin:0 auto;padding:32px 20px;font:16px/1.6 system-ui,sans-serif}</style></noscript>`;
}

/**
 * Writes dist/<page>/index.html for every public page with its own title, description and
 * canonical URL. Vercel serves real files before the SPA rewrite, so crawlers and link previews
 * get the right metadata for /work and /about without running JavaScript.
 */
function pageHtml(): Plugin {
  return {
    name: 'ax07-page-html',
    apply: 'build',
    closeBundle() {
      const outDir = resolve(__dirname, 'dist');
      // Preload the two Latin text faces so the headline paints in its real font, without a swap
      const fonts = readdirSync(resolve(outDir, 'assets')).filter((f) => /^inter(-tight)?-latin-wght-normal-.*\.woff2$/.test(f));
      const preloads = fonts.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`).join('\n    ');
      const base = readFileSync(resolve(outDir, 'index.html'), 'utf8').replace('</title>', `</title>\n    ${preloads}`);
      writeFileSync(resolve(outDir, 'index.html'), base);
      // Every public page in every language, each pointing search engines at its translations
      for (const [path, lang] of Object.keys(PAGES).flatMap((p) => LANGS.map((l) => [p, l] as const))) {
        const meta = metaFor(path, lang);
        const url = pageUrl(path, lang);
        const alternates = [...LANGS.map((l) => [HTML_LANG[l], pageUrl(path, l)]), ['x-default', pageUrl(path, 'en')]]
          .map(([code, href]) => `<link rel="alternate" hreflang="${code}" href="${href}" />`)
          .join('\n    ');
        // No 3D on the inner pages: skip the model download
        const html = (path === '/' ? base : base.replace(/\s*<link rel="preload" href="\/logo-points\.bin"[^>]*>/, ''))
          .replace('<html lang="en-IE">', `<html lang="${HTML_LANG[lang]}">`)
          .replace('</title>', `</title>\n    ${alternates}`)
          .replace(/(<meta\s+property="og:locale"\s+content=")[^"]*(")/, `$1${{ en: 'en_IE', es: 'es_ES', pt: 'pt_PT' }[lang]}$2`)
          .replace(/<title>[^<]*<\/title>/, `<title>${escape(meta.title)}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${escape(meta.description)}$2`)
          .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${escape(meta.title)}$2`)
          .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${escape(meta.description)}$2`)
          .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/, `$1${url}$2`)
          .replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${url}$2`)
          .replace(/<noscript>[\s\S]*?<\/noscript>/, '')
          .replace('<div id="root"></div>', () => `<div id="root">${pageText(path, lang)}</div>`);
        const file = resolve(outDir, `.${new URL(url).pathname.replace(/\/$/, '')}/index.html`);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, html);
      }
      // Client demo links: the link preview and tab icon are the client's own (from their site's /assets), not ax07's
      for (const d of demoPreviews) {
        for (const sub of ['', '/admin', '/user']) {
          const url = `${SITE_URL}/demo/${d.slug}${sub}`;
          const metas: Record<string, string> = {
            'og:site_name': d.name, 'og:locale': d.locale, 'og:title': d.title, 'og:description': d.description, 'og:url': url,
            'og:image': `${d.site}assets/og.jpg`, 'og:image:alt': d.name,
          };
          let html = base
            .replace(/\s*<link rel="preload" href="\/logo-points\.bin"[^>]*>/, '')
            .replace(/\s*<link\s+rel="canonical"[^>]*>/, '')
            .replace(/\s*<link rel="(?:icon|apple-touch-icon)"[^>]*>/g, '')
            .replace(/<title>[^<]*<\/title>/, `<title>${escape(d.title)}</title>
    <meta name="robots" content="noindex" />
    <link rel="icon" type="image/png" sizes="32x32" href="${d.site}assets/icons/favicon-32.png" />
    <link rel="apple-touch-icon" href="${d.site}assets/icons/apple-touch-icon.png" />`)
            .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${escape(d.description)}$2`);
          for (const [key, value] of Object.entries(metas)) html = html.replace(new RegExp(`(<meta\\s+property="${key}"\\s+content=")[^"]*(")`), `$1${escape(value)}$2`);
          const file = resolve(outDir, `./demo/${d.slug}${sub}/index.html`);
          mkdirSync(dirname(file), { recursive: true });
          writeFileSync(file, html);
        }
      }
      // Vercel serves dist/404.html, with a 404 status, for any address that has no file and no
      // rewrite. The app sees the unknown path and renders the not-found page.
      const notFound = base
        .replace(/\s*<link rel="preload" href="\/logo-points\.bin"[^>]*>/, '')
        .replace(/<title>[^<]*<\/title>/, '<title>Page not found | ax07.dev</title>\n    <meta name="robots" content="noindex" />')
        .replace(/\s*<link\s+rel="canonical"[^>]*>/, '');
      writeFileSync(resolve(outDir, '404.html'), notFound);
    },
  };
}

/** Vercel runs api/ in production; this runs the site check in `npm run dev` and `preview` too. */
function siteCheckDev(): Plugin {
  const use = async (server: { middlewares: { use: (path: string, fn: unknown) => void } }) => {
    server.middlewares.use('/api/check', (await import(pathToFileURL(resolve(__dirname, 'api/check.js')).href)).default);
  };
  return { name: 'ax07-site-check-dev', configureServer: use, configurePreviewServer: use };
}

export default defineConfig({
  // Our JSX runtime translates text as it renders (src/i18n)
  plugins: [react({ jsxImportSource: '@i18n' }), tailwindcss(), pageHtml(), siteCheckDev()],
  resolve: { alias: { '@i18n': resolve(__dirname, 'src/i18n') } },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        // Keep three.js out of the critical path: it ships in its own chunk, loaded after first paint
        manualChunks(id) {
          if (/node_modules\/(three|@react-three|react-reconciler|its-fine|suspend-react|react-use-measure|zustand)\//.test(id)) return 'three';
          if (/node_modules\/(motion|framer-motion|motion-dom|motion-utils)\//.test(id)) return 'motion';
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
        },
      },
    },
  },
});
