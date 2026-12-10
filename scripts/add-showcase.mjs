// Builds ax07.dev/templates from the studio's approved templates (list: scripts/showcase.json).
//   node scripts/add-showcase.mjs [frames dir]
// Copies each template to public/templates/<slug>/ with the files it uses, and writes public/templates/index.html.
// With a frames dir (from studio library/templates/_core/media/reel.mjs) it also encodes the card videos and the
// Work page reels. Frames need ffmpeg on PATH or FFMPEG=<path>.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { writeCardPage } from './card-page.mjs';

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
  en: { lang: 'en-IE', title: 'Website showcase', eyebrow: 'Concept templates', lead: 'Fifteen kinds of business, fifteen different websites. Each one moves as the visitor scrolls. Open any of them and try it.', all: 'All work', open: 'Open the website', how: 'How it works for you', cost: 'What a website costs', ctaH: 'Yours could look like this.', ctaP: 'We start from the one closest to your business and make it yours: your place, your pictures, your prices.', contact: 'Contact', wa: 'Hi ax07, I saw your website showcase.', foot: 'Concept designs by ax07.dev. The businesses, people, prices and results shown are samples, not real offers. Pictures and films are AI-generated and show no real premises, people or vehicles, except the video and before and after photos in the dental sample.' },
  es: { lang: 'es', title: 'Muestra de páginas web', eyebrow: 'Plantillas conceptuales', lead: 'Quince tipos de negocio, quince páginas web distintas. Cada una se mueve cuando el visitante se desplaza. Abre cualquiera y pruébala.', all: 'Todos los trabajos', open: 'Abrir la página web', how: 'Cómo funciona para ti', cost: 'Cuánto cuesta una web', ctaH: 'La tuya podría verse así.', ctaP: 'Partimos de la más cercana a tu negocio y la hacemos tuya: tu local, tus fotos, tus precios.', contact: 'Contactar', wa: 'Hola ax07, he visto vuestra muestra de páginas web.', foot: 'Diseños conceptuales de ax07.dev. Los negocios, personas, precios y resultados que aparecen son ejemplos, no ofertas reales. Las imágenes y los vídeos se han generado con IA y no muestran locales, personas ni vehículos reales, salvo el vídeo y las fotos de antes y después del ejemplo dental. Las páginas de ejemplo están en inglés.' },
  pt: { lang: 'pt-PT', title: 'Mostra de websites', eyebrow: 'Modelos conceptuais', lead: 'Quinze tipos de negócio, quinze websites diferentes. Cada um ganha movimento à medida que o visitante desliza. Abra qualquer um e experimente.', all: 'Todos os trabalhos', open: 'Abrir o website', how: 'Como funciona para si', cost: 'Quanto custa um website', ctaH: 'O seu pode ficar assim.', ctaP: 'Partimos do mais próximo do seu negócio e tornamo-lo seu: o seu espaço, as suas fotografias, os seus preços.', contact: 'Contactar', wa: 'Olá ax07, vi a vossa mostra de websites.', foot: 'Desenhos conceptuais da ax07.dev. Os negócios, pessoas, preços e resultados apresentados são exemplos, não ofertas reais. As imagens e os vídeos foram gerados por IA e não mostram espaços, pessoas ou veículos reais, exceto o vídeo e as fotografias de antes e depois do exemplo dentário. As páginas de exemplo estão em inglês.' },
};
// trades with a card but no studio template: their example lives elsewhere
const extras = [
  { slug: 'dentist', name: 'Harbour Dental', page: 'dentist', site: '/templates/harbour-dental', video: '/templates/media/harbour-dental.mp4', poster: '/templates/media/harbour-dental.jpg',
    kind: { en: 'Dental clinic', es: 'Clínica dental', pt: 'Clínica dentária' }, line: { en: 'Treatments, prices and booking on one page that moves as you scroll.', es: 'Tratamientos, precios y reservas en una página que se mueve al desplazarse.', pt: 'Tratamentos, preços e marcações numa página que ganha movimento ao deslizar.' } },
  { slug: 'real-estate', name: 'Property showcase', page: 'real-estate', site: '/realestate', video: '/realestate/media/hero-beach.mp4', poster: '/realestate/media/hero-beach.jpg',
    kind: { en: 'Estate agent', es: 'Inmobiliaria', pt: 'Imobiliária' }, line: { en: 'Three ways to arrive at a property, and listings that move.', es: 'Tres formas de llegar a una propiedad, y anuncios en movimiento.', pt: 'Três formas de chegar a um imóvel, e anúncios em movimento.' } },
];
const cards = [...extras, ...list.map((t) => ({ ...t, site: `/templates/${t.slug}`, video: `/templates/media/${t.slug}.mp4`, poster: `/templates/media/${t.slug}.jpg` }))];
writeCardPage({ file: `${OUT}/index.html`, image: `https://ax07.dev/templates/media/${list[0].slug}.jpg`, copy, cards });
console.log(list.length, 'templates,', (total / 1048576).toFixed(1), 'MB of template files');
