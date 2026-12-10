/** Words a visitor might type for each trade (en, es, pt), keyed by its page or template slug. */
export const NICHE_WORDS: Record<string, string> = {
  dentist: 'dentist dental teeth orthodontist dentista dientes dentes',
  'real-estate': 'estate agent property realtor inmobiliaria imobiliaria casas',
  'hair-salon': 'hair nails salon barber beauty peluqueria barberia cabeleireiro barbearia unhas manicura',
  photographer: 'photo photography photographer fotografo fotografia',
  'car-rental': 'car hire rental luxury coche alquiler carro aluguer',
  'personal-trainer': 'personal trainer gym fitness coach entrenador gimnasio ginasio',
  'holiday-rental': 'short stays holiday rental airbnb villa guesthouse hotel alojamiento alojamento',
  architects: 'architect architecture arquitecto arquiteto',
  builders: 'builder construction constructor construtor obras',
  physiotherapy: 'physio physiotherapy sports massage fisio fisioterapia',
  'wedding-planner': 'wedding planner events bodas casamentos',
  vet: 'vet veterinary pet animal veterinario',
  'yacht-rental': 'yacht boat charter sailing barco iate',
  jeweller: 'jeweller jewellery jewelry rings joyeria joalharia',
  renovation: 'renovation extension carpenter home improvement reformas remodelacao',
};

const words = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** How well what the visitor typed fits a trade's words; 0 is no match. */
export function score(query: string, haystack: string): number {
  const q = words(query), h = words(haystack);
  if (!q.length) return 1;
  // a half-typed word counts ("den"), and so does a plural or longer form ("dentists"); short filler like "in" never does
  return q.filter((w) => h.some((x) => (w.length >= 3 || q.length === 1) && (x.startsWith(w) || (x.length >= 4 && w.startsWith(x))))).length;
}
