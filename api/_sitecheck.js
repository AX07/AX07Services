// Website check shared by api/check.js (the /rnd/site-check page) and the ax07-site-analyst agent:
//   node api/_sitecheck.js <url>
// Reads the HTML and stylesheets only; it does not run the page's JavaScript.
import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import net from 'node:net';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';

// The URL comes from strangers, so only public addresses may be fetched.
const blocked = new net.BlockList();
for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 3]]) blocked.addSubnet(a, n);
export const publicIp = ip => net.isIPv4(ip) ? !blocked.check(ip) : /^[23]/.test(ip) && !/^2002:/i.test(ip);

// Checked at connect time, so a DNS answer cannot change between the check and the request.
const lookup = (host, opts, cb) => dns.lookup(host, { ...opts, all: true }, (err, list) => {
  if (!err && !list.every(a => publicIp(a.address))) err = new Error('That address is not a public website');
  if (err) return cb(err);
  opts.all ? cb(null, list) : cb(null, list[0].address, list[0].family);
});

const MAX = 3e6;
function get(url, hops = 0) {
  return new Promise((resolve, reject) => {
    const u = new URL(url), host = u.hostname.replace(/^\[|\]$/g, '');
    if (!/^https?:$/.test(u.protocol) || u.port || u.username || (net.isIP(host) && !publicIp(host))) return reject(new Error('That address is not a public website'));
    const start = Date.now();
    const req = (u.protocol === 'https:' ? https : http).get(u, { lookup, signal: AbortSignal.timeout(9000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; SiteCheck/1.0)', 'accept-encoding': 'br, gzip', accept: 'text/html,text/css,*/*' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return hops < 5 ? resolve(get(new URL(res.headers.location, u).href, hops + 1)) : reject(new Error('Too many redirects'));
      }
      const chunks = []; let size = 0;
      res.on('data', c => { size += c.length; size > MAX ? req.destroy(new Error('Page is too large to check')) : chunks.push(c); });
      res.on('error', reject);
      res.on('end', () => {
        try {
          const enc = res.headers['content-encoding'], raw = Buffer.concat(chunks);
          const body = enc === 'br' ? zlib.brotliDecompressSync(raw, { maxOutputLength: MAX }) : enc === 'gzip' ? zlib.gunzipSync(raw, { maxOutputLength: MAX }) : raw;
          resolve({ url: u.href, status: res.statusCode, type: res.headers['content-type'] || '', encoding: enc, ms: Date.now() - start, body: body.toString('utf8') });
        } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
  });
}

const decode = s => s.replace(/&#(x?)([0-9a-f]+);/gi, (m, x, n) => { const c = parseInt(n, x ? 16 : 10); return c <= 0x10ffff ? String.fromCodePoint(c) : m; })
  .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' })[e]);
const strip = s => decode(s.replace(/<[a-z\/!](?:"[^"]*"|'[^']*'|[^'">])*>/gi, ' ')).replace(/\s+/g, ' ').trim();
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map(m => attrs(m[0]));
const attrs = tag => Object.fromEntries([...tag.slice(1).matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)].slice(1).map(m => [m[1].toLowerCase(), decode(m[2] ?? m[3] ?? m[4] ?? '')]));
const uniq = a => [...new Set(a)];
const top = (list, n) => Object.entries(list.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).slice(0, n).map(e => e[0]);

function colours(css) {
  const all = [];
  for (const [, h] of css.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)) all.push('#' + (h.length === 3 ? [...h].map(c => c + c).join('') : h).toLowerCase());
  for (const m of css.matchAll(/rgba?\(\s*(\d{1,3})[ ,]+(\d{1,3})[ ,]+(\d{1,3})/gi)) all.push('#' + m.slice(1).map(v => Math.min(255, +v).toString(16).padStart(2, '0')).join(''));
  const grey = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return Math.max(...v) - Math.min(...v) < 25; };
  return { brand: top(all.filter(c => !grey(c)), 6), neutral: top(all.filter(grey), 4) };
}

function fonts(html, css) {
  const names = [];
  for (const [, q] of html.matchAll(/fonts\.googleapis\.com\/css2?\?([^"'>\s]+)/g))
    for (const f of new URLSearchParams(decode(q)).getAll('family')) names.push(...f.split('|').map(x => x.split(':')[0]));
  for (const [, v] of css.matchAll(/font-family\s*:\s*([^;}{]+)/gi)) names.push(v.split(',')[0].replace(/["']|!important/g, '').trim());
  return top(names.filter(n => n && n.length < 40 && !n.includes(':') && !/^(var\(|inherit|initial|unset|sans-serif|serif|monospace|system-ui|-apple|ui-)/i.test(n) && !/icon|awesome|swiper|dashicons|fallback/i.test(n)), 5);
}

const PLATFORMS = [['WordPress', /wp-content|wp-includes/], ['Wix', /static\.wixstatic|wix\.com Website/i], ['Squarespace', /static1\.squarespace|squarespace-cdn/], ['Shopify', /cdn\.shopify/], ['Webflow', /data-wf-page|website-files\.com/], ['Framer', /framerusercontent/], ['GoDaddy builder', /img1\.wsimg\.com/], ['Duda', /dudaone|multiscreensite/], ['Next.js', /\/_next\/static/], ['GoHighLevel', /leadconnectorhq|msgsndr/]];
const EXTRAS = [['Affiliate / ambassador programme', /goaffpro|refersion|uppromote/i], ['Google Analytics', /gtag\(|google-analytics|googletagmanager/], ['Meta Pixel', /fbevents\.js|fbq\(/], ['Live chat', /tawk\.to|intercom|crisp\.chat|tidio|leadconnectorhq\.com\/loader/], ['Online booking', /calendly|cal\.com\/|acuityscheduling|fresha|treatwell|simplybook|leadconnectorhq\.com\/widget\/booking/]];

export async function check(input) {
  const url = /^https?:\/\//i.test(input) ? input : 'https://' + input;
  const page = await get(url);
  if (page.status >= 400) throw new Error(`The site answered with error ${page.status} (it may block automated visitors)`);
  if (!/html/i.test(page.type)) throw new Error('That address is not a web page');
  const html = page.body.replace(/<!--[\s\S]*?-->/g, '');
  const base = new URL(page.url);

  const meta = {};
  for (const m of tags(html, 'meta')) meta[(m.name || m.property || '').toLowerCase()] ??= m.content || '';
  const links = tags(html, 'link');
  const abs = h => { try { return new URL(h, base).href; } catch { return ''; } };

  const sheets = links.filter(l => /stylesheet/i.test(l.rel) && l.href).map(l => abs(l.href)).filter(h => h && !h.includes('fonts.googleapis')).slice(0, 5);
  const got = await Promise.all(sheets.map(h => get(h).then(r => r.body).catch(() => '')));
  const css = [...got, ...[...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]), ...[...html.matchAll(/\sstyle="([^"]*)"/gi)].map(m => m[1] + ';')].join('\n');

  const body = html.replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ');
  const text = strip(body.replace(/^[\s\S]*?<body/i, '<body'));
  const words = text ? text.split(' ').length : 0;
  // Little text in the HTML means the page is drawn by JavaScript: do not report content as missing.
  const rendered = words < 80;
  const headings = n => [...body.matchAll(new RegExp(`<h${n}\\b[^>]*>([\\s\\S]*?)</h${n}>`, 'gi'))].map(m => strip(m[1])).filter(Boolean).slice(0, 12);
  const h1 = headings(1);
  const title = strip(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
  const desc = meta.description || '';
  const imgs = tags(body, 'img');
  const noAlt = imgs.filter(i => i.alt === undefined).length;
  const hrefs = tags(html, 'a').map(a => a.href).filter(Boolean);
  const phones = uniq(hrefs.filter(h => /^tel:/i.test(h)).map(h => h.slice(4)));
  const emails = uniq(hrefs.filter(h => /^mailto:/i.test(h)).map(h => h.slice(7).split('?')[0]).filter(Boolean));
  const whatsapp = hrefs.some(h => /wa\.me\/|api\.whatsapp\.com/i.test(h));
  const forms = tags(body, 'form').length;
  const socials = uniq(hrefs.filter(h => /(instagram|facebook|linkedin|tiktok|youtube|x|twitter)\.com\//i.test(h) && !/share|intent/i.test(h))).slice(0, 8);
  const pages = uniq(hrefs.map(abs).filter(Boolean).map(h => h.split(/[#?]/)[0]).filter(h => h.startsWith(base.origin) && h !== base.origin + base.pathname && !/\.(jpe?g|png|webp|pdf|svg|zip)$/i.test(h))).slice(0, 30);
  const platform = PLATFORMS.filter(([, re]) => re.test(html)).map(p => p[0]);
  const extras = EXTRAS.filter(([, re]) => re.test(html)).map(p => p[0]);
  const year = Math.max(0, ...[...text.matchAll(/(?:©|copyright)[^.|]{0,20}?(20\d\d)(?:\s*[-–]\s*(20\d\d))?/gi)].map(m => +(m[2] || m[1])));
  const exists = (path, re) => get(base.origin + path).then(r => r.status === 200 && re.test(r.body)).catch(() => false);
  const [robots, sitemap] = await Promise.all([exists('/robots.txt', /user-agent/i), exists('/sitemap.xml', /<(urlset|sitemapindex)/i)]);

  const checks = [];
  // ok: true, false, or null when the HTML alone cannot tell
  const add = (area, name, ok, weight, found, pain) => checks.push({ area, name, ok, weight, found, pain });
  const seen = (cond) => cond ? true : rendered ? null : false;

  add('Trust', 'Secure connection (HTTPS)', base.protocol === 'https:', 10, base.protocol, 'Browsers warn visitors the site is "Not secure".');
  add('Mobile', 'Set up for phone screens', /width\s*=\s*device-width/i.test(meta.viewport || ''), 12, meta.viewport || 'no viewport tag', 'On a phone the page shows as a shrunken desktop site.');
  add('Speed', 'Server answers quickly', page.ms < 1200, 6, `${page.ms} ms from the checker`, 'Slow first load: visitors leave before seeing anything.');
  add('Speed', 'Page is compressed', !!page.encoding, 3, page.encoding || 'none', 'Pages download larger than they need to.');
  add('Google', 'Page title', title.length >= 15 && title.length <= 65, 8, title || 'missing', 'The headline in Google is missing, vague or cut off.');
  add('Google', 'Search description', desc.length >= 50 && desc.length <= 170, 6, desc ? `${desc.length} characters` : 'missing', 'Google writes its own snippet, often a poor one.');
  add('Google', 'One main heading', seen(h1.length === 1), 5, `${h1.length} found`, 'Google and screen readers cannot tell what the page is about.');
  add('Google', 'Text readable without JavaScript', !rendered, 5, `${words} words in the HTML`, 'AI assistants and some search engines see a nearly empty page.');
  add('Google', 'Business details for Google (schema)', seen(/application\/ld\+json/i.test(html)), 6, '', 'Misses richer results: hours, reviews, address.');
  add('Google', 'Sitemap and robots file', sitemap && robots, 3, `sitemap ${sitemap ? 'yes' : 'no'}, robots ${robots ? 'yes' : 'no'}`, 'Search engines may miss pages.');
  add('Sharing', 'Preview image when shared', !!meta['og:image'], 5, meta['og:image'] ? 'set' : 'missing', 'Links sent on WhatsApp or social show no picture.');
  add('Access', 'Images described (alt text)', imgs.length ? noAlt / imgs.length <= 0.1 : seen(false) === null ? null : true, 5, `${noAlt} of ${imgs.length} without`, 'Screen-reader users and image search get nothing.');
  add('Access', 'Page language declared', !!tags(html, 'html')[0]?.lang, 2, tags(html, 'html')[0]?.lang || 'missing', 'Translation and screen readers may guess wrong.');
  add('Leads', 'Tap to call or WhatsApp', seen(phones.length || whatsapp), 9, [phones.length && 'phone', whatsapp && 'WhatsApp'].filter(Boolean).join(', ') || 'neither', 'Phone visitors cannot contact the business in one tap.');
  add('Leads', 'Way to enquire or book online', seen(forms || whatsapp || extras.includes('Online booking') || hrefs.some(h => /book|appointment|contact|reserv|apply|quote/i.test(h))), 8, forms ? `${forms} form(s)` : '', 'Enquiries are lost outside opening hours.');
  add('Trust', 'Privacy page linked', seen(hrefs.some(h => /priva|gdpr|datenschutz/i.test(h))), 4, '', 'A legal risk wherever visitor data is collected (GDPR).');
  add('Trust', 'Looks maintained', year ? year >= new Date().getFullYear() - 1 : null, 4, year ? `© ${year}` : 'no date shown', 'An old copyright year makes the business look inactive.');

  const known = checks.filter(c => c.ok !== null), total = known.reduce((s, c) => s + c.weight, 0);
  const score = Math.round(100 * known.filter(c => c.ok).reduce((s, c) => s + c.weight, 0) / total);
  const noMobile = checks[1].ok === false;
  const verdict = noMobile || score < 55 ? 'Needs a new website' : score < 80 ? 'Worth fixing' : 'In good shape';

  return {
    url: page.url, checkedAt: new Date().toISOString(), score, verdict, jsRendered: rendered,
    brand: { name: meta['og:site_name'] || title.split(/\s[|–—-]\s/)[0], title, description: desc, headline: h1[0] || '', subheadings: headings(2), colours: colours(css), themeColour: meta['theme-color'] || '', fonts: fonts(html, css), image: meta['og:image'] ? abs(meta['og:image']) : '' },
    contact: { phones, emails, whatsapp, socials },
    tech: { platform, extras, htmlKb: Math.round(page.body.length / 1024), scripts: tags(html, 'script').filter(s => s.src).length, images: imgs.length },
    painPoints: checks.filter(c => c.ok === false).sort((a, b) => b.weight - a.weight).map(c => c.pain),
    checks, pages, text: text.slice(0, 6000),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  check(process.argv[2] || '').then(r => console.log(JSON.stringify(r, null, 1)), e => { console.error('Check failed:', e.message); process.exitCode = 1; });
}
