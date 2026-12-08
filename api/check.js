// GET ?url=example.com -> website report (see _sitecheck.js)
import { send, limit } from './_lib.js';
import { check } from './_sitecheck.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'GET only' });
  const url = String(new URL(req.url, 'http://x').searchParams.get('url') || '').trim();
  if (!url || url.length > 300 || !url.includes('.')) return send(res, 400, { error: 'Enter a website address, like example.com' });
  if (!limit(req, res, 'check', 20, 500)) return;
  try {
    const { text, ...report } = await check(url); // page text is for the agent only; do not re-serve other sites' content
    send(res, 200, report);
  } catch (e) {
    send(res, 502, { error: /not a public|error \d|not a web page|too large|redirects/.test(e.message) ? e.message : 'Could not reach that website' });
  }
}
