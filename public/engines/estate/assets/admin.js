// Agent CRM demo: visits, pipeline, clients. Data lives in this browser only; no accounts or server.
(() => {
  const S = window.LTS, L = window.LISTINGS, { $, esc, t, pick, home, media, money } = S;
  let d = S.load();
  const client = (id) => d.clients.find((c) => c.id === id) || { id, name: t('Unknown client', 'Cliente desconhecido'), phone: '', want: ['', ''] };
  const when = (v) => v.date + v.time;
  const upcoming = () => d.visits.filter((v) => v.date >= S.addDays(0) && !['done', 'cancelled'].includes(v.status)).sort((a, b) => when(a).localeCompare(when(b)));
  const rel = (date) => { const n = S.daysUntil(date); return n === 0 ? t('Today', 'Hoje') : n === 1 ? t('Tomorrow', 'Amanhã') : S.day(date, { weekday: 'short', day: 'numeric', month: 'short' }); };
  const status = (s) => `<span class="status s-${s}">${pick(S.STATUS[s])}</span>`;
  // Portuguese mobiles are often saved without the country code
  const phone = (p) => { const n = String(p).replace(/\D/g, '').replace(/^00/, ''); return /^9\d{8}$/.test(n) ? '351' + n : n; };
  const theirVisits = (id) => d.visits.filter((v) => v.client === id).sort((a, b) => when(a).localeCompare(when(b)));
  const linkFor = (id) => S.visitLink(client(id), theirVisits(id));
  const message = (c, v) => t(`Hello ${c.name}, your visit to "${pick(home(v.home).title)}" is on ${S.day(v.date)} at ${v.time}. Everything is on your visit page: ${linkFor(c.id)}`, `Olá ${c.name}, a sua visita a "${pick(home(v.home).title)}" é ${S.day(v.date)} às ${v.time}. Está tudo na sua página de visita: ${linkFor(c.id)}`);
  const send = (v) => `<a class="btn btn--sm btn--land" target="_blank" rel="noopener" href="${esc(S.wa(message(client(v.client), v), phone(client(v.client).phone)))}">${t('Send on WhatsApp', 'Enviar no WhatsApp')}</a>`;
  const actions = (v) => `<div class="actions">${send(v)}<a class="btn btn--sm btn--line" href="${esc(linkFor(v.client))}" target="_blank" rel="noopener">${t('Client page', 'Página do cliente')}</a><button class="btn btn--sm btn--line" data-copy="${esc(v.client)}">${t('Copy link', 'Copiar link')}</button><button class="btn btn--sm btn--line" data-edit="${esc(v.id)}">${t('Edit', 'Editar')}</button>${v.status === 'proposed' || v.status === 'change' ? `<button class="btn btn--sm" data-set="confirmed" data-id="${esc(v.id)}">${t('Mark confirmed', 'Confirmar')}</button>` : ''}${v.status === 'confirmed' ? `<button class="btn btn--sm" data-set="done" data-id="${esc(v.id)}">${t('Mark visited', 'Marcar realizada')}</button>` : ''}</div>`;
  const row = (v) => `<li class="row"><time><b>${v.time}</b><small>${v.mins} min</small></time>${media(home(v.home), 'thumb')}<div><strong>${esc(client(v.client).name)}</strong><span>${esc(pick(home(v.home).title))}</span><small>${esc(v.meet || home(v.home).place)}</small>${status(v.status)}</div>${actions(v)}</li>`;
  const empty = (en, pt) => `<p class="empty">${t(en, pt)} <button class="btn btn--sm" data-new>${t('Book a visit', 'Marcar visita')}</button></p>`;

  const views = {
    today() {
      const up = upcoming(), next = up[0], waiting = up.filter((v) => v.status !== 'confirmed');
      const week = Array.from({ length: 7 }, (_, i) => { const date = S.addDays(i); return { date, n: up.filter((v) => v.date === date).length }; });
      const max = Math.max(1, ...week.map((w) => w.n)), open = d.clients.filter((c) => c.stage !== 'sold');
      return `<div class="bento">
        ${next ? `<section class="hero-visit">${media(home(next.home), 'big')}<div><p class="when">${t('Next visit', 'Próxima visita')} · ${rel(next.date)}</p><p class="clock">${next.time}</p><h2>${esc(client(next.client).name)}</h2><p>${esc(pick(home(next.home).title))}<br>${esc(next.meet || home(next.home).place)}</p>${status(next.status)}${actions(next)}</div></section>` : `<section class="panel-c wide">${empty('No visits coming up.', 'Sem visitas marcadas.')}</section>`}
        <section class="panel-c side-c"><h3>${t('Waiting on an answer', 'A aguardar resposta')} <em>${waiting.length}</em></h3><ul class="mini">${waiting.map((v) => `<li><button data-edit="${esc(v.id)}"><b>${esc(client(v.client).name)}</b><small>${rel(v.date)} ${v.time} · ${esc(home(v.home).place)}</small>${status(v.status)}</button></li>`).join('') || `<li class="empty">${t('All answered.', 'Tudo respondido.')}</li>`}</ul></section>
        <section class="panel-c stat"><h3>${t('Visits, next 7 days', 'Visitas, próximos 7 dias')}</h3><p class="value">${week.reduce((a, w) => a + w.n, 0)}</p><div class="bars">${week.map((w) => `<span style="--h:${w.n / max}"><i></i><b>${w.n}</b><small>${S.day(w.date, { weekday: 'narrow' })}</small></span>`).join('')}</div></section>
        <section class="panel-c stat"><h3>${t('Buyer budgets in play', 'Orçamento dos compradores ativos')}</h3><p class="value">${money(open.reduce((a, c) => a + (+c.budget || 0), 0))}</p><p class="hint">${open.length} ${t('active clients', 'clientes ativos')}</p></section>
        <section class="panel-c stat"><h3>${t('Homes for sale', 'Imóveis à venda')}</h3><p class="value">${L.length}</p><p class="hint">${L.filter((h) => h.loop).length} ${t('with a moving showcase', 'com imagem em movimento')}</p></section>
        <section class="panel-c wide"><h3>${t('Coming up', 'A seguir')}</h3><ul class="rows">${up.slice(1, 5).map(row).join('') || `<li>${empty('Nothing else booked.', 'Mais nada marcado.')}</li>`}</ul></section>
      </div>`;
    },
    visits() {
      const days = {}; upcoming().forEach((v) => (days[v.date] ||= []).push(v));
      const past = d.visits.filter((v) => !upcoming().includes(v)).sort((a, b) => when(b).localeCompare(when(a)));
      return Object.entries(days).map(([date, list]) => `<section class="panel-c"><h3>${rel(date)} · ${S.day(date)}</h3><ul class="rows">${list.map(row).join('')}</ul></section>`).join('') + (Object.keys(days).length ? '' : empty('No visits coming up.', 'Sem visitas marcadas.')) +
        (past.length ? `<section class="panel-c past"><h3>${t('Past and cancelled', 'Passadas e canceladas')}</h3><ul class="rows">${past.map(row).join('')}</ul></section>` : '');
    },
    pipeline() {
      return `<p class="hint">${t('Drag a card, or use its menu.', 'Arraste um cartão ou use o menu.')}</p><div class="kanban">${Object.entries(S.STAGES).map(([k, label]) => { const list = d.clients.filter((c) => c.stage === k); return `<section data-stage="${k}"><h3>${pick(label)} <em>${list.length}</em></h3><p class="total">${money(list.reduce((a, c) => a + (+c.budget || 0), 0))}</p>${list.map((c) => `<article draggable="true" data-client="${esc(c.id)}"><b>${esc(c.name)}</b><small>${esc(pick(c.want))}</small><span>${c.budget ? money(c.budget) : ''}</span><select aria-label="${t('Stage for', 'Fase de')} ${esc(c.name)}" data-move="${esc(c.id)}">${Object.entries(S.STAGES).map(([s, l]) => `<option value="${s}"${s === k ? ' selected' : ''}>${pick(l)}</option>`).join('')}</select></article>`).join('')}</section>`; }).join('')}</div>`;
    },
    clients() {
      return `<ul class="people">${d.clients.map((c) => { const mine = theirVisits(c.id); return `<li><span class="avatar" aria-hidden="true">${esc(c.name.slice(0, 1))}</span><div><strong>${esc(c.name)}</strong><small>${esc(c.phone || t('No number saved', 'Sem número'))} · ${c.budget ? money(c.budget) : t('No budget yet', 'Sem orçamento')}</small><span>${esc(pick(c.want))}</span><small>${mine.length} ${t(mine.length === 1 ? 'visit' : 'visits', mine.length === 1 ? 'visita' : 'visitas')} · ${pick(S.STAGES[c.stage])}</small></div><div class="actions"><button class="btn btn--sm btn--land" data-new data-for="${esc(c.id)}">${t('Book visit', 'Marcar visita')}</button>${mine.length ? `<a class="btn btn--sm btn--line" href="${esc(linkFor(c.id))}" target="_blank" rel="noopener">${t('Client page', 'Página do cliente')}</a><button class="btn btn--sm btn--line" data-copy="${esc(c.id)}">${t('Copy link', 'Copiar link')}</button>` : ''}</div></li>`; }).join('')}</ul>`;
    },
    homes() { return `<div class="shelf">${L.map((h) => `<article>${media(h)}<div><b>${money(h.price)}</b><strong>${esc(pick(h.title))}</strong><small>${esc(h.place)} · Ref. ${esc(h.ref)}</small><div class="actions"><button class="btn btn--sm btn--land" data-new data-home="${h.id}">${t('Book visit', 'Marcar visita')}</button><a class="btn btn--sm btn--line" href="/realestate">${t('View', 'Ver')}</a></div></div></article>`).join('')}</div>`; },
  };
  const TITLES = { today: [['Good to see you', 'Bem-vindo'], ['Your visits and buyers at a glance.', 'As suas visitas e compradores num olhar.']], visits: [['Visits', 'Visitas'], ['Every booking, in order.', 'Todas as marcações, por ordem.']], pipeline: [['Pipeline', 'Negócios'], ['From first message to signed deed.', 'Do primeiro contacto à escritura.']], clients: [['Clients', 'Clientes'], ['Who is looking, and for what.', 'Quem procura, e o quê.']], homes: [['Homes', 'Imóveis'], ['Pick a home and book it in.', 'Escolha um imóvel e marque.']] };
  const current = () => (views[location.hash.slice(1)] ? location.hash.slice(1) : 'today');
  function render() {
    const name = current();
    $('#title').textContent = pick(TITLES[name][0]); $('#sub').textContent = pick(TITLES[name][1]);
    document.querySelectorAll('.side nav a').forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + name));
    $('#view').innerHTML = views[name](); S.watch($('#view'));
  }
  const commit = () => { S.save(d); render(); };

  /* booking dialog */
  const dlg = $('#book');
  function book({ id, forClient, forHome } = {}) {
    const old = d.visits.find((v) => v.id === id);
    const v = old || { client: forClient || '', home: forHome || L[0].id, date: S.addDays(1), time: '11:00', mins: 45, meet: '', note: '', status: 'proposed' };
    $('#book-body').innerHTML = `<form id="bf"><header><h2 id="book-title">${old ? t('Edit visit', 'Editar visita') : t('Book a visit', 'Marcar visita')}</h2><button type="button" class="x" data-close aria-label="${t('Close', 'Fechar')}">✕</button></header>
      <div id="preview"></div>
      <label><span>${t('Home', 'Imóvel')}</span><select name="home">${L.map((h) => `<option value="${h.id}"${h.id === v.home ? ' selected' : ''}>${esc(pick(h.title))} · ${esc(h.place)} · ${money(h.price)}</option>`).join('')}</select></label>
      <label><span>${t('Client', 'Cliente')}</span><select name="client">${d.clients.map((c) => `<option value="${esc(c.id)}"${c.id === v.client ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}<option value=""${v.client ? '' : ' selected'}>${t('+ New client', '+ Novo cliente')}</option></select></label>
      <div class="two" id="fresh"><label><span>${t('Name', 'Nome')}</span><input name="name" maxlength="80"></label><label><span>${t('WhatsApp number', 'Número WhatsApp')}</span><input name="phone" type="tel" maxlength="30" placeholder="+351…"></label></div>
      <div class="three"><label><span>${t('Day', 'Dia')}</span><input name="date" type="date" required value="${v.date}"></label><label><span>${t('Time', 'Hora')}</span><input name="time" type="time" required value="${v.time}"></label><label><span>${t('Minutes', 'Minutos')}</span><input name="mins" type="number" min="15" max="480" step="15" value="${v.mins}"></label></div>
      <label><span>${t('Meeting point', 'Ponto de encontro')}</span><input name="meet" maxlength="200" value="${esc(v.meet)}"></label>
      <label><span>${t('Note the client will read', 'Nota que o cliente vai ler')}</span><textarea name="note" rows="3" maxlength="600">${esc(v.note)}</textarea></label>
      <label><span>${t('Status', 'Estado')}</span><select name="status">${Object.entries(S.STATUS).map(([s, l]) => `<option value="${s}"${s === v.status ? ' selected' : ''}>${pick(l)}</option>`).join('')}</select></label>
      <p class="warn" id="clash" role="alert"></p>
      <button class="btn btn--land">${t('Save and get the link', 'Guardar e obter o link')}</button></form>`;
    const f = $('#bf');
    const sync = () => {
      const h = home(f.elements.home.value); $('#preview').innerHTML = `${media(h, 'big')}<p>${esc(h.place)} · ${S.facts(h).join(' · ')}</p>`; S.watch($('#preview'));
    };
    const fresh = () => { const on = !f.elements.client.value; $('#fresh').hidden = !on; f.elements.name.required = on; };
    f.elements.home.onchange = sync; f.elements.client.onchange = fresh; sync(); fresh();
    f.onsubmit = (e) => {
      e.preventDefault();
      const x = Object.fromEntries(new FormData(f));
      const clash = d.visits.find((o) => o.id !== old?.id && o.date === x.date && x.status !== 'cancelled' && o.status !== 'cancelled' && overlap(o, x));
      if (clash && f.dataset.clash !== clash.id + x.time) { f.dataset.clash = clash.id + x.time; $('#clash').textContent = t(`You already have ${client(clash.client).name} at ${clash.time}. Save again to keep both.`, `Já tem ${client(clash.client).name} às ${clash.time}. Guarde novamente para manter as duas.`); return; }
      let cid = x.client;
      if (!cid) { cid = S.uid('c'); d.clients.push({ id: cid, name: x.name.trim(), phone: x.phone.trim(), budget: home(x.home).price, stage: 'visit', want: home(x.home).title }); }
      const saved = { id: old?.id || S.uid('v'), client: cid, home: x.home, date: x.date, time: x.time, mins: +x.mins || 45, meet: x.meet.trim(), note: x.note.trim(), status: x.status };
      if (old) Object.assign(old, saved); else d.visits.push(saved);
      const c = client(cid); if (c.stage === 'new') c.stage = 'visit';
      commit(); shared(saved);
    };
    if (!dlg.open) dlg.showModal();
  }
  const mins = (v) => +v.time.slice(0, 2) * 60 + +v.time.slice(3);
  const overlap = (a, b) => mins(a) < mins(b) + (+b.mins || 45) && mins(b) < mins(a) + (+a.mins || 45);
  function shared(v) {
    const c = client(v.client);
    $('#book-body').innerHTML = `<div class="shared"><header><h2 id="book-title">${t('Saved', 'Guardado')}</h2><button type="button" class="x" data-close aria-label="${t('Close', 'Fechar')}">✕</button></header>${media(home(v.home), 'big')}<p><b>${esc(c.name)}</b>, ${S.day(v.date)} ${t('at', 'às')} ${v.time}</p><p>${t('Send them their visit page. It opens on any phone, with no password.', 'Envie-lhe a página da visita. Abre em qualquer telemóvel, sem palavra-passe.')}</p>${actions(v)}<p class="hint">${t('Demo: the client’s replies reach you on WhatsApp. They update this screen only when both pages are open in the same browser; the live product syncs them.', 'Demonstração: as respostas do cliente chegam por WhatsApp. Só atualizam este ecrã no mesmo navegador; o produto final sincroniza-as.')}</p></div>`;
    S.watch($('#book-body'));
  }

  addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'new' || 'new' in b.dataset) book({ forClient: b.dataset.for, forHome: b.dataset.home });
    else if ('close' in b.dataset) dlg.close();
    else if (b.dataset.edit) book({ id: b.dataset.edit });
    else if (b.dataset.set) { d.visits.find((v) => v.id === b.dataset.id).status = b.dataset.set; commit(); if (dlg.open) dlg.close(); }
    else if (b.dataset.copy) { const url = linkFor(b.dataset.copy); try { await navigator.clipboard.writeText(url); S.toast(t('Link copied', 'Link copiado')); } catch { prompt(t('Copy this link', 'Copie este link'), url); } }
    else if (b.id === 'reset' && confirm(t('Replace everything with the sample data?', 'Substituir tudo pelos dados de exemplo?'))) { d = S.reset(); render(); }
  });
  const move = (id, stage) => { const c = d.clients.find((x) => x.id === id); if (c && S.STAGES[stage]) { c.stage = stage; commit(); } };
  addEventListener('change', (e) => { if (e.target.dataset.move) move(e.target.dataset.move, e.target.value); });
  const view = $('#view');
  view.addEventListener('dragstart', (e) => { const a = e.target.closest?.('[data-client]'); if (a) { e.dataTransfer.setData('text/plain', a.dataset.client); a.classList.add('drag'); } });
  view.addEventListener('dragend', (e) => e.target.classList?.remove('drag'));
  view.addEventListener('dragover', (e) => { const s = e.target.closest('[data-stage]'); view.querySelectorAll('.over').forEach((x) => x !== s && x.classList.remove('over')); if (s) { e.preventDefault(); s.classList.add('over'); } });
  view.addEventListener('drop', (e) => { const s = e.target.closest('[data-stage]'); if (s) { e.preventDefault(); move(e.dataTransfer.getData('text/plain'), s.dataset.stage); } });
  addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
  addEventListener('storage', (e) => { if (e.key === S.KEY) { d = S.load(); render(); } });
  S.translate(); render(); S.onLang(() => { render(); if (dlg.open) dlg.close(); });
})();
