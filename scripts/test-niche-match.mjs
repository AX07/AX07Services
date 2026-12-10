// node scripts/test-niche-match.mjs
import assert from 'node:assert/strict';
import { NICHE_WORDS, score } from '../src/lib/niche-match.ts';

const best = (q) => Object.entries(NICHE_WORDS).map(([k, w]) => [score(q, w), k]).filter(([s]) => s).sort((a, b) => b[0] - a[0])[0]?.[1];
for (const [q, want] of [['den', 'dentist'], ['Dentists in Cork', 'dentist'], ['peluquería', 'hair-salon'], ['car hire', 'car-rental'], ['gym', 'personal-trainer'], ['veterinary clinic', 'vet'], ['plumber', undefined], ['bakery', undefined]])
  assert.equal(best(q), want, q);
console.log('ok');
