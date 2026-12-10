# Copies the two CRM engines into public/engines with made-up businesses. Run from studio/: python ../website/ax07-repo/scripts/make-engines.py. Overwrites its outputs; renovation and wedding configs are edited in place.
import re, shutil, pathlib
W = pathlib.Path('../website/ax07-repo/public/engines')
read = lambda p: pathlib.Path(p).read_text(encoding='utf-8')
def write(p, s): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(s, encoding='utf-8')
def sub(s, a, b, n=0):
    assert a in s, a
    return s.replace(a, b) if not n else s.replace(a, b, n)

# ---------- projects engine ----------
S = pathlib.Path('library/engines/projects'); D = W / 'projects'
for f in ['engine.css', 'crm.html', 'p.html']:
    write(D / f, read(S / f).replace('<meta name="viewport"', '<meta name="robots" content="noindex"><meta name="viewport"', 1) if f == 'crm.html' else read(S / f))
write(D / 'engine.css', read(S / 'engine.css') + '.top a{color:inherit}')
write(D / 'engine.js', sub(read(S / 'engine.js'), "h('a', { class: 'btn ghost', href: 'index.html' }, 'All templates'), ", ''))
for c in ['architect', 'construction', 'jeweller']: write(D / 'configs' / f'{c}.js', read(S / 'configs' / f'{c}.js').replace("brand: 'Plumbline Architects'", "brand: 'Hollis Reid Architects'").replace('// Plumbline Architects (template: architect/plumbline)', '// Hollis Reid (template: architect/hollis-reid)').replace("brand: 'Halo Jewellers'", "brand: 'Halo'"))

# ---------- estate engine (from the Land to Sea demo) ----------
S = pathlib.Path('clients/land-to-sea/site'); D = W / 'estate'; B = '/engines/estate'
def paths(s):
    s = s.replace('"/assets/', f'"{B}/assets/').replace('href="/media/brand/logo.png"', 'href="/logo-mark.png"').replace('<a class="brand" href="/">', '<a class="brand" href="/real-estate">')
    s = re.sub(r'<img src="/media/brand/logo\.png"[^>]*>', '<b class="mark">Marea Homes</b>', s)
    return s.replace('Land to Sea Real Estate', 'Marea Homes').replace('Land to Sea', 'Marea Homes')
for f in ['admin.html', 'user.html']: write(D / f, paths(read(S / f)))
for f in ['base.css', 'app.css']: write(D / 'assets' / f, read(S / 'assets' / f).replace('Land to Sea', 'Marea Homes') + ('\n.brand .mark { font-weight: 600; font-size: 1.15rem; color: #0d2c46; white-space: nowrap; }\n' if f == 'app.css' else ''))

c = read(S / 'assets/common.js')
c = re.sub(r"const AGENCY = \{[^\n]*\};", "const AGENCY = { name: 'Marea Homes', wa: '353894419127', waText: '+353 89 441 9127', email: '', address: 'Sample office, Tavira', ami: '' };", c)
c = sub(c, "const photo = (h, i = 'card') => `/media/h/${h.id}/${i}.webp`;", f"const photo = (h) => `{B}/media/${{h.id}}.jpg`;")
c = sub(c, '`<video data-src="/media/loop/${h.id}.mp4?v=2"', f'`<video data-src="{B}/media/${{h.id}}.mp4"')
c = sub(c, "meet: 'Land to Sea office, R. Dr. Miguel Bombarda 23'", "meet: 'Marea Homes office, Tavira'")
c = c.replace('`${location.origin}/user', '`${location.origin}' + B + '/user').replace('landtosea', 'mareahomes').replace('Land to Sea', 'Marea Homes').replace('lts-', 'marea-')
write(D / 'assets/common.js', c)

for f in ['admin.js', 'user.js']:
    s = read(S / 'assets' / f).replace('Land to Sea', 'Marea Homes').replace('land-to-sea', 'marea-homes').replace('lts-', 'marea-')
    s = s.replace('href="/home?id=${h.id}"', 'href="/realestate"').replace('/home?id=', '/realestate#').replace('`/user', '`' + B + '/user').replace("'/user", "'" + B + "/user").replace('"/user', '"' + B + '/user').replace('href="/"', 'href="/real-estate"')
    write(D / 'assets' / f, s)

# made-up homes; the ids are the ones the sample visits point at
homes = [
  ('quinta', 'gen-aerial-villa', 1350000, 4, 5, 234, 'Moncarapacho', 'Villa with a heated pool', 'Moradia com piscina aquecida'),
  ('ria', 'gen-beach', 1295000, 3, 4, 177, 'Cabanas de Tavira', 'Villa by the lagoon', 'Moradia junto à ria'),
  ('vista-mar', 'listings/twilight', 640000, 3, 2, 142, 'Tavira', 'House with a sea view', 'Casa com vista mar'),
  ('comandante', 'listings/living', 315000, 2, 1, 86, 'Cabanas de Tavira', 'Apartment with a shared pool', 'Apartamento com piscina'),
  ('murtais', 'gen-pool-deck', 495000, 3, 2, 130, 'Moncarapacho', 'Farmhouse with an orchard', 'Casa de campo com pomar'),
  ('lagar', 'listings/kitchen', 289000, 2, 2, 91, 'Conceição de Tavira', 'Ground floor near the beach', 'Rés-do-chão perto da praia'),
]
q = lambda s: "'" + s.replace("'", "\'") + "'"
rows = ',\n'.join(f"    {{ id: {q(i)}, loop: {int(img in ('listings/living', 'listings/kitchen', 'listings/twilight'))}, n: 1, price: {p}, type: '{'villa' if p > 400000 else 'apartment'}', typ: 'T{b}', beds: {b}, baths: {ba}, area: {a}, place: {q(pl)}, zone: 'tavira', ref: 'S-{k:02d}', title: [{q(en)}, {q(pt)}], text: ['A sample home. Nothing here is for sale.', 'Um imóvel de exemplo. Nada disto está à venda.'], tags: [['Sample', 'Exemplo']] }}" for k, (i, img, p, b, ba, a, pl, en, pt) in enumerate(homes, 1))
write(D / 'assets/data.js', f"// Made-up homes for the ax07.dev estate demo.\nwindow.LISTINGS = [\n{rows},\n];\n")
from PIL import Image
G = pathlib.Path('library/templates/sol/assets/img/gen')
(D / 'media').mkdir(exist_ok=True)
for i, img, *_ in homes:
    im = Image.open(G / f'{img}.jpg').convert('RGB'); im.thumbnail((1280, 1280)); im.save(D / 'media' / f'{i}.jpg', quality=78)
    if img.startswith('listings/'): shutil.copyfile(G / f'{img}.mp4', D / 'media' / f'{i}.mp4')
left = [str(p) for p in D.rglob('*') if p.is_file() and p.suffix in ('.js', '.css', '.html') and re.search(r'landtosea|Land to Sea|926 ?140|Bombarda|/media/h/|/media/brand|lts-', p.read_text(encoding='utf-8'), re.I)]
print('left:', left or 'clean')

BANNERS = {'architect': 'hollis-reid/assets/house', 'construction': 'ashlar/assets/extension', 'jeweller': 'halo/assets/hero', 'renovation': 'joist/assets/after', 'wedding': 'mares/assets/ceremony'}
for c, img in BANNERS.items():
    f = W / 'projects/configs' / f'{c}.js'
    s = re.sub(r"  banner: [^\n]*\n", '', read(f))
    write(f, sub(s, '  theme: {', f"  banner: '/templates/{img}.webp',\n  theme: {{", 1))
