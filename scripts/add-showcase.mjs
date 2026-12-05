// Builds ax07.dev/templates from the studio's approved templates (list: scripts/showcase.json).
//   node scripts/add-showcase.mjs [frames dir]
// Copies each template to public/templates/<slug>/ with the files it uses, and writes public/templates/index.html.
// With a frames dir (from studio library/templates/_core/media/reel.mjs) it also encodes the card videos and the
// Work page reels. Frames need ffmpeg on PATH or FFMPEG=<path>.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const STUDIO = path.resolve('../../studio/library/templates');
const OUT = 'public/templates';
const list = JSON.parse(fs.readFileSync('scripts/showcase.json', 'utf8'));
const frames = process.argv[2];
let total = 0;

for (const t of list) {
  const from = path.join(STUDIO, t.dir), to = path.join(OUT, t.slug), base = `/templates/${t.slug}/`;
  const wanted = new Set(['index.html', 'site.config.js', ...(t.extra || [])]);
  for (const d of t.extraDirs || []) for (const f of fs.readdirSync(path.join(from, d))) wanted.add(`${d}/${f}`); // scroll film frames are named in code, not in markup
  const texts = new Map();
  for (const file of wanted) { // grows while it is walked: scripts and styles name further files
    assert(fs.existsSync(path.join(from, file)), `${t.slug}: missing ${file}`);
    if (!/\.(html|js|css)$/.test(file)) continue;
    const text = fs.readFileSync(path.join(from, file), 'utf8');
    texts.set(file, text);
    for (const [hit] of text.matchAll(/assets\/[\w./-]+\.\w+/g)) wanted.add(hit);
    if (text.includes('assets/${')) for (const f of fs.readdirSync(path.join(from, 'assets'))) if (/\.webp$/.test(f)) wanted.add(`assets/${f}`);
    if (file.endsWith('.css')) for (const m of text.matchAll(/url\(["']?(?!data:|https?:|#)([^"')]+)/g)) wanted.add(path.posix.join(path.posix.dirname(file), m[1]));
  }
  for (const file of wanted) {
    const dest = path.join(to, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const text = texts.get(file);
    if (text === undefined || file.endsWith('.css')) fs.copyFileSync(path.join(from, file), dest);
    // absolute addresses: the pages are served without a trailing slash, so relative ones would miss
    else fs.writeFileSync(dest, text.replace(/(["'`(=,]\s*|\s)(assets\/|site\.config\.js|project\.html|crm\/index\.html|data\.js)/g, `$1${base}$2`));
    total += fs.statSync(dest).size;
  }
}

if (frames) {
  const ff = process.env.FFMPEG || 'ffmpeg';
  const x = ['-an', '-c:v', 'libx264', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
  const run = (...a) => execFileSync(ff, ['-y', '-loglevel', 'error', ...a]);
  fs.mkdirSync(`${OUT}/media`, { recursive: true });
  for (const t of list) {
    run('-framerate', '12', '-i', `${frames}/${t.slug}/desk/%03d.jpg`, '-vf', 'scale=960:540', ...x, '-crf', '27', `${OUT}/media/${t.slug}.mp4`);
    run('-i', `${frames}/${t.slug}/desk/000.jpg`, '-vf', 'scale=960:540', '-q:v', '4', `${OUT}/media/${t.slug}.jpg`);
  }
  // the Work tile: every template in turn, wide for desktop and tall for phones
  for (const [suffix, mode, size] of [['', 'desk', '1280:720'], ['-m', 'phone', '540:960']]) {
    const inputs = list.flatMap((t) => ['-framerate', '18', '-i', `${frames}/${t.slug}/${mode}/%03d.jpg`]);
    const graph = list.map((_, i) => `[${i}:v]scale=${size},setsar=1[v${i}]`).join(';') + ';' + list.map((_, i) => `[v${i}]`).join('') + `concat=n=${list.length}:v=1,fps=18[v]`;
    run(...inputs, '-filter_complex', graph, '-map', '[v]', ...x, '-crf', '29', `public/work/reels/templates${suffix}.mp4`);
    run('-i', `${frames}/${list[0].slug}/${mode}/000.jpg`, '-vf', `scale=${size}`, '-q:v', '4', `public/work/reels/templates${suffix}.jpg`);
  }
}

// ---------- the showcase page, in the look of /realestate ----------
const copy = {
  en: { lang: 'en-IE', title: 'Website showcase', eyebrow: 'Concept templates', lead: 'Thirteen kinds of business, thirteen different websites. Each one moves as the visitor scrolls. Open any of them and try it.', all: 'All work', open: 'Open the website', ctaH: 'Yours could look like this.', ctaP: 'We start from the one closest to your business and make it yours: your place, your pictures, your prices.', contact: 'Contact', wa: 'Hi ax07, I saw your website showcase.', foot: 'Concept designs by ax07.dev. The businesses, people, prices and results shown are samples, not real offers. Pictures and films are AI-generated and show no real premises, people or vehicles.' },
  es: { lang: 'es', title: 'Muestra de páginas web', eyebrow: 'Plantillas conceptuales', lead: 'Trece tipos de negocio, trece páginas web distintas. Cada una se mueve cuando el visitante se desplaza. Abre cualquiera y pruébala.', all: 'Todos los trabajos', open: 'Abrir la página web', ctaH: 'La tuya podría verse así.', ctaP: 'Partimos de la más cercana a tu negocio y la hacemos tuya: tu local, tus fotos, tus precios.', contact: 'Contactar', wa: 'Hola ax07, he visto vuestra muestra de páginas web.', foot: 'Diseños conceptuales de ax07.dev. Los negocios, personas, precios y resultados que aparecen son ejemplos, no ofertas reales. Las imágenes y los vídeos se han generado con IA y no muestran locales, personas ni vehículos reales. Las páginas de ejemplo están en inglés.' },
  pt: { lang: 'pt-PT', title: 'Mostra de websites', eyebrow: 'Modelos conceptuais', lead: 'Treze tipos de negócio, treze websites diferentes. Cada um ganha movimento à medida que o visitante desliza. Abra qualquer um e experimente.', all: 'Todos os trabalhos', open: 'Abrir o website', ctaH: 'O seu pode ficar assim.', ctaP: 'Partimos do mais próximo do seu negócio e tornamo-lo seu: o seu espaço, as suas fotografias, os seus preços.', contact: 'Contactar', wa: 'Olá ax07, vi a vossa mostra de websites.', foot: 'Desenhos conceptuais da ax07.dev. Os negócios, pessoas, preços e resultados apresentados são exemplos, não ofertas reais. As imagens e os vídeos foram gerados por IA e não mostram espaços, pessoas ou veículos reais. As páginas de exemplo estão em inglês.' },
};
const re = fs.readFileSync('public/realestate/index.html', 'utf8');
const style = re.slice(re.indexOf('<style>'), re.indexOf('</style>')) +
  '.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,480px),1fr));gap:18px}.card{display:block;padding:12px;transition:transform .25s var(--ease)}.card:hover{transform:translateY(-3px)}.card video{border-radius:22px}.card .info{padding:16px 10px 8px}.card h3{font-size:24px}.card .micro{margin-bottom:6px}.card p{max-width:46ch}</style>';
const fonts = re.slice(re.indexOf('<link rel="preconnect"'), re.indexOf('<style>'));
const t0 = copy.en;
const card = (t) => `<a class="card glass" href="/templates/${t.slug}"><video muted loop playsinline preload="none" poster="/templates/media/${t.slug}.jpg" src="/templates/media/${t.slug}.mp4" aria-label="${t.name} website, scrolling"></video><div class="info"><div><span class="micro" data-t="kind.${t.slug}">${t.kind.en}</span><h3>${t.name}</h3><p data-t="line.${t.slug}">${t.line.en}</p></div><span class="btn" data-t="open">${t0.open}</span></div></a>`;
for (const l of ['es', 'pt']) for (const t of list) Object.assign(copy[l], { [`kind.${t.slug}`]: t.kind[l], [`line.${t.slug}`]: t.line[l] });
for (const l of ['es', 'pt']) for (const k of Object.keys(copy.en)) assert(copy[l][k], `${l} is missing ${k}`);

fs.writeFileSync(`${OUT}/index.html`, `<!doctype html>
<html lang="en-IE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t0.title} | ax07.dev</title>
<meta name="description" content="${t0.lead}">
<meta property="og:title" content="${t0.title} | ax07.dev"><meta property="og:image" content="https://ax07.dev/templates/media/${list[0].slug}.jpg">
<link rel="icon" href="/realestate/media/logo.png">
${fonts}${style}</head>
<body>
<div class="waves" aria-hidden="true"><img src="/realestate/media/waves-1376.webp" srcset="/realestate/media/waves-768.webp 768w, /realestate/media/waves-1376.webp 1376w, /realestate/media/waves-1920.webp 1920w" sizes="100vw" alt="" width="1376" height="768"></div>
<main class="wrap">
  <header class="top"><a class="brand" href="/" data-home aria-label="ax07.dev home page"><img src="/realestate/media/logo.png" alt=""><b>ax07<span>.dev</span></b></a><a class="btn" href="/work" data-work data-t="all">${t0.all}</a></header>
  <div class="hero"><span class="micro" data-t="eyebrow">${t0.eyebrow}</span><h1 data-t="title">${t0.title}</h1><p class="lead" data-t="lead">${t0.lead}</p></div>
  <div class="cards">
    ${list.map(card).join('\n    ')}
  </div>
  <div class="cta glass"><span class="micro">ax07.dev</span><h2 data-t="ctaH">${t0.ctaH}</h2><p class="lead" data-t="ctaP">${t0.ctaP}</p><div class="row"><a class="btn btn-primary" href="/work" data-work data-t="all">${t0.all}</a><a class="btn" data-wa data-t="contact">${t0.contact}</a></div></div>
  <footer data-t="foot">${t0.foot}</footer>
</main>
<script>
// /es/templates and /pt/templates serve this same file
const COPY = ${JSON.stringify({ es: copy.es, pt: copy.pt })};
const lang = (location.pathname.match(/^\\/(es|pt)\\//) || [])[1];
let wa = ${JSON.stringify(t0.wa)};
if (lang) {
  const c = COPY[lang]; document.documentElement.lang = c.lang; document.title = c.title + ' | ax07.dev'; wa = c.wa;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = c[el.dataset.t];
  for (const a of document.querySelectorAll('[data-work]')) a.href = '/' + lang + '/work';
  document.querySelector('[data-home]').href = '/' + lang;
}
for (const a of document.querySelectorAll('[data-wa]')) { a.href = 'https://wa.me/353894419127?text=' + encodeURIComponent(wa); a.target = '_blank'; a.rel = 'noopener'; }
const videos = document.querySelectorAll('video');
if (matchMedia('(prefers-reduced-motion: reduce)').matches) videos.forEach((v) => (v.preload = 'none'));
else {
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: .25 });
  videos.forEach((v) => io.observe(v));
}
</script>
</body></html>
`);
console.log(list.length, 'templates,', (total / 1048576).toFixed(1), 'MB of template files');
