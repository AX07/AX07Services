// Personalisation section: paint, wheels and interior per car, from SITE.configurator. The choice goes into the form.
(() => {
  const cars = window.SITE?.configurator, root = document.querySelector('#yours');
  if (!cars || !root) return;
  const $ = (s) => root.querySelector(s), build = document.querySelector('#build'), select = document.querySelector('#car');
  const pick = {}; // per car: [paint, rim, interior] as indexes
  let car = cars[0], view = 'out';
  const src = (kind, id) => `/templates/sable/assets/cfg/${car.id}-${kind}-${id}.webp`;
  const chips = (key, rows, at) => rows.map(([, name, colour], i) => colour && key === 'paint'
    ? `<button type="button" class="dot" data-k="${key}" data-i="${i}" style="--c:${colour}" aria-label="${name}" title="${name}" aria-pressed="${i === at}"></button>`
    : `<button type="button" data-k="${key}" data-i="${i}" aria-pressed="${i === at}">${colour ? `<i style="--c:${colour}"></i>` : ''}${name}</button>`).join('');

  function show() {
    const at = (pick[car.id] ||= [0, 0, 0]);
    const paint = car.paints[at[0]], rim = car.rims[at[1]], inside = car.interiors[at[2]];
    $('.cars').innerHTML = cars.map((c) => `<button type="button" data-car-id="${c.id}" aria-pressed="${c === car}">${c.name}</button>`).join('');
    $('#paints').innerHTML = chips('paint', car.paints, at[0]);
    $('#rims').innerHTML = chips('rim', car.rims, at[1]);
    $('#interiors').innerHTML = chips('in', car.interiors, at[2]);
    const body = $('.body'), cabin = $('.cabin');
    body.src = paint[0] ? src('paint', paint[0]) : `/templates/sable/assets/${car.photo}.webp`;
    body.alt = `${car.name} in ${paint[1]}, ${rim[1].toLowerCase()} wheels`;
    const [front, rear, r] = car.wheels;
    root.querySelectorAll('.rim').forEach((im, i) => {
      const [x, y] = i ? rear : front;
      im.hidden = !rim[0];
      if (rim[0]) { im.src = src('rim', rim[0]); im.style.clipPath = `circle(${r / .8113}% at ${x}% ${y}%)`; } // circle() % is of the box diagonal / √2
    });
    cabin.src = src('in', inside[0]); cabin.alt = `${car.name} cabin in ${inside[1].toLowerCase()} leather`;
    root.classList.toggle('inside', view === 'in');
    root.querySelectorAll('.views button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
    const text = `${car.name}: ${paint[1]} paint, ${rim[1].toLowerCase()} wheels, ${inside[1].toLowerCase()} leather`;
    $('#chosen').textContent = text;
    build.value = text;
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button, a');
    if (!b) return;
    if (b.dataset.carId) car = cars.find((c) => c.id === b.dataset.carId);
    else if (b.dataset.view) view = b.dataset.view;
    else if (b.dataset.k) { const n = { paint: 0, rim: 1, in: 2 }[b.dataset.k]; pick[car.id][n] = +b.dataset.i; view = n === 2 ? 'in' : 'out'; }
    else { select.value = car.id; select.dispatchEvent(new Event('input')); return; } // "Ask about this one"
    const focus = b.dataset.k ? `[data-k="${b.dataset.k}"][data-i="${b.dataset.i}"]` : b.dataset.carId ? `[data-car-id="${car.id}"]` : null;
    show();
    if (focus) $(focus)?.focus({ preventScroll: true }); // the buttons were redrawn
  });
  show();
})();
