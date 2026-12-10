import { t } from '../i18n';
export const WHATSAPP_NUMBER = '353894419127';

export const whatsappLink = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t(message))}`;

export const DEFAULT_WHATSAPP_MESSAGE = "Hi Alex, I'd like my free 48-hour website preview. My business is: ";

export const processSteps = [
  {
    step: '01',
    title: 'Tell us about your business',
    body: 'A 15-minute WhatsApp chat. Who your customers are, how they find you, what makes you different. That’s the brief.',
    meta: 'Day 0',
    points: ['Your name, logo, photos and reviews come from what is already public', 'No forms, no deposit, no card'],
  },
  {
    step: '02',
    title: 'We build your preview',
    body: 'Real design, real copy, real code. Not a mock-up. A private link that works on your phone within 48 hours.',
    meta: 'Within 48h',
    points: ['Every page, menu and button works', 'Bookings reach your WhatsApp or the form you use now'],
  },
  {
    step: '03',
    title: 'Approve it, and it’s live',
    body: 'We connect your domain, hosting and analytics. Then we keep it fast, secure and up to date while you run the business.',
    meta: 'Launch day',
    points: ['Not right for you? You owe nothing and we delete it'],
  },
] as const;

/** A portfolio site shown full screen on ax07.dev, under the "Built by ax07" bar */
export const workPath = (id: string) => `/demo/${id}?view=work`;

const RETURN_KEY = 'ax07_work_return';
/** Where the site view's back button goes: the page (and section) the visitor opened it from */
export function rememberWorkReturn(path: string) {
  try {
    sessionStorage.setItem(RETURN_KEY, path);
  } catch {
    /* storage blocked: back falls through to /work */
  }
}
export function workReturnPath() {
  try {
    return sessionStorage.getItem(RETURN_KEY) || '/work';
  } catch {
    return '/work';
  }
}

export type ProjectCategory = 'clinics' | 'tours' | 'hospitality' | 'creative' | 'in-house';

const PROJECTS: readonly {
  id: string;
  category: ProjectCategory;
  description: string;
  shot: string;
  title: string;
  place: string;
  kind: string;
  stat: string;
  statLabel: string;
  quote: string;
  author: string;
  url: string;
}[] = [
  {
    id: 'digital-dentistry',
    category: 'clinics',
    description:
      'One site for a dental practice with two clinics: before and after cases, a 3D implant bridge that comes apart as you scroll, and an assessment request that goes straight to the clinic. In Portuguese and English.',
    shot: '/work/digital-dentistry-en',
    title: 'Miguel Reis Digital Dentistry',
    place: 'Lisbon & Monte Gordo',
    kind: 'Dental clinics',
    stat: '48h',
    statLabel: 'from public info to a working preview',
    quote: '',
    author: '',
    url: 'https://digital-dentistry-ten.vercel.app/',
  },
  {
    id: 'flyfoil',
    category: 'tours',
    description:
      'E-foil rental site with a 3D board viewer, so riders can inspect the gear before they book, and one-tap WhatsApp booking straight to the owner.',
    shot: '/work/flyfoil',
    title: 'FlyFoil Formosa',
    place: 'Cabanas de Tavira',
    kind: 'E-foil rentals',
    stat: '+40%',
    statLabel: 'direct bookings in month one',
    quote: 'The 3D board visualiser lets clients inspect our gear before they book.',
    author: 'Nuno, founder',
    url: 'https://flyfoilformosa.com/',
  },
  {
    id: 'la-kafeteria',
    category: 'hospitality',
    description:
      'A warm, fast site for a coffee and breakfast spot: the menu, photos of the space and table reservations, all built for the phone in your hand.',
    shot: '/work/la-kafeteria-en',
    title: 'La Kafeteria',
    place: 'San Pedro',
    kind: 'Coffee & breakfast',
    stat: '3.2×',
    statLabel: 'daily table reservations',
    quote: 'Guests preview our brunch space right on their iPhones before they come in.',
    author: 'Elena Rossi, managing partner',
    url: 'https://la-kafeteria.vercel.app/',
  },
  {
    id: 'cryptoax07',
    category: 'in-house',
    description:
      'Our own crypto education brand. Clear explainers and a booking flow that turns readers into 1:1 coaching sessions.',
    shot: '/work/cryptoax07-v2',
    title: 'CryptoAX07',
    place: 'In-house venture',
    kind: 'Crypto education',
    stat: '1:1',
    statLabel: 'coaching booked straight from the site',
    quote: '',
    author: '',
    url: 'https://cryptoax07.com/',
  },
  {
    id: 'altura',
    category: 'tours',
    description:
      'Booking site for a kitesurf school: lessons, rentals and downwinders reserved directly with the coaches, with no booking platform in the middle.',
    shot: '/work/altura',
    title: 'Altura Kites',
    place: 'Altura, Algarve',
    kind: 'Kitesurf school',
    stat: '65+',
    statLabel: 'rentals booked in peak season',
    quote: 'Loads in 0.6 seconds and looks like a €10,000 build.',
    author: 'Tiago Silva, operations',
    url: 'https://altura-kite-school.vercel.app/',
  },
  {
    id: 'albania',
    category: 'tours',
    description:
      'Tour operator site with 3D route previews and a WhatsApp booking concierge that connects travellers directly with local guides.',
    shot: '/work/albania-en',
    title: 'Albania Fácil',
    place: 'Tirana & Riviera',
    kind: 'Tour operator',
    stat: '3D',
    statLabel: 'route previews with WhatsApp booking',
    quote: 'The 3D route previews gave our brand instant authority.',
    author: 'Kreshnik B., founder',
    url: 'https://albania-facil.vercel.app/',
  },
  {
    id: 'vice-city',
    category: 'in-house',
    description:
      'A concept showcase for ax07.dev: a retro-neon scroll story with a night drive and a 3D model you can drag, which comes apart into the services we build.',
    shot: '/work/vice-city',
    title: 'Vice City showcase',
    place: 'In-house concept',
    kind: '3D scroll story',
    stat: '3D',
    statLabel: 'scroll story with a model you can drag',
    quote: '',
    author: '',
    url: 'https://ax07-vice-preview.vercel.app/',
  },
  {
    id: 'cipla',
    category: 'in-house',
    description:
      'A concept showcase: a company book told as a scroll. Archive photographs, a 1935 certificate that spells out the name, a gallery that slides sideways and a $1-a-day finale, built for entertainment rather than a sale.',
    shot: '/work/cipla',
    title: 'Cipla, the book',
    place: 'In-house concept',
    kind: 'Book scroll story',
    stat: '14',
    statLabel: 'chapters you read by scrolling',
    quote: '',
    author: '',
    url: 'https://ax07-cipla-preview.vercel.app/',
  },
  {
    id: 'la-pantera-rosa',
    category: 'clinics',
    description:
      'A website preview for a vet clinic in Estepona. A follow-spot opens the page in the dark, a trail of paw prints walks you through the first visit, and visitors switch between English and Spanish.',
    shot: '/work/la-pantera-rosa-en',
    title: 'La Pantera Rosa',
    place: 'Estepona',
    kind: 'Vet clinic preview',
    stat: '2',
    statLabel: 'languages, English and Spanish',
    quote: '',
    author: '',
    url: 'https://la-pantera-rosa.vercel.app/',
  },
  {
    id: 'glowideo-ai',
    category: 'creative',
    description:
      'A website preview for an AI music-video studio in Portugal. The page is a video-editor timeline: scrolling moves the playhead, the waveform pulses on a beat, and the studio’s own clips play in the tracks.',
    shot: '/work/glowideo-ai',
    title: 'Glowideo.ai',
    place: 'Portugal & Cabo Verde',
    kind: 'AI video studio preview',
    stat: '72h',
    statLabel: 'promised delivery for every music video',
    quote: '',
    author: '',
    url: 'https://glowideo-ai.vercel.app/',
  },
  {
    id: 'vision-publicidade',
    category: 'creative',
    description:
      'A website preview for a printing and advertising shop in Portugal. Visitors pick a T-shirt, hoodie, car or van, drop on a logo, text and decals, and send the finished proof to the shop.',
    shot: '/work/vision-publicidade',
    title: 'Vision Publicidade',
    place: 'Portugal',
    kind: 'Custom printing preview',
    stat: '6',
    statLabel: 'products you can design on screen',
    quote: '',
    author: '',
    url: 'https://vision-publicidade.vercel.app/',
  },
  {
    id: 'studio-gabriele-alves',
    category: 'hospitality',
    description:
      'A website preview for a beauty salon in Tavira. Polish strokes paint her nail photos as you scroll, and booking runs service, professional, time and a 50% deposit. In Portuguese, English and Spanish.',
    shot: '/work/studio-gabriele-alves',
    title: 'Studio Gabriele Alves',
    place: 'Tavira',
    kind: 'Beauty salon preview',
    stat: '3',
    statLabel: 'languages, Portuguese, English and Spanish',
    quote: '',
    author: '',
    url: 'https://studio-gabriele-alves.vercel.app/',
  },
];

// Translated here because tiles join these into longer strings
// Getters, so each read is in the current language
export const projects = PROJECTS.map((p) => ({
  ...p,
  get title() { return t(p.title); },
  get kind() { return t(p.kind); },
  get place() { return t(p.place); },
  get stat() { return t(p.stat); },
  get statLabel() { return t(p.statLabel); },
}));

export const plans = [
  {
    id: 'own',
    name: 'Own it outright',
    price: '€740',
    was: '€1,270',
    cadence: 'one-time build',
    extra: 'First year of hosting, sign-in, database and certificates included. Then €47/month to stay on our hosting, or host it yourself.',
    pitch: 'For businesses that want the code in their hands from day one.',
    features: [
      'Custom design and build, from a blank page',
      'Sub-second mobile performance guarantee',
      'Booking inbox for your team and a user dashboard for every client',
      'Cookie-free, GDPR-compliant analytics',
      'One year of hosting, sign-in, database and SSL certificates',
      'Full code handover: host it anywhere you like',
    ],
    cta: 'Choose one-time',
    message: "Hi Alex, I'm interested in the one-time build (€740).",
    featured: false,
  },
  {
    id: 'partner',
    name: 'Partnership',
    price: '€67',
    was: '€174',
    cadence: 'a month',
    extra: '€0 upfront. Cancel any time and the site comes down. After 12 months the code is yours: €47/month on our hosting, or host it yourself.',
    pitch: 'Everything included, nothing to pay before launch. We host it, run it and keep improving it.',
    features: [
      'Everything in the one-time build',
      'Unlimited content, price and menu updates',
      'Quarterly speed and conversion reviews',
      'Priority line to the developer who built it',
      'Hosting, security and global CDN included',
      'Own the code after 12 months (cancel earlier and the site comes down)',
    ],
    cta: 'Start with €0 upfront',
    message: "Hi Alex, I'd like to start the €67/month partnership with €0 upfront.",
    featured: true,
  },
] as const;

export interface Faq {
  q: string;
  a: string;
  /** Optional follow-on paragraphs, each with a bold lead-in */
  parts?: readonly { lead: string; text: string }[];
}

export const faqs: readonly Faq[] = [
  {
    q: 'Is the preview really free?',
    a: 'Yes. We build a working version of your site in 48 hours at our own risk. If it isn’t right for you, you owe nothing and we delete it.',
  },
  {
    q: 'Do I own my website and domain?',
    a: 'Yes, 100%. Your custom domain is yours from day one, and the website code and design assets are yours under both plans. Here is how ownership works under each option:',
    parts: [
      {
        lead: 'One-time build (€740):',
        text: 'You pay €740 once and own full rights to the site code immediately. Your first year of hosting, sign-in, database and certificates is included. After that, keep our €47/mo management plan, or take the full source code and host it on your own servers. No hidden transfer fees or penalties. If you stop paying for hosting and don’t move it, the site goes offline.',
      },
      {
        lead: 'Monthly Partnership (€67/mo):',
        text: 'Zero upfront and all-inclusive: the full cost is spread into manageable monthly payments over 12 months. During that time we fully host, update and manage the site for you. Once your 12-month partnership is fulfilled, full code ownership transfers to you, and you can move to our light maintenance plan (€47/mo) or export your site files to host them yourself. If you cancel before then, the site comes down. After the 12 months, if you stop paying and don’t host it yourself, it goes offline.',
      },
    ],
  },
  {
    q: 'What do the monthly plans include?',
    a: 'The one-time build includes its first year of high-speed Vercel global edge hosting, sign-in, database, automatic SSL certificates and 24/7 uptime monitoring; from year two that is €47/mo. The Monthly Partnership (€67/mo, €0 upfront) includes all of that plus unlimited monthly content updates, quarterly conversion audits and direct priority access to your developer.',
  },
  {
    q: 'I don’t have photos or copy. Is that a problem?',
    a: 'No. We write the copy with you on WhatsApp and source or shoot imagery that fits your brand. Most clients send us a few phone photos and a voice note.',
  },
  {
    q: 'How do bookings and enquiries work?',
    a: 'A tap on your site opens WhatsApp (or a short form) with the service already chosen. Every request lands in one booking inbox for your team, and each client gets their own user dashboard with their forms and appointment details.',
  },
  {
    q: 'Can I change things after launch?',
    a: 'Partnership clients get unlimited updates: prices, menus, photos, opening hours. One-time clients can book changes whenever they need them.',
  },
];
