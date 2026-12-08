// Self-check, no network: node scripts/test-sitecheck.mjs
import assert from 'node:assert';
import { publicIp, check } from '../api/_sitecheck.js';

for (const ip of ['127.0.0.1', '10.0.0.5', '192.168.1.1', '169.254.169.254', '172.20.0.1', '0.0.0.0', '::1', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1']) assert(!publicIp(ip), ip);
for (const ip of ['8.8.8.8', '76.76.21.21', '2606:4700::1111']) assert(publicIp(ip), ip);
for (const url of ['http://127.0.0.1', 'http://[::1]', 'http://localhost', 'http://169.254.169.254', 'ftp://example.com', 'http://example.com:22', 'http://2130706433'])
  await assert.rejects(check(url), url);
console.log('ok');
