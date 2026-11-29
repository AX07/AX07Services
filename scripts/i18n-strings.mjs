// node scripts/i18n-strings.mjs [--missing] : every visible English string in src (the keys of src/i18n/es.ts and pt.ts).
// --missing lists the ones a dictionary lacks and exits 1.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const SKIP_FILES = /smooth-scroll|AdminPage|i18n|three[\\/]/;
// props and object keys whose strings end up on screen
const NAMES = /^(aria-label|title|alt|placeholder|label|text|body|description|kind|place|stat|statLabel|quote|name|cadence|extra|pitch|features|cta|message|q|a|lead|meta|points|sub|heading|note|caption|hint|detail|value|when|service|status|headline|line|copy|summary|tag|before|after|role)$/;
const looksVisible = (s) => /\p{L}{2}/u.test(s) && !/^(rgb|https?:|\/|#|\.|--|[a-z0-9_-]+$)/.test(s) && !/(^|\s)(flex|grid|text-|bg-|px-|py-|mt-|rounded|absolute|relative)/.test(s) && !/^[MmLl][\d\s.,-]/.test(s);
const clean = (s) => s.replace(/\s+/g, ' ').trim();

const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(path.join(d, f.name)) : /\.tsx?$/.test(f.name) ? [path.join(d, f.name)] : []));
export const found = new Map();
for (const file of files('src').filter((f) => !SKIP_FILES.test(f))) {
  const sf = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const add = (s) => { s = clean(s); if (looksVisible(s) && !found.has(s)) found.set(s, path.basename(file)); };
  const nameOf = (n) => {
    for (let p = n.parent; p; p = p.parent) {
      if (ts.isJsxAttribute(p) || ts.isPropertyAssignment(p)) return p.name.getText(sf).replace(/['"]/g, '');
      if (ts.isJsxElement(p) || ts.isJsxFragment(p)) return 'children';
      if (ts.isCallExpression(p) && p.expression.getText(sf) === 't') return 't';
    }
    return '';
  };
  const visit = (n) => {
    if (ts.isJsxText(n)) add(n.text.replace(/&apos;/g, "'").replace(/&amp;/g, '&'));
    else if (ts.isStringLiteralLike(n) && !ts.isImportDeclaration(n.parent)) {
      const k = nameOf(n);
      if (k === 'cadence' && n.text && !found.has(n.text)) found.set(n.text, path.basename(file));
      if (k === 't' || k === 'children' || NAMES.test(k)) add(n.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
}

if (process.argv.includes('--missing')) {
  let bad = 0;
  for (const lang of ['es', 'pt']) {
    const dict = JSON.parse(fs.readFileSync(`src/i18n/${lang}.json`, 'utf8'));
    const miss = [...found.keys()].filter((k) => !(k in dict));
    console.log(`${lang}: ${miss.length} missing`); for (const m of miss) console.log('  ' + JSON.stringify(m));
    bad += miss.length;
  }
  process.exit(bad ? 1 : 0);
} else {
  let last = '';
  for (const [s, f] of found) { if (f !== last) console.log('## ' + (last = f)); console.log(s); }
  console.error(found.size, 'strings', [...found.keys()].join('').length, 'chars');
}
