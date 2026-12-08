// Shared by the api/*.js functions (underscore = not a route on Vercel).
export const TEXT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
export const IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image';

export const send = (res, code, o) => { res.statusCode = code; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)); };

// Per-IP/hour and per-day caps for one endpoint. Returns false (and replies 429) when over.
// shortcut: counters live in the memory of one instance; use a store (Vercel KV) before a public launch
const buckets = {};
export function limit(req, res, name, perIp, perDay) {
  const b = buckets[name] ??= { ip: new Map(), day: '', n: 0 }, today = new Date().toISOString().slice(0, 10);
  if (b.day !== today) { b.day = today; b.n = 0; b.ip.clear(); }
  const who = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim();
  const used = (b.ip.get(who) || []).filter(t => Date.now() - t < 36e5);
  if (b.n >= perDay || used.length >= perIp) { send(res, 429, { error: 'Demo limit reached, try again later.' }); return false; }
  b.ip.set(who, [...used, Date.now()]); b.n++; return true;
}

export const okImage = (mime, data, max = 8e6) => /^image\/(png|jpe?g|webp)$/.test(mime) && typeof data === 'string' && data.length < max;

// generateContent with retries on 429/503 (Google answers those under load)
export async function gemini(model, body) {
  if (!process.env.GEMINI_API_KEY) return { error: 'GEMINI_API_KEY not set', status: 500 };
  let r, j;
  for (let i = 0; i < 4; i++) {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY }, body: JSON.stringify(body) });
    j = await r.json();
    if ((r.status !== 503 && r.status !== 429) || /quota/i.test(j.error?.message || '')) break; // a spent quota will not clear in seconds
    await new Promise(f => setTimeout(f, 3000 * (i + 1)));
  }
  return r.ok ? { parts: j.candidates?.[0]?.content?.parts || [] } : { error: j.error?.message || 'Gemini error', status: 502 };
}
