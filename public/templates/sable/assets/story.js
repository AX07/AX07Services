/* Scroll-story runtime for the showcase templates (copied into each template's assets/; edit the copy in _core/media).
   Markup it drives:
     .track#id              a tall scene; its progress 0..1 is set as --p and passed to window.STORY[id](p, el, tools)
     #hero                  video#loop (alive at rest) + video#walk (scrubbed), .line[data-at="in0,in1,out0,out1"]
     [data-layers]          scene whose .layer children replace each other in turn; .step children are their captions
     .place (in .places)    stacked full-screen pictures
     .visit                 sticky picture behind .sheet panels
     [data-s] / #find / #form   settings, quick enquiry carried into the form, form that drafts an email */
(() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const between = (p, a, b, c, d) => ease(seg(p, a, b)) * (1 - ease(seg(p, c, d)));
  const tools = { $, $$, clamp, seg, ease, mix, between };
  const motion = document.documentElement.classList.contains('motion');

  $$('[data-s]').forEach((el) => { const v = window.SITE?.[el.dataset.s]; if (!v) return; el.textContent = v; if (el.dataset.href) el.href = el.dataset.href + (el.dataset.href === 'tel:' ? v.replace(/[^+\d]/g, '') : v); });
  $$('input[type=date]').forEach((d) => (d.min = new Date().toLocaleDateString('en-CA'))); // no dates in the past
  const form = $('#form');
  $('#find')?.addEventListener('submit', (e) => {
    e.preventDefault();
    for (const [k, v] of new FormData(e.target)) if (form.elements[k]) form.elements[k].value = v;
    $('#book').scrollIntoView(); form.querySelector('input').focus({ preventScroll: true });
  });
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    // one line per field, named by its own label
    const body = $$('input,select,textarea', form).filter((f) => f.value).map((f) => `${f.closest('label').firstChild.textContent.trim()}: ${f.value}`).join('\n');
    location.href = `mailto:${window.SITE?.email || 'hello@example.com'}?subject=${encodeURIComponent(form.dataset.subject || 'Enquiry')}&body=${encodeURIComponent(body)}`;
  });

  const loop = $('#loop');
  if (!motion) { if (loop) { loop.autoplay = false; loop.pause(); } return; } // reduced motion: still pictures

  const walk = $('#walk'), pause = $('#pause'), find = $('#find'), lines = $$('#hero .line');
  let paused = false, seen = true;
  const sync = () => { const want = !paused && seen && +(loop.dataset.show ?? 1) > .02; if (want && loop.paused) loop.play().catch(() => {}); else if (!want && !loop.paused) loop.pause(); };
  if (loop) new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(loop);
  pause?.addEventListener('click', () => { paused = !paused; pause.textContent = paused ? 'Play films' : 'Pause films'; sync(); });

  const hero = (p) => {
    const ready = walk && walk.readyState >= 2;
    if (walk) {
      walk.style.opacity = ready ? seg(p, .02, .09) : 0;
      if (walk.duration && !walk.seeking) { const t = seg(p, .06, .82) * (walk.duration - .05); if (Math.abs(walk.currentTime - t) > .02) walk.currentTime = t; }
    }
    loop.dataset.show = ready ? 1 - seg(p, .09, .1) : 1; sync();
    lines.forEach((l, i) => {
      const [a, b, c, d] = l.dataset.at ? l.dataset.at.split(',').map(Number) : [-2, -1, .04, .16];
      const v = between(p, a, b, c, d);
      l.style.opacity = v; l.style.transform = `translateY(${(i ? 1 - v : v - 1) * 60}px)`; l.inert = v < .05;
    });
    if (find) { const gone = seg(p, .02, .1); find.style.opacity = 1 - gone; find.style.transform = `translateY(${gone * 40}px)`; find.inert = gone > .5; }
  };
  const layers = (p, el) => {
    const items = $$('.layer', el), steps = $$('.step', el), n = items.length;
    el.style.setProperty('--edge', `${(1 - seg(p, 0, .12)) * 55}%`);
    el.style.setProperty('--head', ease(seg(p, .08, .16)));
    const f = seg(p, .14, .94) * (n - .5);
    items.forEach((it, i) => { const o = i ? ease(seg(f - i, -.55, -.05)) : 1; it.style.setProperty('--o', o); it.style.setProperty('--z', seg(f - i, -.7, .9)); });
    steps.forEach((s, i) => s.style.setProperty('--say', seg(p, .08, .15) * between(f - i, i ? -.3 : -9, i ? -.08 : -8, i < n - 1 ? .36 : 9, i < n - 1 ? .52 : 10)));
    el.style.setProperty('--f', f / (n - 1));
  };

  const tracks = $$('.track').map((el) => ({ el, p: null, drawn: null }));
  const visit = $('.visit'), places = $$('.place'), header = $('header');
  let last = performance.now(), size = '';
  requestAnimationFrame(function frame(now) {
    const k = 1 - Math.exp(-(now - last) / (matchMedia('(pointer:coarse)').matches ? 1 : 70)); last = now; // touch: the finger already scrolls smoothly, so no trailing ease
    const resized = size !== (size = `${innerWidth}x${innerHeight}`);
    for (const s of tracks) {
      const r = s.el.getBoundingClientRect(), on = r.bottom > 0 && r.top < innerHeight;
      const goal = clamp(-r.top / Math.max(1, r.height - innerHeight));
      s.p = !on || s.p === null || Math.abs(goal - s.p) < .0004 ? goal : mix(s.p, goal, k);
      const isHero = s.el.id === 'hero';
      if (resized || s.p !== s.drawn || (on && isHero)) {
        s.el.style.setProperty('--p', s.p);
        if (isHero) hero(s.p); else if ('layers' in s.el.dataset) layers(s.p, s.el);
        window.STORY?.[s.el.id]?.(s.p, s.el, tools);
        s.drawn = s.p;
      }
    }
    for (const b of places) { const r = b.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) { b.style.setProperty('--y', `${clamp(r.top / innerHeight, -1, 1) * -5}%`); b.style.setProperty('--soft', `${clamp(r.top / innerHeight) * 22}%`); } }
    if (visit) { const w = visit.getBoundingClientRect(); if (w.top < innerHeight && w.bottom > 0) visit.style.setProperty('--z', clamp((innerHeight - w.top) / w.height)); }
    header.classList.toggle('solid', $$('.sheet').some((el) => { const r = el.getBoundingClientRect(); return r.top < 90 && r.bottom > 20; }));
    if (pause) pause.hidden = !seen;
    requestAnimationFrame(frame);
  });
})();
