// Shared by the CRM and the homeowner page. SAMPLE data, kept in this browser (localStorage).
// A live build keeps the same fields in a database (see README: Firebase), so both pages read one record.
// A job: details (n, p, area, ph, em), scope and price (items, contPct), plan (phases, week), and what the client sees
// (updates, decisions, vars = price changes to agree, pays = stage payments).
window.DRE = (() => {
  const KEY = 'joist_crm';
  // The standard plan: a starting point the admin can edit per job.
  const PLAN = [
    { k: 'strip', n: 'Strip out', w: [1, 2], what: 'Old units, floor and linings come out. We open walls to check pipes and wires before anything is covered.', need: 'Move or box up anything you want to keep.' },
    { k: 'struct', n: 'Structure and steel', w: [3, 2], what: 'Steel beam goes in, new openings are formed, the shell is made sound and weathertight.', need: 'Nothing. Expect noise and a few deliveries.' },
    { k: 'fix1', n: 'First fix', w: [5, 3], what: 'Electrics, plumbing and heating run inside the walls and floor, then inspected before closing up.', need: 'Choose your tiles and fittings so the orders land on time.' },
    { k: 'plaster', n: 'Plaster and floors', w: [8, 3], what: 'Walls and ceilings are plastered, floors laid, the room starts to look like a room.', need: 'Confirm paint colours.' },
    { k: 'joinery', n: 'Kitchen and joinery', w: [11, 3], what: 'Kitchen fitted, doors and skirting hung, second fix electrics and plumbing finished.', need: 'Be reachable for last-minute questions on site.' },
    { k: 'snag', n: 'Snagging and handover', w: [14, 1], what: 'A walk round together with the snagging list, certificates and manuals in one folder.', need: 'Walk round with us and sign off room by room.' },
  ];
  const PAYS = [['Deposit on signing', 10], ['Start of build', 25], ['After first fix', 30], ['After second fix', 25], ['On handover', 10]];
  const TYPES = ['House extension', 'Full home renovation', 'Interior renovation', 'Kitchen and bathroom', 'Attic conversion'];
  // Starter work lists by project type: [what we will do, share of the price]. The admin edits every line.
  const KITS = {
    'House extension': [['Design, drawings and planning', 6], ['Groundworks and foundations', 12], ['Structure, steel and masonry', 20], ['Roof and weathertight', 10], ['Windows and glazed doors', 10], ['Electrics', 8], ['Plumbing and heating', 8], ['Plaster and floors', 10], ['Kitchen and joinery', 12], ['Decorating, snagging and handover', 4]],
    'Full home renovation': [['Strip out and skips', 5], ['Structure and building control', 12], ['Rewire', 11], ['Plumbing and heating', 12], ['Insulation and plaster', 14], ['Windows and doors', 10], ['Floors', 8], ['Kitchen', 12], ['Bathrooms', 10], ['Decorating and handover', 6]],
    'Interior renovation': [['Strip out', 8], ['Electrics', 14], ['Plumbing', 12], ['Plaster and ceilings', 18], ['Floors', 14], ['Joinery and doors', 14], ['Decorating', 14], ['Snagging', 6]],
    'Kitchen and bathroom': [['Strip out', 8], ['Plumbing and drainage', 18], ['Electrics', 12], ['Tiling', 20], ['Kitchen units and worktops', 22], ['Bathroom suite and fittings', 16], ['Snagging', 4]],
    'Attic conversion': [['Design and building control', 8], ['Structure, steel and floor', 22], ['Roof windows and insulation', 16], ['Stairs', 8], ['Electrics and heating', 12], ['Plaster', 12], ['Flooring', 8], ['Joinery and decorating', 10], ['Snagging', 4]],
  };
  const KIT_DEFAULT = [['Planning and preparation', 10], ['Preparation and strip out', 20], ['Main works', 40], ['Finishes', 25], ['Handover', 5]];
  const r100 = (n) => Math.round(n / 100) * 100;
  // Turn a total into lines (with 7% contingency held separately), rounded to €100.
  const kitItems = (type, total) => {
    const kit = KITS[type] || KIT_DEFAULT, sub = total / 1.07; let left = r100(sub);
    return kit.map(([t, w], i) => { const p = i === kit.length - 1 ? left : r100(sub * w / 100); left -= p; return { id: 'i' + i + Math.random().toString(36).slice(2, 5), t, room: '', p }; });
  };
  const pays = (st) => PAYS.map(([l, pct], i) => ({ l, pct, s: st[i] || 'later' }));
  const SEED = [
    { id: 'a1', n: 'The Brennan family', p: 'House extension', area: 'Rathmines, D6', v: 118000, s: 'quote', ph: '087 000 0001', em: 'sample@example.com', note: 'Rear kitchen extension, 30 m². Wants steel doors to the garden. Quote sent Tuesday.', age: 3 },
    { id: 'a2', n: 'Ciara and Dónal Walsh', p: 'Full home renovation', area: 'Drumcondra, D9', v: 164000, s: 'site', week: 6, ph: '087 000 0002', em: 'sample@example.com', note: 'Week 6 of 14. Steel is in, first fix is under way.', age: 41,
      updates: [
        { id: 'u3', d: 'Fri 4 Dec', t: 'First fix has started. Electrician is running the new circuits through the kitchen and living room, plumber follows on Monday.', img: 'mid' },
        { id: 'u2', d: 'Mon 30 Nov', t: 'Steel beam is in and propped. Building control visited and passed the structure.', img: 'mid' },
        { id: 'u1', d: 'Mon 2 Nov', t: 'Strip out finished. Walls opened: pipes and wiring look sound, nothing unexpected behind the old units.', img: 'before' },
      ],
      decisions: [{ id: 'd1', t: 'Choose your kitchen floor tile', due: 'Fri 11 Dec', done: false }, { id: 'd2', t: 'Confirm the position of the extra socket by the window', due: 'Mon 7 Dec', done: false }],
      vars: [{ id: 'v1', t: 'Extra radiator in the hall, to even out the heating', amt: 780, s: 'pending' }, { id: 'v2', t: 'Replace the old lead pipe found under the stairs', amt: 420, s: 'approved' }],
      pays: pays(['paid', 'paid', 'due']) },
    { id: 'a3', n: 'Mr Okafor', p: 'Kitchen and bathroom', area: 'Clontarf, D3', v: 38500, s: 'visit', ph: '087 000 0003', em: 'sample@example.com', note: 'Site visit Thursday 10:00. Bring moisture meter.', age: 5 },
    { id: 'a4', n: 'Aoife Ní Bhriain', p: 'Interior renovation', area: 'Phibsborough, D7', v: 52000, s: 'won', week: 0, ph: '087 000 0004', em: 'sample@example.com', note: 'Deposit received. Start date to confirm.', age: 12, updates: [], decisions: [{ id: 'd3', t: 'Confirm your start date (we suggest Monday 11 Jan)', due: 'Fri 18 Dec', done: false }], vars: [], pays: pays(['paid']) },
    { id: 'a5', n: 'The Murphys', p: 'Attic conversion', area: 'Terenure, D6W', v: 46000, s: 'done', week: 14, ph: '087 000 0005', em: 'sample@example.com', note: 'Handed over. Snagging list closed.', age: 96,
      updates: [{ id: 'u9', d: 'Fri 20 Nov', t: 'Handover done. Snagging list closed, certificates and manuals are in your folder.', img: 'after' }], decisions: [], vars: [], pays: pays(['paid', 'paid', 'paid', 'paid', 'paid']) },
    { id: 'a6', n: 'Peter Lawlor', p: 'House extension', area: 'Glasnevin, D11', v: 96000, s: 'quote', ph: '087 000 0006', em: 'sample@example.com', note: 'Asked about phasing the build. Follow up Monday.', age: 8 },
    { id: 'a7', n: 'Sinéad Kavanagh', p: 'Kitchen and bathroom', area: 'Sandymount, D4', v: 27000, s: 'new', ph: '087 000 0007', em: 'sample@example.com', note: 'Enquiry from the website. Wants a bathroom first.', age: 0 },
  ];
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const phasesOf = (j) => (j.phases && j.phases.length ? j.phases : PLAN);
  const totalWeeks = (j) => Math.max(1, ...phasesOf(j).map((p) => p.w[0] + p.w[1] - 1));
  const sub = (j) => (j.items || []).reduce((a, i) => a + (+i.p || 0), 0);
  const cont = (j) => r100(sub(j) * (j.contPct ?? 7) / 100);
  const total = (j) => (j.items && j.items.length ? sub(j) + cont(j) : j.v || 0);
  const phaseAt = (week, phases, tw) => { if (week <= 0) return -1; const i = phases.findIndex((x) => week >= x.w[0] && week < x.w[0] + x.w[1]); return i >= 0 ? i : week >= tw ? phases.length - 1 : phases.reduce((a, x, k) => (x.w[0] <= week ? k : a), 0); };
  const fill = (j) => {
    j.phases = j.phases && j.phases.length ? j.phases : clone(PLAN);
    if (j.contPct == null) j.contPct = 7;
    if (!j.items) j.items = j.v > 0 ? kitItems(j.p, j.v) : [];
    j.v = total(j);
    if (['won', 'site', 'done'].includes(j.s)) {
      j.week = j.week ?? (j.s === 'done' ? totalWeeks(j) : 0);
      j.updates = j.updates || []; j.decisions = j.decisions || []; j.vars = j.vars || []; j.pays = j.pays || pays([]);
    }
    return j;
  };
  const blank = (o) => fill({ id: 'c' + Date.now().toString(36), n: o.n, p: o.p || 'Renovation', area: o.area || '', ph: o.ph || '', em: o.em || '', v: 0, s: 'new', note: o.note || '', age: 0, items: [] });
  return {
    PLAN, PAYS, TYPES, SEED, KITS, phasesOf, totalWeeks, phaseAt, fill, blank, kitItems, sub, cont, total, clone,
    load() { let j; try { j = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) {} return (j || clone(SEED)).map(fill); },
    save(jobs) { localStorage.setItem(KEY, JSON.stringify(jobs)); },
    reset() { localStorage.removeItem(KEY); },
    eur: (n) => '€' + Math.round(n).toLocaleString('en-IE'),
  };
})();
