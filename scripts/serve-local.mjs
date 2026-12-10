// Serves dist/ roughly as Vercel does (clean URLs, /es /pt pages). node scripts/serve-local.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../dist');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', mp4: 'video/mp4', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', xml: 'application/xml' };
const file = (p) => { const f = path.join(ROOT, p); return f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile() ? f : null; };
http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '');
  const bare = p.replace(/^\/(es|pt)(?=\/)/, '');
  const f = file(p) || file(p + '.html') || file(p + '/index.html') || file(bare + '/index.html') || file('index.html');
  const size = fs.statSync(f).size;
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || ''); // video needs ranges
  const start = m ? +m[1] : 0, end = m && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  res.writeHead(m ? 206 : 200, { 'Content-Type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'Content-Length': end - start + 1, 'Accept-Ranges': 'bytes', ...(m && { 'Content-Range': `bytes ${start}-${end}/${size}` }) });
  fs.createReadStream(f, { start, end }).pipe(res);
}).listen(+process.argv[2] || 3010, () => console.log('http://localhost:' + (process.argv[2] || 3010)));
