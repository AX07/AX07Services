/* AX07 elements behaviour. axElements(root) is safe to call again after adding markup (React: in an effect). */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  // SVG filters inside backdrop-filter only render in Chromium; Safari/Firefox keep the frosted CSS.
  const refracts = !!window.chrome;
  let uid = 0, defs;

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Displacement map: neutral in the middle, bending inwards near the rounded edge.
  function lensMap(w, h, r, band) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d'), img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
      const qx = Math.max(Math.abs(px) - (w / 2 - r), 0), qy = Math.max(Math.abs(py) - (h / 2 - r), 0);
      let nx = qx, ny = qy, depth = r - Math.hypot(qx, qy);
      if (!qx && !qy) {
        const dx = w / 2 - Math.abs(px), dy = h / 2 - Math.abs(py);
        depth = Math.min(dx, dy); nx = dx < dy ? 1 : 0; ny = 1 - nx;
      }
      const len = Math.hypot(nx, ny) || 1, k = Math.max(0, 1 - depth / band) ** 2;
      const i = (y * w + x) * 4;
      img.data[i] = 128 - Math.sign(px) * (nx / len) * k * 127;
      img.data[i + 1] = 128 - Math.sign(py) * (ny / len) * k * 127;
      img.data[i + 2] = 128; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL();
  }

  const el = (name, attrs) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };

  function lens(node) {
    if (!defs) {
      const svg = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' });
      document.body.append(svg); defs = svg;
    }
    const id = `ax-lens-${++uid}`;
    const filter = el('filter', { id, 'color-interpolation-filters': 'sRGB' });
    defs.append(filter);
    const draw = () => {
      const w = Math.round(node.offsetWidth), h = Math.round(node.offsetHeight);
      if (!w || !h) return;
      const r = Math.min(parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0, w / 2, h / 2);
      const map = el('feImage', { href: lensMap(w, h, r, Math.min(28, h / 2)), x: 0, y: 0, width: w, height: h, result: 'map' });
      filter.replaceChildren(map);
      // Three passes at different strengths split the colours at the edge.
      [['r', 40, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0'], ['g', 36, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0'], ['b', 32, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0']].forEach(([c, scale, m]) => {
        filter.append(
          el('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale, xChannelSelector: 'R', yChannelSelector: 'G', result: `d${c}` }),
          el('feColorMatrix', { in: `d${c}`, type: 'matrix', values: `${m}  0 0 0 1 0`, result: c }));
      });
      filter.append(el('feBlend', { in: 'r', in2: 'g', mode: 'screen', result: 'rg' }), el('feBlend', { in: 'rg', in2: 'b', mode: 'screen' }));
      node.style.backdropFilter = `url(#${id}) blur(14px) saturate(150%)`;
    };
    new ResizeObserver(draw).observe(node);
  }

  // Pause looping animations off screen; start counters and scales when seen.
  const seen = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    target.classList.toggle('ax-off', !isIntersecting);
    if (!isIntersecting || target.classList.contains('is-in')) return;
    target.classList.add('is-in');
    target.querySelectorAll('[data-ax-count]').forEach(count);
  }), { threshold: 0.3 });

  function count(node) {
    const end = Number(node.dataset.axCount), dp = (node.dataset.axCount.split('.')[1] || '').length;
    if (reduced()) return void (node.textContent = end.toFixed(dp));
    const t0 = performance.now();
    requestAnimationFrame(function step(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / 1200));
      node.textContent = (end * (1 - (1 - k) ** 3)).toFixed(dp);
      if (k < 1) requestAnimationFrame(step);
    });
  }

  const each = (root, sel, fn) => root.querySelectorAll(sel).forEach(n => {
    const key = `ax${sel.replace(/\W/g, '')}`;
    if (!n[key]) { n[key] = true; fn(n); }
  });

  function swipe(btn) {
    const knob = btn.querySelector('i');
    let start = null, dragged = false;
    const max = () => btn.clientWidth - knob.offsetWidth - 12;
    const done = () => {
      if (btn.classList.contains('is-done')) return;
      btn.classList.add('is-done');
      btn.style.setProperty('--drag', `${max()}px`);
      if (btn.dataset.done) btn.querySelector('span').textContent = btn.dataset.done;
      btn.dispatchEvent(new CustomEvent('ax:confirm', { bubbles: true }));
    };
    knob.addEventListener('pointerdown', e => { start = e.clientX; dragged = false; knob.setPointerCapture(e.pointerId); btn.classList.add('is-dragging'); });
    knob.addEventListener('pointermove', e => {
      if (start === null) return;
      const x = Math.min(max(), Math.max(0, e.clientX - start));
      if (x > 4) dragged = true;
      btn.style.setProperty('--drag', `${x}px`);
    });
    const end = e => {
      if (start === null) return;
      const x = e.clientX - start;
      start = null; btn.classList.remove('is-dragging');
      if (e.type === 'pointerup' && x > max() * 0.85) done();
      else if (!btn.classList.contains('is-done')) btn.style.setProperty('--drag', '0px');
    };
    knob.addEventListener('pointerup', end);
    knob.addEventListener('pointercancel', end);
    // A plain click or Enter also confirms: dragging must never be the only way.
    btn.addEventListener('click', () => { if (!dragged) done(); dragged = false; });
  }

  function seg(set) {
    const pill = document.createElement('i');
    pill.setAttribute('aria-hidden', 'true');
    set.append(pill);
    const move = () => {
      const s = set.querySelector('input:checked + span');
      if (!s) return;
      const l = s.parentElement;
      Object.assign(pill.style, { width: `${l.offsetWidth}px`, height: `${l.offsetHeight}px`, translate: `${l.offsetLeft}px ${l.offsetTop}px` });
    };
    set.addEventListener('change', move);
    new ResizeObserver(move).observe(set);
  }

  window.axElements = (root = document) => {
    if (refracts) each(root, '.ax-glass', lens);
    each(root, '.ax-btn', b => b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--x', `${e.clientX - r.left}px`);
      b.style.setProperty('--y', `${e.clientY - r.top}px`);
    }));
    each(root, '.ax-range', i => {
      const sync = () => i.style.setProperty('--p', `${(i.value - (i.min || 0)) / ((i.max || 100) - (i.min || 0)) * 100}%`);
      i.addEventListener('input', sync); sync();
    });
    each(root, '.ax-compare', c => c.querySelector('input').addEventListener('input', e => c.style.setProperty('--p', `${e.target.value}%`)));
    each(root, '.ax-seg', seg);
    each(root, '.ax-tilt', n => {
      if (reduced()) return;
      const set = (x, y) => { n.style.setProperty('--rx', `${y * -9}deg`); n.style.setProperty('--ry', `${x * 11}deg`); };
      n.addEventListener('pointermove', e => { const r = n.getBoundingClientRect(); set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); });
      n.addEventListener('pointerleave', () => set(0, 0));
    });
    each(root, '.ax-swipe', swipe);
    each(root, '.ax-stat, .ax-orbit, .ax-scale, .ax-chart, .ax-tag, .ax-swipe, .ax-backdrop', n => seen.observe(n));
  };
  window.axElements();
})();
