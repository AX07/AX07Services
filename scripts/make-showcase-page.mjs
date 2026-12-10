// Builds ax07.dev/showcase from src/data/showcase-sites.json (delete a row there to take a site off the page).
//   node scripts/make-showcase-page.mjs
// Each card needs public/showcase/media/<id>.mp4 and .jpg (studio scripts/showcase/record-reels.mjs).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { writeCardPage } from './card-page.mjs';

const sites = JSON.parse(fs.readFileSync('src/data/showcase-sites.json', 'utf8'));
const copy = {
  en: { lang: 'en-IE', title: 'Showcase', eyebrow: 'Websites we have built', lead: 'Real businesses and ideas we have designed and built a website for. Each one is its own design. Open any of them and try it.', all: 'All work', open: 'Open the website', cost: 'What a website costs', ctaH: 'Yours could be next.', ctaP: 'We build a working version of your website in 48 hours. If you do not approve it, you owe nothing.', contact: 'Contact', wa: 'Hi ax07, I saw your showcase.', foot: 'Designed and built by ax07.dev. Some are previews or concepts that the business has not commissioned or launched; prices, offers and figures on them may be samples. Some pictures and films are AI-generated.' },
  es: { lang: 'es', title: 'Escaparate', eyebrow: 'Páginas web que hemos creado', lead: 'Negocios e ideas para los que hemos diseñado y creado una página web. Cada una tiene su propio diseño. Abre cualquiera y pruébala.', all: 'Todos los trabajos', open: 'Abrir la página web', cost: 'Cuánto cuesta una web', ctaH: 'La próxima puede ser la tuya.', ctaP: 'Creamos una versión que funciona de tu web en 48 horas. Si no la apruebas, no pagas nada.', contact: 'Contactar', wa: 'Hola ax07, he visto vuestro escaparate.', foot: 'Diseñadas y creadas por ax07.dev. Algunas son vistas previas o conceptos que el negocio no ha encargado ni publicado; sus precios, ofertas y cifras pueden ser ejemplos. Algunas imágenes y vídeos se han generado con IA.' },
  pt: { lang: 'pt-PT', title: 'Montra', eyebrow: 'Websites que criámos', lead: 'Negócios e ideias para os quais desenhámos e criámos um website. Cada um tem o seu próprio desenho. Abra qualquer um e experimente.', all: 'Todos os trabalhos', open: 'Abrir o website', cost: 'Quanto custa um website', ctaH: 'O próximo pode ser o seu.', ctaP: 'Criamos uma versão funcional do seu website em 48 horas. Se não a aprovar, não paga nada.', contact: 'Contactar', wa: 'Olá ax07, vi a vossa montra.', foot: 'Desenhados e criados pela ax07.dev. Alguns são pré-visualizações ou conceitos que o negócio não encomendou nem publicou; os preços, ofertas e números podem ser exemplos. Algumas imagens e vídeos foram gerados por IA.' },
};
const cards = sites.map((s) => {
  for (const ext of ['mp4', 'jpg']) assert(fs.existsSync(`public/showcase/media/${s.id}.${ext}`), `missing video or picture: ${s.id}.${ext}`);
  // opened inside the ax07.dev frame with the floating menu (src/data/template-demos.ts)
  return { slug: s.id, name: s.name, kind: s.kind, line: s.line, site: s.url ? `/demo/${s.id}` : `/demo/${s.id}?view=work`, video: `/showcase/media/${s.id}.mp4`, poster: `/showcase/media/${s.id}.jpg` };
});
writeCardPage({ file: 'public/showcase/index.html', image: `https://ax07.dev/showcase/media/${sites[0].id}.jpg`, copy, cards });
console.log(sites.length, 'sites on /showcase');
