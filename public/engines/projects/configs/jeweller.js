// Halo jeweller (template: jeweller/halo): bespoke pieces and repairs. Placeholder colours.
export default {
  id: 'jeweller', brand: 'Halo', contact: 'mailto:atelier@example.com',
  banner: '/templates/halo/assets/hero.webp',
  theme: { bg: '#0d0c0b', ink: '#f2ead8', card: '#1a1816', accent: '#d9b46a', accentInk: '#0d0c0b', font: 'system-ui,sans-serif', display: 'Georgia,serif', line: 'rgba(255,255,255,.14)' },
  words: { user: 'Client', project: 'Piece', stage: 'Step', decisions: 'To decide', approve: 'I approve', files: 'Designs', fileOne: 'Design', updates: 'From the workshop', updateOne: 'workshop note', payments: 'Payments' },
  cards: ['decide', 'files', 'updates', 'pay'],
  liveFrom: 2, wonFrom: 3,
  stages: [
    { n: 'Enquiry' }, { n: 'Consultation' },
    { n: 'Design', next: 'We are drawing your piece and building the 3D model. You will see it here first.' },
    { n: 'Approval', next: 'Look closely, ask anything. Nothing is cast until you say yes.' },
    { n: 'Making', next: 'In the workshop: wax, casting, stone setting, polishing. Photos at every step.' },
    { n: 'Collection', next: 'Your piece is ready. Book a time to collect it, or we deliver insured.' }
  ],
  sample: [
    { client: 'Elena Ruiz', title: 'Engagement ring, oval sapphire', value: 4200, stage: 3, created: 25,
      decisions: [{ t: 'Final ring size', note: 'We measured an N. Confirm or tell us to adjust.' }],
      files: [{ name: '3D render, front and side', ver: 3, status: 'review' }, { name: 'First sketch', ver: 1, status: 'approved' }],
      updates: [{ ago: 3, text: 'Stone chosen: 1.4 ct oval sapphire, certificate attached.', photos: 2 }],
      pay: [{ label: '50% deposit', amt: 2100, status: 'paid' }, { label: 'Balance on collection', amt: 2100, status: 'due' }],
      msgs: [{ from: 'client', ago: 1, text: 'Could the band be slightly thinner?' }] },
    { client: 'James Carroll', title: 'Wedding bands, matching pair', value: 1850, stage: 4, created: 40, updates: [{ ago: 2, text: 'Casting done, now in finishing.', photos: 3 }], pay: [{ label: '50% deposit', amt: 925, status: 'paid' }] },
    { client: 'Marta Silva', title: 'Re-set grandmother’s pearl', value: 650, stage: 1, created: 6 },
    { client: 'Owen Price', title: 'Pendant enquiry', value: 0, stage: 0, created: 0, msgs: [{ from: 'client', ago: 0, text: 'I would like a pendant made from my late father’s cufflinks.' }] }
  ]
};
