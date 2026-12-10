// Shared by the website, the agent CRM (/admin) and the client's visit page (/user).
(() => {
  const AGENCY = { name: 'Marea Homes', wa: '353894419127', waText: '+353 89 441 9127', email: '', address: 'Sample office, Tavira', ami: '' };
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const mem = {}; // private windows and blocked storage still work for the visit
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)) ?? mem[k]; } catch { return mem[k]; } };
  const set = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  /* language: English in the markup, Portuguese in data-pt (and data-pt-<attribute>) */
  const asked = new URLSearchParams(location.search).get('lang');
  let lang = ['en', 'pt'].includes(asked) ? asked : get('marea-lang') === 'pt' ? 'pt' : 'en';
  const t = (en, pt) => (lang === 'pt' ? pt : en);
  const pick = (pair) => pair[lang === 'pt' ? 1 : 0];
  function translate(root = document) {
    $$('[data-pt]', root).forEach((el) => { el.dataset.en ??= el.innerHTML; el.innerHTML = lang === 'pt' ? el.dataset.pt : el.dataset.en; });
    for (const a of ['placeholder', 'aria-label', 'alt']) $$(`[data-pt-${a}]`, root).forEach((el) => { el.setAttribute(`data-en-${a}`, el.getAttribute(`data-en-${a}`) ?? el.getAttribute(a) ?? ''); el.setAttribute(a, el.getAttribute(`data-${lang}-${a}`)); });
    document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en';
    $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }
  const listeners = [];
  function setLang(l) { lang = l; set('marea-lang', l); translate(); listeners.forEach((f) => f()); }
  addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b) setLang(b.dataset.lang); });

  const locale = () => t('en-GB', 'pt-PT');
  const money = (n) => new Intl.NumberFormat(locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' }).format(n);
  const num = (n) => new Intl.NumberFormat(locale(), { useGrouping: 'always' }).format(n);
  const iso = (d) => d.toLocaleDateString('en-CA');
  const addDays = (n, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() + n); return iso(d); };
  const day = (s, opts = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(s + 'T12:00').toLocaleDateString(locale(), opts);
  const daysUntil = (s) => Math.round((new Date(s + 'T12:00') - new Date(iso(new Date()) + 'T12:00')) / 864e5);
  const home = (id) => window.LISTINGS.find((h) => h.id === id);
  const TYPES = { villa: ['House', 'Moradia'], apartment: ['Apartment', 'Apartamento'], land: ['Land', 'Terreno'] };
  const facts = (h) => [h.beds && `${h.beds} ${t(h.beds > 1 ? 'beds' : 'bed', h.beds > 1 ? 'quartos' : 'quarto')}`, h.baths && `${h.baths} ${t(h.baths > 1 ? 'baths' : 'bath', 'WC')}`, h.area && `${num(h.area)} m²`, h.plot && `${num(h.plot)} m² ${t('plot', 'terreno')}`].filter(Boolean);
  const photo = (h) => `/engines/estate/media/${h.id}.jpg`;
  const mapQuery = (h) => encodeURIComponent(`${h.place.replace('Ria Formosa, ', '')}, Algarve, Portugal`);
  const wa = (text, phone = AGENCY.wa) => `https://wa.me/${String(phone).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

  /* media: a still picture that becomes a loop when on screen. The loop plays forwards then backwards (made that way in the file). */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  const media = (h, cls = '', alt = '') => `<span class="media ${cls}"><img src="${photo(h, cls.includes('big') ? 0 : 'card')}" alt="${esc(alt || pick(h.title))}" loading="lazy" decoding="async">${h.loop && !calm ? `<video data-src="/engines/estate/media/${h.id}.mp4" muted loop playsinline preload="none" aria-hidden="true"></video>` : ''}</span>`;
  const seen = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => {
    if (!on) return v.pause();
    if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); }
    v.play().catch(() => {});
  }), { rootMargin: '120px', threshold: 0.15 });
  const watch = (root = document) => $$('video[data-src]', root).forEach((v) => seen.observe(v));

  /* visits: a link carries the visits themselves, so it works on the client's phone with no account or server */
  const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
  const STATUS = { proposed: ['Awaiting reply', 'A aguardar resposta'], confirmed: ['Confirmed', 'Confirmada'], change: ['New time asked', 'Pede nova hora'], done: ['Visited', 'Realizada'], cancelled: ['Cancelled', 'Cancelada'] };
  const STAGES = { new: ['New enquiry', 'Novo contacto'], visit: ['Visiting', 'Em visitas'], offer: ['Offer made', 'Proposta feita'], contract: ['Promissory contract', 'CPCV'], sold: ['Deed signed', 'Escritura feita'] };
  const cleanVisit = (v) => (v && typeof v === 'object' && /^\d{4}-\d\d-\d\d$/.test(v.date) && /^\d\d:\d\d$/.test(v.time) && home(v.home) && STATUS[v.status])
    ? { id: String(v.id).slice(0, 40), client: String(v.client || '').slice(0, 40), home: v.home, date: v.date, time: v.time, mins: Math.min(480, Math.max(15, +v.mins || 45)), meet: String(v.meet || '').slice(0, 200), note: String(v.note || '').slice(0, 600), status: v.status } : null;
  const encodeVisits = (client, visits) => b64(JSON.stringify({ c: { id: client.id, name: client.name }, v: visits }));
  function decodeVisits(token) {
    try {
      const d = JSON.parse(unb64(token)), visits = (d.v || []).slice(0, 20).map(cleanVisit).filter(Boolean);
      return visits.length ? { client: { id: String(d.c?.id || '').slice(0, 40), name: String(d.c?.name || '').slice(0, 80) }, visits } : null;
    } catch { return null; }
  }
  const visitLink = (client, visits) => `${location.origin}/engines/estate/user${lang === 'pt' ? '?lang=pt' : ''}#v=${encodeVisits(client, visits)}`;
  const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
  function ics(v) {
    const h = home(v.home), stamp = (d) => d.toISOString().replace(/[-:]|\.\d+/g, ''), start = new Date(`${v.date}T${v.time}`), end = new Date(+start + v.mins * 6e4);
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Marea Homes//Visits//EN', 'BEGIN:VEVENT', `UID:${icsText(v.id)}@mareahomes`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
      `SUMMARY:${icsText(`${t('Home visit', 'Visita')}: ${pick(h.title)}`)}`, `LOCATION:${icsText(v.meet || h.place)}`, `DESCRIPTION:${icsText(`${v.note}\n${AGENCY.name} ${AGENCY.waText}`)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }

  /* the demo CRM: sample people, dates counted from today */
  const KEY = 'marea-crm-1';
  const seed = () => ({
    clients: [
      { id: 'c1', name: 'Sarah Whitfield', phone: '', budget: 650000, stage: 'visit', want: ['3+ beds near Tavira, sea view', '3+ quartos perto de Tavira, vista mar'] },
      { id: 'c2', name: 'Jonas Keller', phone: '', budget: 320000, stage: 'visit', want: ['Apartment with a pool', 'Apartamento com piscina'] },
      { id: 'c3', name: 'Marta Figueiredo', phone: '', budget: 300000, stage: 'new', want: ['Village house to renovate', 'Casa de aldeia para recuperar'] },
      { id: 'c4', name: 'Liam & Aoife Byrne', phone: '', budget: 1400000, stage: 'offer', want: ['Villa with land', 'Moradia com terreno'] },
      { id: 'c5', name: 'Pierre Lambert', phone: '', budget: 500000, stage: 'contract', want: ['Quiet house with orchard', 'Casa sossegada com pomar'] },
    ],
    visits: [
      { id: 'v1', client: 'c1', home: 'ria', date: addDays(1), time: '10:30', mins: 60, meet: 'Cabanas de Tavira, by the riverside car park', note: 'We will walk the plot first, then the house. Wear comfortable shoes.', status: 'proposed' },
      { id: 'v2', client: 'c1', home: 'vista-mar', date: addDays(1), time: '12:00', mins: 45, meet: 'Marea Homes office, Tavira', note: 'Late morning light is best on the terrace.', status: 'confirmed' },
      { id: 'v3', client: 'c2', home: 'comandante', date: addDays(3), time: '15:00', mins: 45, meet: 'Main entrance of the building', note: 'Bring your ID so we can show you the shared pool.', status: 'confirmed' },
      { id: 'v4', client: 'c4', home: 'quinta', date: addDays(-4), time: '11:00', mins: 90, meet: 'At the property gate', note: 'Second visit, with the pool technician.', status: 'done' },
      { id: 'v5', client: 'c5', home: 'murtais', date: addDays(6), time: '09:30', mins: 60, meet: 'Moncarapacho main square', note: 'We will check the well and the irrigation.', status: 'proposed' },
    ],
  });
  const load = () => { const d = get(KEY); if (d?.clients && d?.visits) return d; const s = seed(); set(KEY, s); return s; };
  const save = (d) => set(KEY, d);
  const reset = () => { const s = seed(); save(s); return s; };
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function toast(msg) { let el = $('.toast'); if (!el) { el = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toast' })); el.setAttribute('role', 'status'); } el.textContent = msg; el.classList.add('show'); clearTimeout(el.t); el.t = setTimeout(() => el.classList.remove('show'), 2600); }

  window.LTS = { AGENCY, $, $$, esc, t, pick, translate, setLang, onLang: (f) => listeners.push(f), get lang() { return lang; }, money, num, iso, addDays, day, daysUntil, home, TYPES, STATUS, STAGES, facts, photo, mapQuery, wa, calm, media, watch, encodeVisits, decodeVisits, visitLink, ics, load, save, reset, uid, toast, KEY };
})();
