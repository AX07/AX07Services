// Mares wedding planner (template: wedding-planner/mares). Sample data.
export default {
  id: 'wedding', brand: 'Mares Weddings', contact: 'mailto:hello@example.com',
  banner: '/templates/mares/assets/ceremony.webp',
  theme: { bg: '#fbf7f2', ink: '#24201d', card: '#ffffff', accent: '#9c5b4a', accentInk: '#ffffff', font: 'system-ui,sans-serif', display: 'Georgia,serif' },
  words: { user: 'Couple', project: 'Wedding', stage: 'Step', decisions: 'To decide', approve: 'Yes, book it', files: 'Plans and contracts', fileOne: 'Document', updates: 'From your planner', updateOne: 'planner note', payments: 'Payments' },
  cards: ['decide', 'files', 'updates', 'pay'],
  liveFrom: 2, wonFrom: 2,
  stages: [
    { n: 'Enquiry' }, { n: 'First meeting' },
    { n: 'Venue', next: 'We are shortlisting venues and holding your date.' },
    { n: 'Suppliers', next: 'Food, flowers, music and photos are being booked. Say yes or no to each one here.' },
    { n: 'Final month', next: 'Timings, seating and final numbers. We confirm every supplier.' },
    { n: 'The day', next: 'We run the day. You enjoy it.' }
  ],
  sample: [
    { client: 'Claire and Tom', title: 'Algarve wedding, June', value: 24500, stage: 3, created: 90,
      decisions: [{ t: 'Florist: wild and loose, or white and structured', note: 'Both quotes are in Plans and contracts.' }, { t: 'Add a late-night food stall', note: 'Adds €640.' }],
      files: [{ name: 'Day plan', ver: 2, status: 'review' }, { name: 'Venue contract', ver: 1, status: 'approved' }],
      updates: [{ ago: 3, text: 'Caterer tasting booked for the 14th.', photos: 2 }],
      pay: [{ label: 'Supplier deposits', amt: 3800, status: 'due' }, { label: 'Planning fee, first half', amt: 1600, status: 'paid' }],
      msgs: [{ from: 'client', ago: 1, text: 'Our numbers went up to 86. Is the terrace still big enough?' }] },
    { client: 'Maya and Chris', title: 'Quinta wedding, September', value: 19000, stage: 2, created: 30 },
    { client: 'Julie and Sam', title: 'Beach ceremony, May', value: 9000, stage: 1, created: 8 },
    { client: 'Rita and João', title: 'New enquiry', value: 0, stage: 0, created: 0, msgs: [{ from: 'client', ago: 0, text: 'Do you have any Saturdays in October next year?' }] }
  ]
};
