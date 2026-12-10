/** The live demos behind each business page: ax07.dev/demo/<key> frames the website, CRM or customer page. */
import sites from './showcase-sites.json';

const local = typeof window !== 'undefined' && window.location.hostname === 'localhost';

type Demo = { title: string; url: string; back: string };

// key, name, business page, website, portal settings id, local port, customer page, token
const BUSINESSES = [
  ['longstrand', 'Longstrand Vets', '/vet', '/templates/longstrand', 'longstrand-vets', 4210, 'owner', 'longstrand-vets-demo-biscuit-owner-page-0001'],
  ['harbour', 'Harbour Dental', '/dentist', '/templates/harbour-dental', 'harbour', 4211, 'patient', 'harbour-dental-demo-customer-page-0000000000'],
  ['tidewell', 'Tidewell Physio', '/physiotherapy', '/templates/tidewell', 'tidewell-physio', 4212, 'patient', 'tidewell-physio-demo-customer-page-000000000'],
  ['opal', 'Opal', '/hair-salon', '/templates/opal', 'opal-salon', 4213, 'client', 'opal-salon-demo-customer-page-00000000000000'],
  ['adair', 'Adair', '/personal-trainer', '/templates/adair', 'adair-training', 4214, 'client', 'adair-training-demo-customer-page-0000000000'],
  ['calder', 'Noor Calder', '/photographer', '/templates/calder', 'calder-photo', 4215, 'client', 'calder-photo-demo-customer-page-000000000000'],
  ['olivar', 'Casa Olivar', '/holiday-rental', '/templates/casa-olivar', 'olivar-stays', 4216, 'guest', 'olivar-stays-demo-customer-page-000000000000'],
  ['sable', 'Sable', '/car-rental', '/templates/sable', 'sable-cars', 4217, 'driver', 'sable-cars-demo-customer-page-00000000000000'],
  ['xaloc', 'Xaloc', '/yacht-rental', '/templates/xaloc', 'xaloc-charter', 4218, 'guest', 'xaloc-charter-demo-customer-page-00000000000'],
] as const;

const BUSINESS_DEMOS: Record<string, Demo> = Object.fromEntries(
  BUSINESSES.flatMap(([key, name, back, site, id, port, who, token]) => {
    // harbour-preview.vercel.app belongs to someone else, so Vercel named ours -nine
    const portal = local ? `http://localhost:${port}` : `https://${id === 'harbour' ? 'harbour-preview-nine' : `${id}-preview`}.vercel.app`;
    return [
      [key, { title: `${name}: website`, url: site, back }],
      [`${key}-crm`, { title: `${name}: CRM`, url: `${portal}/admin`, back }],
      [`${key}-${who}`, { title: `${name}: ${who} page`, url: `${portal}/p#${token}`, back }],
    ];
  }),
);

// The stage-based trades: one engine in the site itself (public/engines), sample data kept in the browser.
// key, name, business page, website, CRM, customer page, who
const ENGINE = [
  ['hollis-reid', 'Hollis Reid', '/architects', '/templates/hollis-reid', 'architect'],
  ['ashlar', 'Ashlar', '/builders', '/templates/ashlar', 'construction'],
  ['mares', 'Mares', '/wedding-planner', '/templates/mares', 'wedding'],
  ['halo', 'Halo', '/jeweller', '/templates/halo', 'jeweller'],
  ['joist', 'Joist', '/renovation', '/templates/joist', 'renovation'],
] as const;

const ENGINE_DEMOS: Record<string, Demo> = Object.fromEntries(
  [
    ...ENGINE.map(([key, name, back, site, t]) => [key, name, back, site, `/engines/projects/crm?t=${t}`, `/engines/projects/p?t=${t}#demo-${t}-0`] as const),
    ['marea', 'Marea Homes', '/real-estate', '/realestate', '/engines/estate/admin', '/engines/estate/user'] as const,
  ].flatMap(([key, name, back, site, crm, client]) => [
    [key, { title: `${name}: website`, url: site, back }],
    [`${key}-crm`, { title: `${name}: CRM`, url: crm, back }],
    [`${key}-client`, { title: `${name}: client page`, url: client, back }],
  ]),
);

/** Plus the built sites on /showcase. */
export const TEMPLATE_DEMOS: Record<string, Demo> = {
  ...BUSINESS_DEMOS,
  ...ENGINE_DEMOS,
  ...Object.fromEntries(sites.flatMap((s) => (s.url ? [[s.id, { title: `${s.name}: website`, url: s.url, back: '/showcase' }]] : []))),
};
