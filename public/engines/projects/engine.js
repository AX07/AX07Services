// Projects engine: the CRM (staff) and the client dashboard for any job done in stages
// (architect, construction, renovation, jeweller, ...). One config per template, see configs/.
// PREVIEW LEVEL: data lives in this browser (localStorage), like clients/coheresencia. Not secure: the real
// version needs a server, staff sign-in and token checks (reuse portal/lib: store.js, token rules).

const $ = (s, r = document) => r.querySelector(s);
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}
const money = (n) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
const day = (iso) => new Date(iso).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' });
const ago = (n) => new Date(Date.now() - n * 864e5).toISOString();
const newToken = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); // 256 bits
const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- store ---------- */
const key = (c) => 'ax07.projects2.' + c.id;
const SOURCES = ['Website form', 'WhatsApp', 'Referral', 'Google'];
const contactFor = (name, i) => ({ phone: `+353 87 000 ${String(1040 + i * 137).slice(-4)}`, email: `${first(name).toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}@example.com`, source: SOURCES[i % SOURCES.length] });
function seed(c) {
  return { projects: c.sample.map((p, i) => ({
    ...contactFor(p.client, i),
    id: 'p' + i, token: `demo-${c.id}-${i}`, revoked: false, notes: '', value: 0, decisions: [], files: [], pay: [], msgs: [], log: [],
    ...structuredClone(p),
    updates: (p.updates || []).map((u) => ({ at: ago(u.ago), text: u.text, photos: u.photos || 0 })),
    msgs: (p.msgs || []).map((m) => ({ at: ago(m.ago), from: m.from, text: m.text, read: m.from !== 'client' })),
    decisions: (p.decisions || []).map((d) => ({ id: uid(), status: 'open', ...d })),
    files: (p.files || []).map((f) => ({ id: uid(), ...f })),
    pay: (p.pay || []).map((x) => ({ id: uid(), ...x })),
    log: [{ at: ago(p.created || 10), who: 'system', text: 'Project created' }],
  })) };
}
function load(c) { try { const d = JSON.parse(localStorage.getItem(key(c))); if (d) return d; } catch {} const d = seed(c); localStorage.setItem(key(c), JSON.stringify(d)); return d; }
const save = (c, d) => localStorage.setItem(key(c), JSON.stringify(d));
const logIt = (p, who, text) => p.log.unshift({ at: new Date().toISOString(), who, text });

function theme(c) {
  const t = c.theme, r = document.documentElement.style;
  for (const [k, v] of Object.entries({ bg: t.bg, ink: t.ink, card: t.card, acc: t.accent, 'acc-ink': t.accentInk, font: t.font, display: t.display || t.font, line: t.line || 'rgba(128,128,128,.25)' })) r.setProperty('--' + k, v);
  document.title = c.brand;
}
const first = (n) => String(n || '').split(' ')[0];

