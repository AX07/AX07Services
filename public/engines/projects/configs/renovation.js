// Joist renovations and extensions (template: renovation/joist). Sample data.
export default {
  id: 'renovation', brand: 'Joist', contact: 'tel:+353000000',
  banner: '/templates/joist/assets/after.webp',
  theme: { bg: '#f4f1ea', ink: '#1b1a17', card: '#ffffff', accent: '#2f5d50', accentInk: '#ffffff', font: 'system-ui,sans-serif', display: 'system-ui,sans-serif' },
  words: { user: 'Client', project: 'Job', stage: 'Phase', decisions: 'Choices waiting on you', approve: 'Approve', files: 'Plans and quotes', fileOne: 'Document', updates: 'Site diary', updateOne: 'site diary entry', payments: 'Stage payments' },
  cards: ['decide', 'files', 'updates', 'pay'],
  liveFrom: 3, wonFrom: 3,
  stages: [
    { n: 'Enquiry' }, { n: 'Home visit' }, { n: 'Quote' },
    { n: 'Pre-start', next: 'Materials are ordered and your start date is booked.' },
    { n: 'On site', next: 'Work is under way. Photos are posted after each visit.' },
    { n: 'Finishing', next: 'Walk through it with us and list anything to put right.' },
    { n: 'Done', next: 'Finished. Guarantees are in Plans and quotes.' }
  ],
  sample: [
    { client: 'Niamh and Rob Kelly', title: 'Kitchen extension, Skerries', value: 68000, stage: 4, created: 45,
      decisions: [{ t: 'Worktop: quartz or oak', note: 'Needed by Friday to keep the fitting date.' }],
      files: [{ name: 'Floor plan', ver: 2, status: 'approved' }, { name: 'Change: extra roof light', ver: 1, status: 'review' }],
      updates: [{ ago: 2, text: 'Roof on and the opening made through to the old kitchen.', photos: 3 }, { ago: 12, text: 'Foundations poured.', photos: 1 }],
      pay: [{ label: 'Stage 3: roof on', amt: 17000, status: 'due' }, { label: 'Deposit', amt: 6800, status: 'paid' }],
      msgs: [{ from: 'client', ago: 1, text: 'Can the electrician add a socket by the island?' }] },
    { client: 'Dermot Hayes', title: 'Bathroom refit, Rush', value: 14500, stage: 3, created: 18, pay: [{ label: 'Deposit', amt: 2900, status: 'due' }] },
    { client: 'Ana Costa', title: 'Attic room, Balbriggan', value: 32000, stage: 2, created: 7 },
    { client: 'Sean Murphy', title: 'Rear extension enquiry', value: 0, stage: 0, created: 0, msgs: [{ from: 'client', ago: 0, text: 'We would like to open up the back of the house. Can you call?' }] }
  ]
};
