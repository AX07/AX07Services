// Business details. TEMPLATE = not confirmed with the business yet.
window.SITE = {
  brand: 'Joist',
  phone: '+353 1 000 0000',
  phoneHref: 'tel:+35310000000',
  whatsapp: '35310000000', // TEMPLATE: confirm this number takes WhatsApp
  email: 'hello@example.com', // TEMPLATE: confirm
  // Indicative euro per m2 by project and finish: SAMPLE guide figures, TEMPLATE until the business gives its own.
  rates: {
    extension: { name: 'House extension', unit: [2600, 3400, 4300], size: [10, 80, 30] },
    full: { name: 'Full home renovation', unit: [1400, 1900, 2600], size: [40, 250, 100] },
    interior: { name: 'Interior renovation', unit: [700, 1100, 1700], size: [20, 200, 60] },
    kitchenbath: { name: 'Kitchen and bathroom', unit: [1500, 2300, 3400], size: [6, 40, 15] },
  },
  // How a quote splits, in per cent. SAMPLE.
  split: [['Design and planning', 8], ['Structure and shell', 30], ['Electrics, plumbing, heating', 20], ['Finishes and joinery', 30], ['Contingency, held and shown', 7], ['Handover and snagging', 5]],
};