/* ============================================================ CLIENT DASHBOARD ============================================================ */
export function dash(c, root) {
  theme(c);
  const W = c.words, token = location.hash.slice(1);
  const d = load(c), p = d.projects.find((x) => x.token === token);
  const toast = (t) => { const e = h('div', { class: 'toast' }, t); document.body.append(e); setTimeout(() => e.remove(), 2400); };
  if (!p || p.revoked) { root.append(h('main', { class: 'wrap' }, h('h1', {}, 'This link is not valid.'), h('p', { class: 'mute' }, `Please contact ${c.brand}.`))); return; }
  const mutate = (fn, who = p.client) => { const dd = load(c), pp = dd.projects.find((x) => x.id === p.id); fn(pp); save(c, dd); render(pp); };
  const live = c.stages.slice(c.liveFrom), li = Math.max(0, p.stage - c.liveFrom);

  function render(p) {
    root.replaceChildren();
    const st = c.stages[p.stage];
    const open = p.decisions.filter((x) => x.status === 'open'), review = p.files.filter((f) => f.status === 'review'), due = p.pay.filter((x) => x.status === 'due');
    const waiting = open.length + review.length;
    const card = (title, ...kids) => h('section', { class: 'card' }, h('h2', {}, title), ...kids);
    const owed = due.reduce((a, x) => a + x.amt, 0);
    root.append(h('main', { class: 'page' },
        h('header', { class: 'banner', style: c.banner ? `background-image:url('${c.banner}')` : null },
          h('b', { class: 'brand' }, c.brand), h('a', { class: 'pill', href: c.contact || '#' }, 'Contact us'),
          h('h1', {}, 'Hello ', h('em', {}, first(p.client)), '.'), h('p', {}, p.title)),
        h('div', { class: 'glance' }, [[W.stage, `${li + 1} of ${live.length}`], ['Waiting for you', waiting || 'Nothing'], ['To pay', owed ? money(owed) : 'Nothing']].map(([l, v]) => h('div', {}, h('small', {}, l), h('b', {}, v)))),
        h('section', { class: 'hero' },
          h('small', {}, `${W.stage} ${li + 1} of ${live.length}`), h('b', {}, st.n), h('p', {}, st.next || ''),
          waiting ? h('p', { class: 'wait' }, `${waiting} thing${waiting > 1 ? 's' : ''} waiting for you`) : h('p', { class: 'wait ok' }, 'Nothing waiting for you'),
          h('ol', { class: 'track' }, live.map((s, i) => h('li', { class: i < li ? 'done' : i === li ? 'now' : '' }, h('i', {}), h('span', {}, s.n))))),
        h('div', { class: 'cards' },
        c.cards.includes('decide') && open.length ? card(W.decisions, open.map((x) => h('div', { class: 'item' }, h('div', {}, h('b', {}, x.t), x.note && h('small', {}, x.note)),
          h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => mutate((pp) => { const z = pp.decisions.find((y) => y.id === x.id); z.status = 'done'; z.at = new Date().toISOString(); logIt(pp, p.client, `Decided: ${x.t}`); toast('Thank you, we have it.'); }) }, W.approve),
            h('button', { class: 'btn ghost', onclick: () => ask(`About "${x.t}": `) }, 'Ask a question'))))) : null,
        c.cards.includes('files') && p.files.length ? card(W.files, p.files.map((f) => h('div', { class: 'item' }, h('div', {}, h('b', {}, f.name), h('small', {}, `Version ${f.ver}`)),
          f.status === 'review' ? h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => mutate((pp) => { pp.files.find((y) => y.id === f.id).status = 'approved'; logIt(pp, p.client, `Approved ${f.name} v${f.ver}`); toast('Approved and recorded.'); }) }, W.approve), h('button', { class: 'btn ghost', onclick: () => ask(`About ${f.name} v${f.ver}: `) }, 'Comment'))
            : h('span', { class: 'tag ok' }, f.status === 'approved' ? 'Approved' : 'Issued')))) : null,
        c.cards.includes('updates') && p.updates.length ? card(W.updates, [...p.updates].sort((a, b) => b.at.localeCompare(a.at)).map((u) => h('div', { class: 'upd' }, h('small', {}, day(u.at)), h('p', {}, u.text), u.photos ? h('div', { class: 'ph' }, Array.from({ length: u.photos }, (_, i) => h('i', { style: `--n:${i}` }, 'photo'))) : null))) : null,
        c.cards.includes('pay') && p.pay.length ? card(W.payments, p.pay.map((x) => h('div', { class: 'item' }, h('div', {}, h('b', {}, x.label), h('small', {}, money(x.amt))),
          x.status === 'due' ? h('button', { class: 'btn', onclick: () => mutate((pp) => { pp.pay.find((y) => y.id === x.id).status = 'paid'; logIt(pp, p.client, `Paid ${x.label} (demo)`); toast('Demo only: no money moved.'); }) }, 'Pay ' + money(x.amt)) : h('span', { class: 'tag ok' }, 'Paid')))) : null,
        card('Messages', h('div', { class: 'thread' }, p.msgs.length ? p.msgs.map((m) => h('div', { class: 'msg ' + (m.from === 'client' ? 'me' : '') }, h('small', {}, `${m.from === 'client' ? 'You' : c.brand} · ${day(m.at)}`), h('p', {}, m.text))) : h('p', { class: 'mute' }, 'No messages yet.')),
          h('form', { class: 'send', onsubmit: (e) => { e.preventDefault(); const v = $('input', e.target).value.trim(); if (v) mutate((pp) => { pp.msgs.push({ at: new Date().toISOString(), from: 'client', text: v, read: false }); logIt(pp, p.client, 'Sent a message'); }); } },
            h('input', { id: 'msgbox', placeholder: 'Write to us', 'aria-label': 'Message' }), h('button', { class: 'btn' }, 'Send'))),
        ),
        h('p', { class: 'mute foot' }, 'Private link: only you and ' + c.brand + ' can see this page. Demo data.')));
    function ask(prefix) { const i = $('#msgbox'); i.value = prefix; i.focus(); i.scrollIntoView({ block: 'center' }); }
  }
  render(p);
}

