// The client's visit page. A shared link carries the visits in its #v= part; without one it shows the sample client.
(() => {
  const S = window.LTS, { $, esc, t, pick, home, media } = S;
  const REPLIES = 'marea-replies';
  const replies = () => { try { return JSON.parse(localStorage.getItem(REPLIES)) || {}; } catch { return {}; } };
  const key = (v) => `${v.id}|${v.date}|${v.time}`;
  let chosen = '';

  function data() {
    const token = location.hash.match(/^#v=([\w-]+)$/)?.[1];
    if (location.hash.startsWith('#v=') && !(token && S.decodeVisits(token))) return { broken: true };
    const link = token && S.decodeVisits(token), local = S.load(), said = replies();
    if (!link) return { sample: true, client: local.clients.find((c) => c.id === 'c1') || local.clients[0], visits: local.visits.filter((v) => v.client === (local.clients.find((c) => c.id === 'c1') || local.clients[0]).id) };
    // same browser as the CRM: its newer copy wins. Otherwise the client's own reply is remembered here.
    return { client: link.client, visits: link.visits.map((v) => local.visits.find((o) => o.id === v.id && o.client === link.client.id) || { ...v, status: said[key(v)] || v.status }) };
  }
  function answer(v, status) {
    const d = S.load(), own = d.visits.find((o) => o.id === v.id);
    if (own) { own.status = status; S.save(d); }
    try { localStorage.setItem(REPLIES, JSON.stringify({ ...replies(), [key(v)]: status })); } catch {}
    v.status = status;
  }
  const countdown = (date) => { const n = S.daysUntil(date); return n === 0 ? t('Today', 'Hoje') : n === 1 ? t('Tomorrow', 'Amanhã') : n > 1 ? t(`In ${n} days`, `Daqui a ${n} dias`) : t('Past visit', 'Visita passada'); };
  const when = (v) => v.date + v.time;

  function render() {
    const d = data(), page = $('#page');
    $('#sample').hidden = !d.sample;
    const hello = S.wa(t('Hello Marea Homes', 'Olá Marea Homes'));
    if (d.broken || !d.visits?.length) { page.innerHTML = `<section class="u-empty"><h1>${d.broken ? t('This link is incomplete.', 'Este link está incompleto.') : t('No visits yet.', 'Ainda sem visitas.')}</h1><p>${t('Ask your agent to send it again.', 'Peça ao seu consultor para o enviar novamente.')}</p><a class="btn btn--land" href="${hello}" target="_blank" rel="noopener">WhatsApp</a></section>`; return; }
    const all = [...d.visits].sort((a, b) => when(a).localeCompare(when(b)));
    const live = all.filter((v) => v.date >= S.addDays(0) && !['done', 'cancelled'].includes(v.status));
    const v = all.find((x) => x.id === chosen) || live[0] || all.at(-1), h = home(v.home);
    const open = live.includes(v), first = String(d.client.name).split(' ')[0];
    const say = (en, pt) => S.wa(`${t(en, pt)} "${pick(h.title)}", ${S.day(v.date)} ${v.time}. ${d.client.name}`);
    const where = v.meet ? `${v.meet}, ${h.place}, Portugal` : `${h.place}, Algarve, Portugal`;
    const checks = [['Photo ID', 'Documento de identificação'], ['Comfortable shoes for the garden and stairs', 'Calçado confortável para o jardim e as escadas'], ['Your questions about costs, licences and timing', 'As suas dúvidas sobre custos, licenças e prazos'], ['A rough idea of how you would pay', 'Uma ideia de como pensa pagar']];
    const ticked = (() => { try { return JSON.parse(localStorage.getItem('marea-checks-' + v.id)) || []; } catch { return []; } })();
    page.innerHTML = `
    <p class="hello">${t(`Hello ${esc(first)}`, `Olá ${esc(first)}`)}</p>
    <h1>${v.status === 'cancelled' ? t('This visit was cancelled.', 'Esta visita foi cancelada.') : open ? t('Your next visit', 'A sua próxima visita') : t('Your visit', 'A sua visita')}</h1>
    <section class="u-hero">${media(h, 'big')}<span class="count">${v.status === 'cancelled' ? pick(S.STATUS.cancelled) : countdown(v.date)}</span></section>
    <section class="u-ticket">
      <div class="u-when"><p class="clock">${v.time}</p><p>${S.day(v.date)}<small>${v.mins} min</small></p><span class="status s-${v.status}">${pick(S.STATUS[v.status])}</span></div>
      <h2>${esc(pick(h.title))}</h2><p class="u-price">${S.money(h.price)} · ${esc(h.place)}</p>
      ${open ? `<div class="actions">${v.status !== 'confirmed' ? `<a class="btn btn--land" data-answer="confirmed" href="${esc(say('I confirm my visit:', 'Confirmo a minha visita:'))}" target="_blank" rel="noopener">${t('Confirm I am coming', 'Confirmar presença')}</a>` : `<p class="yes">${t('You are confirmed. See you there.', 'Presença confirmada. Até lá.')}</p>`}<a class="btn btn--line" data-answer="change" href="${esc(say('Could we change the time of my visit?', 'Podemos mudar a hora da minha visita?'))}" target="_blank" rel="noopener">${t('Ask for another time', 'Pedir outra hora')}</a><button class="btn btn--line" id="cal">${t('Add to calendar', 'Adicionar ao calendário')}</button></div>`
        : `<div class="actions"><a class="btn btn--land" href="${esc(say('Here is what I thought after seeing', 'A minha opinião depois de ver'))}" target="_blank" rel="noopener">${t('Tell us what you thought', 'Dê-nos a sua opinião')}</a></div>`}
    </section>
    ${v.note ? `<section class="u-note"><h3>${t('From your agent', 'Do seu consultor')}</h3><blockquote>${esc(v.note)}</blockquote></section>` : ''}
    <section class="u-where"><h3>${t('Where to meet', 'Ponto de encontro')}</h3><p>${esc(v.meet || t(`${h.place}. Your agent will send the exact address.`, `${h.place}. O seu consultor envia a morada exata.`))}</p><iframe title="${t('Map', 'Mapa')}" loading="lazy" referrerpolicy="no-referrer" src="https://maps.google.com/maps?q=${S.mapQuery(h)}&z=12&hl=${S.lang}&output=embed"></iframe><a class="btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where)}" target="_blank" rel="noopener">${t('Directions', 'Obter direções')}</a></section>
    <section class="u-home"><h3>${t('About the home', 'Sobre o imóvel')}</h3><ul class="chips">${[...S.facts(h), ...h.tags.map(pick)].map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p>${esc(pick(h.text))}</p><div class="strip">${Array.from({ length: h.n }, (_, i) => `<a href="${S.photo(h, i)}" target="_blank" rel="noopener"><img src="${S.photo(h, i)}" alt="${esc(pick(h.title))} ${i + 1}" loading="lazy"></a>`).join('')}</div><a class="source" href="/realestate">${t('Open the full page', 'Abrir a página completa')}</a></section>
    ${open ? `<section class="u-check"><h3>${t('Before you go', 'Antes de ir')}</h3>${checks.map((c, i) => `<label><input type="checkbox" data-check="${i}"${ticked.includes(i) ? ' checked' : ''}><i></i>${pick(c)}</label>`).join('')}</section>` : ''}
    ${all.length > 1 ? `<section class="u-list"><h3>${t('All your visits', 'Todas as suas visitas')}</h3>${all.map((x) => `<button data-visit="${esc(x.id)}" aria-pressed="${x.id === v.id}"><img src="${S.photo(home(x.home))}" alt=""><span><b>${S.day(x.date, { weekday: 'short', day: 'numeric', month: 'short' })} · ${x.time}</b><small>${esc(pick(home(x.home).title))}</small></span><span class="status s-${x.status}">${pick(S.STATUS[x.status])}</span></button>`).join('')}</section>` : ''}
    <a class="u-agent" href="${esc(say('Hello, a question about', 'Olá, uma pergunta sobre'))}" target="_blank" rel="noopener">${t('Message your agent', 'Falar com o consultor')} · ${S.AGENCY.waText}</a>`;
    S.watch(page);
    page.onclick = (e) => {
      const a = e.target.closest('[data-answer]'), b = e.target.closest('[data-visit]');
      // let the WhatsApp link open first, then redraw
      if (a) setTimeout(() => { answer(v, a.dataset.answer); render(); S.toast(t('Send the message in WhatsApp to let us know.', 'Envie a mensagem no WhatsApp para nos avisar.')); }, 50);
      if (b) { chosen = b.dataset.visit; render(); scrollTo({ top: 0 }); }
      if (e.target.closest('#cal')) { const url = URL.createObjectURL(new Blob([S.ics(v)], { type: 'text/calendar' })); Object.assign(document.createElement('a'), { href: url, download: 'marea-homes-visit.ics' }).click(); setTimeout(() => URL.revokeObjectURL(url), 2000); }
    };
    page.onchange = () => { try { localStorage.setItem('marea-checks-' + v.id, JSON.stringify([...page.querySelectorAll('[data-check]:checked')].map((x) => +x.dataset.check))); } catch {} };
  }
  addEventListener('hashchange', () => { chosen = ''; render(); });
  addEventListener('storage', render);
  S.translate(); render(); S.onLang(render);
})();
