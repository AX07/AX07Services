// Hollis Reid (template: architect/hollis-reid). Colours are placeholders from the plan page, not the template's real tokens.
export default {
  id: 'architect', brand: 'Hollis Reid Architects', contact: 'mailto:studio@example.com',
  banner: '/templates/hollis-reid/assets/house.webp',
  theme: { bg: '#f1f0ec', ink: '#171717', card: '#ffffff', accent: '#2d5bff', accentInk: '#ffffff', font: 'system-ui,sans-serif', display: 'Georgia,serif' },
  words: { user: 'Client', project: 'Project', stage: 'Stage', decisions: 'Decisions waiting on you', approve: 'Approve', files: 'Drawings', fileOne: 'Drawing', updates: 'Project notes', updateOne: 'project note', payments: 'Invoices' },
  cards: ['decide', 'files', 'updates', 'pay'],
  liveFrom: 3, wonFrom: 3,
  stages: [
    { n: 'Enquiry' }, { n: 'Brief' }, { n: 'Fee proposal' },
    { n: 'Concept', next: 'We are drawing options for you to react to. Expect them within two weeks.' },
    { n: 'Planning', next: 'The application is with the council. We chase weekly and tell you the moment it moves.' },
    { n: 'Technical', next: 'Detailed drawings for the builder, and the specification you will price from.' },
    { n: 'On site', next: 'We visit fortnightly and answer the builder’s questions so you do not have to.' },
    { n: 'Handover', next: 'Final check, certificates and the keys.' }
  ],
  sample: [
    { client: 'Mary Doyle', title: 'Rowan House extension', value: 48000, stage: 4, created: 60,
      decisions: [{ t: 'Choose the facade finish', note: 'Option B (timber) keeps within the planning guidance.' }],
      files: [{ name: 'Ground floor plan', ver: 4, status: 'review' }, { name: 'Site plan', ver: 2, status: 'approved' }],
      updates: [{ ago: 2, text: 'Application validated by the council. Decision date is 14 weeks from validation.' }, { ago: 20, text: 'Concept approved. Moving to the planning drawings.' }],
      pay: [{ label: 'Planning stage invoice', amt: 3200, status: 'due' }, { label: 'Concept stage invoice', amt: 2400, status: 'paid' }],
      msgs: [{ from: 'client', ago: 1, text: 'Can the kitchen island move 30 cm to the left?' }] },
    { client: 'Tom Hill', title: 'Hill barn conversion', value: 92000, stage: 3, created: 30,
      decisions: [{ t: 'Confirm the roof light positions' }],
      files: [{ name: 'Concept options A to C', ver: 1, status: 'review' }],
      updates: [{ ago: 5, text: 'Three concept options sent. Please pick one to develop.' }],
      pay: [{ label: 'Concept stage invoice', amt: 4600, status: 'paid' }], msgs: [] },
    { client: 'Aoife Byrne', title: 'Garden room, Terenure', value: 18000, stage: 2, created: 9, pay: [{ label: 'Fee proposal deposit', amt: 600, status: 'due' }] },
    { client: 'Ciaran Walsh', title: 'Attic conversion, Rathmines', value: 35000, stage: 0, created: 1, msgs: [{ from: 'client', ago: 0, text: 'Hi, we want a dormer and an en suite. Can we talk this week?' }] }
  ]
};