/* ============================================================ CRM (STAFF) ============================================================ */
export function crm(c, root) {
  theme(c);
  const W = c.words;
  let d = load(c), sel = null, flash = '', view = 'overview', q = '';
  const P = (id) => d.projects.find((x) => x.id === id);
  const commit = () => { save(c, d); render(); };
  const show = (v) => { view = v; render(); scrollTo(0, 0); };
  const openJob = (id, v = view === 'pipeline' ? 'pipeline' : 'clients') => { sel = id; P(id).msgs.forEach((m) => (m.read = true)); save(c, d); view = v; render(); };
  const owedBy = (p) => p.pay.filter((x) => x.status === 'due').reduce((a, x) => a + x.amt, 0);
  const wa = (p) => 'https://wa.me/' + String(p.phone || '').replace(/\D/g, '');
  const linkOf = (p) => `${new URL('p.html', location.href).href}?t=${c.id}#${p.token}`;

  function today() {
    const out = [];
    for (const p of d.projects) {
      const nm = p.msgs.filter((m) => m.from === 'client' && !m.read).length;
      if (nm) out.push([p.id, `Reply to ${first(p.client)}`, `${nm} new message${nm > 1 ? 's' : ''}`]);
      const open = p.decisions.filter((x) => x.status === 'open').length + p.files.filter((f) => f.status === 'review').length;
      if (open) out.push([p.id, `${first(p.client)} has to decide`, `${open} waiting, chase if over a week`]);
      for (const x of p.pay.filter((z) => z.status === 'due')) out.push([p.id, `${first(p.client)}: ${x.label}`, `${money(x.amt)} unpaid`]);
      if (p.stage === 0) out.push([p.id, `New enquiry: ${p.client}`, 'Call back today']);
    }
    return out;
  }

  function board() {
    return h('div', { class: 'board' }, c.stages.map((s, i) => h('div', { class: 'col', ondragover: (e) => e.preventDefault(), ondrop: (e) => { const p = P(e.dataTransfer.getData('text')); if (p && p.stage !== i) { p.stage = i; logIt(p, 'staff', `Moved to ${s.n}`); commit(); } } },
      h('b', {}, s.n, h('span', {}, d.projects.filter((p) => p.stage === i).length || '')),
      d.projects.filter((p) => p.stage === i).map((p) => h('button', { class: 'cd' + (sel === p.id ? ' on' : ''), draggable: 'true', ondragstart: (e) => e.dataTransfer.setData('text', p.id), onclick: () => openJob(p.id) },
        h('b', {}, p.title), h('small', {}, p.client + (p.value ? ' · ' + money(p.value) : '')), p.msgs.some((m) => m.from === 'client' && !m.read) && h('i', { class: 'dot' }))))));
  }

  function drawer(p) {
    const field = (label, ...kids) => h('label', { class: 'f' }, h('span', {}, label), ...kids);
    const add = (title, fields, fn) => h('details', { class: 'add' }, h('summary', {}, title), h('form', { onsubmit: (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); fn(v); commit(); } }, ...fields, h('button', { class: 'btn' }, 'Add')));
    const inp = (name, ph, type = 'text') => h('input', { name, placeholder: ph, type, required: type === 'number' || name === 't' || name === 'name' || name === 'label' || name === 'text', 'aria-label': ph });
    return h('aside', { class: 'drawer' },
      h('div', { class: 'row' }, h('h2', {}, p.title), h('button', { class: 'x', 'aria-label': 'Close', onclick: () => { sel = null; render(); } }, '×')),
      h('p', { class: 'mute' }, `${p.client}${p.value ? ' · ' + money(p.value) : ''}`),
      h('div', { class: 'contact' },
        h('div', { class: 'acts' }, p.phone ? h('a', { class: 'btn', href: 'tel:' + p.phone.replace(/\s/g, '') }, 'Call') : null, p.phone ? h('a', { class: 'btn ghost', href: wa(p), target: '_blank', rel: 'noopener' }, 'WhatsApp') : null, p.email ? h('a', { class: 'btn ghost', href: 'mailto:' + p.email }, 'Email') : null),
        [['phone', 'Phone', 'tel'], ['email', 'Email', 'email'], ['source', 'Found you by', 'text']].map(([k, l, type]) => field(l, h('input', { type, value: p[k] || '', onchange: (e) => { p[k] = e.target.value.trim(); logIt(p, 'staff', `Changed ${l.toLowerCase()}`); commit(); } })))),
      field('Stage', h('select', { onchange: (e) => { p.stage = +e.target.value; logIt(p, 'staff', `Moved to ${c.stages[p.stage].n}`); commit(); } }, c.stages.map((s, i) => h('option', { value: i, selected: i === p.stage }, s.n)))),
      h('div', { class: 'linkbox' }, h('b', {}, `${W.user}'s link`), h('code', {}, p.revoked ? 'switched off' : linkOf(p).replace(/#(.{10}).*/, '#$1…')),
        h('div', { class: 'acts' },
          h('button', { class: 'btn', onclick: async () => { await navigator.clipboard?.writeText(linkOf(p)); flash = 'Link copied'; render(); } }, 'Copy'),
          h('a', { class: 'btn ghost', href: linkOf(p), target: '_blank' }, 'Open'),
          h('button', { class: 'btn ghost', onclick: () => { p.token = newToken(); p.revoked = false; logIt(p, 'staff', 'New link made, old one dead'); commit(); } }, 'New link'),
          h('button', { class: 'btn ghost', onclick: () => { p.revoked = !p.revoked; logIt(p, 'staff', p.revoked ? 'Link switched off' : 'Link switched on'); commit(); } }, p.revoked ? 'Switch on' : 'Switch off'))),
      h('h3', {}, 'Send to the client'),
      add(`+ ${W.updateOne}`, [inp('text', 'What happened'), h('select', { name: 'photos' }, [0, 1, 2, 3].map((n) => h('option', { value: n }, n + ' photos')))], (v) => { p.updates.push({ at: new Date().toISOString(), text: v.text, photos: +v.photos }); logIt(p, 'staff', 'Posted ' + W.updateOne); }),
      add('+ Decision for them', [inp('t', 'Decision needed'), inp('note', 'Detail (optional)')], (v) => { p.decisions.push({ id: uid(), t: v.t, note: v.note, status: 'open' }); logIt(p, 'staff', `Asked: ${v.t}`); }),
      add(`+ ${W.fileOne}`, [inp('name', 'Name'), inp('ver', 'Version', 'number')], (v) => { p.files.push({ id: uid(), name: v.name, ver: +v.ver, status: 'review' }); logIt(p, 'staff', `Sent ${v.name} v${v.ver} for review`); }),
      add('+ Invoice', [inp('label', 'What for'), inp('amt', 'Amount', 'number')], (v) => { p.pay.push({ id: uid(), label: v.label, amt: +v.amt, status: 'due' }); logIt(p, 'staff', `Invoice ${v.label}`); }),
      p.pay.length ? h('div', { class: 'mini' }, p.pay.map((x) => h('div', {}, `${x.label} ${money(x.amt)} `, x.status === 'due' ? h('button', { class: 'lnk', onclick: () => { x.status = 'paid'; logIt(p, 'staff', `Marked paid: ${x.label}`); commit(); } }, 'mark paid') : h('span', { class: 'tag ok' }, 'paid')))) : null,
      h('h3', {}, 'Messages'),
      h('div', { class: 'thread' }, p.msgs.map((m) => h('div', { class: 'msg ' + (m.from === 'client' ? '' : 'me') }, h('small', {}, `${m.from === 'client' ? first(p.client) : 'You'} · ${day(m.at)}`), h('p', {}, m.text)))),
      h('form', { class: 'send', onsubmit: (e) => { e.preventDefault(); const v = $('input', e.target).value.trim(); if (v) { p.msgs.push({ at: new Date().toISOString(), from: 'staff', text: v, read: true }); logIt(p, 'staff', 'Replied'); commit(); } } }, h('input', { placeholder: 'Reply', 'aria-label': 'Reply' }), h('button', { class: 'btn' }, 'Send')),
      field('Private notes (never shown to the client)', h('textarea', { rows: 3, onchange: (e) => { p.notes = e.target.value; logIt(p, 'staff', 'Edited notes'); save(c, d); } }, p.notes)),
      h('h3', {}, 'Activity'), h('ul', { class: 'log' }, p.log.slice(0, 12).map((l) => h('li', {}, h('small', {}, day(l.at) + ' · ' + l.who), ' ' + l.text))));
  }

  function overview() {
    const won = d.projects.filter((p) => p.stage >= c.wonFrom), pipe = d.projects.filter((p) => p.stage < c.wonFrom);
    const sum = (list, f) => list.reduce((a, p) => a + (+f(p) || 0), 0);
    const paid = sum(d.projects, (p) => p.pay.filter((x) => x.status === 'paid').reduce((a, x) => a + x.amt, 0));
    const T = today(), max = Math.max(1, ...c.stages.map((_, i) => d.projects.filter((p) => p.stage === i).length));
    const acts = d.projects.flatMap((p) => p.msgs.map((m) => ({ p, ...m }))).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
    return h('div', {},
      h('div', { class: 'stats' }, [[money(sum(won, (p) => p.value)), 'work won or running'], [money(sum(pipe, (p) => p.value)), `in the pipeline · ${pipe.length}`], [money(sum(d.projects, owedBy)), 'to collect'], [money(paid), 'paid so far']].map(([n, l]) => h('div', { class: 'stat' }, h('b', {}, n), h('small', {}, l)))),
      h('div', { class: 'two' },
        h('section', { class: 'panel' }, h('h2', {}, 'Where every job is'), h('ul', { class: 'bars' }, c.stages.map((st, i) => { const here = d.projects.filter((p) => p.stage === i); return h('li', {}, h('span', {}, st.n), h('i', { style: `--w:${(here.length / max) * 100}%` }), h('b', {}, here.length)); }))),
        h('section', { class: 'panel' }, h('h2', {}, 'Needs you today'), T.length ? h('ul', { class: 'today' }, T.map(([id, a, b]) => h('li', {}, h('button', { class: 'lnk', onclick: () => openJob(id, 'clients') }, a), h('small', {}, ' ' + b)))) : h('p', { class: 'mute' }, 'Nothing to do. Good.'))),
      h('section', { class: 'panel' }, h('h2', {}, 'Latest messages'), h('ul', { class: 'today' }, acts.map((m) => h('li', {}, h('button', { class: 'lnk', onclick: () => openJob(m.p.id, 'clients') }, m.from === 'client' ? m.p.client : `You to ${first(m.p.client)}`), h('small', {}, ` ${day(m.at)} · ${m.text}`))))));
  }

  function clients() {
    const rows = d.projects.map((p) => h('button', { class: 'person' + (sel === p.id ? ' on' : ''), 'data-q': `${p.client} ${p.title} ${p.phone} ${p.email}`.toLowerCase(), onclick: () => openJob(p.id, 'clients') },
      h('span', { class: 'av' }, p.client.split(' ').map((w) => w[0]).slice(0, 2).join('')),
      h('span', {}, h('b', {}, p.client), h('small', {}, p.title)),
      h('span', {}, h('b', {}, p.phone || 'No phone'), h('small', {}, p.email || 'No email')),
      h('span', {}, h('b', {}, c.stages[p.stage].n), h('small', {}, owedBy(p) ? money(owedBy(p)) + ' due' : p.value ? money(p.value) : ''))));
    const filter = () => rows.forEach((r) => (r.hidden = !r.dataset.q.includes(q.toLowerCase())));
    filter();
    return h('section', { class: 'panel' }, h('h2', {}, `${W.user}s`), h('input', { class: 'find', type: 'search', value: q, placeholder: 'Find by name, job, phone or email', 'aria-label': 'Find', oninput: (e) => { q = e.target.value; filter(); } }), h('div', { class: 'people' }, rows));
  }

  function enquiry() {
    const t = prompt(`${W.project} name`); if (!t) return;
    const cl = prompt(`${W.user}'s name`) || 'Unknown';
    const p = { id: 'p' + uid(), token: newToken(), revoked: false, title: t, client: cl, phone: '', email: '', source: '', value: 0, stage: 0, notes: '', decisions: [], files: [], updates: [], pay: [], msgs: [], log: [{ at: new Date().toISOString(), who: 'staff', text: 'Project created' }] };
    d.projects.push(p); sel = p.id; save(c, d); show('clients');
  }

  function render() {
    root.replaceChildren();
    const side = view !== 'overview';
    root.append(h('header', { class: 'bar' }, h('div', { class: 'wrap row' }, h('b', { class: 'brand' }, c.brand),
      h('nav', {}, [['overview', 'Overview'], ['pipeline', 'Pipeline'], ['clients', `${W.user}s`]].map(([v, l]) => h('button', { class: view === v ? 'on' : '', 'aria-current': view === v ? 'page' : null, onclick: () => show(v) }, l))),
      h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: enquiry }, '+ New enquiry'), h('button', { class: 'btn ghost', onclick: () => { localStorage.removeItem(key(c)); d = load(c); sel = null; show('overview'); } }, 'Reset demo')))),
      h('main', { class: 'wrap' + (side ? ' crmgrid' : '') },
        view === 'overview' ? overview() : view === 'clients' ? clients() : h('div', {}, h('h2', {}, 'Pipeline'), h('p', { class: 'mute' }, 'Drag a card to move it on.'), board()),
        !side ? null : sel && P(sel) ? drawer(P(sel)) : h('aside', { class: 'drawer empty' }, h('p', { class: 'mute' }, `Pick a ${W.user.toLowerCase()} to see contacts, messages, what you have sent, notes and activity.`))),
      flash && h('div', { class: 'toast' }, flash));
    if (flash) { flash = ''; setTimeout(() => $('.toast')?.remove(), 1800); }
  }
  render();
}
