// Ashlar construction (template: construction/ashlar). Placeholder colours.
export default {
  id: 'construction', brand: 'Ashlar Construction', contact: 'tel:+353000000',
  banner: '/templates/ashlar/assets/extension.webp',
  theme: { bg: '#1a1714', ink: '#f3eee6', card: '#26221d', accent: '#ff7a1a', accentInk: '#1a1714', font: 'system-ui,sans-serif', display: 'system-ui,sans-serif', line: 'rgba(255,255,255,.14)' },
  words: { user: 'Client', project: 'Job', stage: 'Phase', decisions: 'Variations and choices', approve: 'Approve', files: 'Documents', fileOne: 'Document', updates: 'Site diary', updateOne: 'site diary entry', payments: 'Milestone payments' },
  cards: ['decide', 'files', 'updates', 'pay'],
  liveFrom: 3, wonFrom: 3,
  stages: [
    { n: 'Enquiry' }, { n: 'Site visit' }, { n: 'Quote' },
    { n: 'Pre-start', next: 'Permits, materials and the programme are being locked in. Start date confirmed once the deposit clears.' },
    { n: 'On site', next: 'Work is under way. A diary entry with photos is posted after every site day.' },
    { n: 'Snagging', next: 'Walk the job with us and add anything you want put right.' },
    { n: 'Closed', next: 'Done. Certificates and guarantees are in Documents.' }
  ],
  sample: [
    { client: 'Paul Keane', title: 'Two-storey extension, Naas', value: 126000, stage: 4, created: 50,
      decisions: [{ t: 'Variation 2: underfloor heating in the extension', note: 'Adds €3,850 and two days.' }],
      files: [{ name: 'Programme', ver: 3, status: 'issued' }, { name: 'Variation 1: steel beam change', ver: 1, status: 'approved' }],
      updates: [{ ago: 1, text: 'Roof trusses craned on. Weather tight by Friday.', photos: 3 }, { ago: 6, text: 'First floor slab poured and curing.', photos: 2 }, { ago: 15, text: 'Foundations signed off by the engineer.', photos: 1 }],
      pay: [{ label: 'Milestone 3: roof on', amt: 24000, status: 'due' }, { label: 'Milestone 2: first floor', amt: 24000, status: 'paid' }],
      msgs: [{ from: 'client', ago: 2, text: 'Can we see the window delivery date?' }] },
    { client: 'Sinead Moore', title: 'Garage conversion, Lucan', value: 41000, stage: 3, created: 20, pay: [{ label: 'Deposit', amt: 8200, status: 'due' }], files: [{ name: 'Quote and scope', ver: 2, status: 'approved' }] },
    { client: 'Mick Daly', title: 'Boundary wall, Swords', value: 9800, stage: 2, created: 8, msgs: [] },
    { client: 'Rita Flynn', title: 'New build enquiry, Kildare', value: 0, stage: 0, created: 0, msgs: [{ from: 'client', ago: 0, text: 'We own a site and want a price for a 4-bed.' }] }
  ]
};
