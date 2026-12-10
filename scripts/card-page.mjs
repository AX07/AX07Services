// The card page used by /templates and /showcase: one video card per site, in the look of /realestate; es and pt by path.
import fs from 'node:fs';
import assert from 'node:assert/strict';

export function writeCardPage({ file, image, copy, cards }) {
const re = fs.readFileSync('public/realestate/index.html', 'utf8');
const style = re.slice(re.indexOf('<style>'), re.indexOf('</style>')) +
  '.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,480px),1fr));gap:18px}.card{display:block;padding:12px;transition:transform .25s var(--ease)}.card:hover{transform:translateY(-3px)}.card video{border-radius:22px}.card .info{padding:16px 10px 8px}.card h3{font-size:24px}.card .micro{margin-bottom:6px}.card p{max-width:46ch}.card h3 a{color:inherit;text-decoration:none}.card .row{margin-top:14px;display:flex;flex-wrap:wrap;gap:8px}</style>';
const fonts = re.slice(re.indexOf('<link rel="preconnect"'), re.indexOf('<style>'));
const t0 = copy.en;
// the picture and name lead to the trade's own page; without one, straight to the website
const card = (t) => {
  const to = t.page ? `href="/${t.page}" data-self="/${t.page}"` : `href="${t.site}"`;
  return `<div class="card glass"><a ${to}><video muted loop playsinline preload="none" poster="${t.poster}" src="${t.video}" aria-label="${t.name} website, scrolling"></video></a><div class="info"><div><span class="micro" data-t="kind.${t.slug}">${t.kind.en}</span><h3><a ${to}>${t.name}</a></h3><p data-t="line.${t.slug}">${t.line.en}</p></div><div class="row">${t.page ? `<a class="btn btn-primary" ${to} data-t="how">${t0.how}</a>` : ''}<a class="btn" href="${t.site}" data-t="open">${t0.open}</a></div></div></div>`;
};
for (const l of ['es', 'pt']) for (const t of cards) Object.assign(copy[l], { [`kind.${t.slug}`]: t.kind[l], [`line.${t.slug}`]: t.line[l] });
for (const l of ['es', 'pt']) for (const k of Object.keys(copy.en)) assert(copy[l][k], `${l} is missing ${k}`);

fs.writeFileSync(`${file}`, `<!doctype html>
<html lang="en-IE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t0.title} | ax07.dev</title>
<meta name="description" content="${t0.lead}">
<meta property="og:title" content="${t0.title} | ax07.dev"><meta property="og:image" content="${image}">
<link rel="icon" href="/realestate/media/logo.png">
${fonts}${style}</head>
<body>
<div class="waves" aria-hidden="true"><img src="/realestate/media/waves-1376.webp" srcset="/realestate/media/waves-768.webp 768w, /realestate/media/waves-1376.webp 1376w, /realestate/media/waves-1920.webp 1920w" sizes="100vw" alt="" width="1376" height="768"></div>
<main class="wrap">
  <header class="top"><a class="brand" href="/" data-home aria-label="ax07.dev home page"><img src="/realestate/media/logo.png" alt=""><b>ax07<span>.dev</span></b></a><a class="btn" href="/work" data-work data-t="all">${t0.all}</a></header>
  <div class="hero"><span class="micro" data-t="eyebrow">${t0.eyebrow}</span><h1 data-t="title">${t0.title}</h1><p class="lead" data-t="lead">${t0.lead}</p></div>
  <div class="cards">
    ${cards.map(card).join('\n    ')}
  </div>
  <div class="cta glass"><span class="micro">ax07.dev</span><h2 data-t="ctaH">${t0.ctaH}</h2><p class="lead" data-t="ctaP">${t0.ctaP}</p><div class="row"><a class="btn btn-primary" href="/work" data-work data-t="all">${t0.all}</a><a class="btn" data-wa data-t="contact">${t0.contact}</a><a class="btn" href="/website-cost" data-self="/website-cost" data-t="cost">${t0.cost}</a></div></div>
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
  for (const a of document.querySelectorAll('[data-self]')) a.href = '/' + lang + a.dataset.self;
}
for (const a of document.querySelectorAll('[data-wa]')) { a.href = 'https://wa.me/353894419127?text=' + encodeURIComponent(wa); a.target = '_blank'; a.rel = 'noopener'; }
// a Work-page demo returns to where it was opened from
for (const a of document.querySelectorAll('a[href$="?view=work"]')) a.addEventListener('click', () => { try { sessionStorage.setItem('ax07_work_return', '/showcase'); } catch {} });
const videos = document.querySelectorAll('video');
if (matchMedia('(prefers-reduced-motion: reduce)').matches) videos.forEach((v) => (v.preload = 'none'));
else {
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: .25 });
  videos.forEach((v) => io.observe(v));
}
</script>
</body></html>
`);
}
