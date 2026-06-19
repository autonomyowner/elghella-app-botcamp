/* Single source of truth for wilaya FR/AR names + map coordinates.
   Seed data and the Sell-form wilaya picker both read from here, so a
   user-posted listing carries the same bilingual + coord data as seeded ones. */
import { WILAYA_COORDS } from './mock';

export interface Wilaya { fr: string; ar: string; coord: [number, number]; }

// FR (matches WILAYA_COORDS keys) -> Arabic name.
const AR: Record<string, string> = {
  Mostaganem: 'مستغانم', Biskra: 'بسكرة', Tipaza: 'تيبازة', Sétif: 'سطيف',
  Relizane: 'غليزان', Adrar: 'أدرار', Blida: 'البليدة', Mascara: 'معسكر',
  Tiaret: 'تيارت', 'Aïn Defla': 'عين الدفلى', Médéa: 'المدية', Bouira: 'البويرة',
  Boumerdès: 'بومرداس', Alger: 'الجزائر', 'Tizi Ouzou': 'تيزي وزو',
  "M'sila": 'المسيلة',
};

/* Launch zones — only these wilayas are enabled at the first stage. Others are
   shown but grayed out. Keep as FR keys (the canonical ids). */
export const LAUNCH_WILAYAS = ['Bouira', "M'sila", 'Sétif'];

export const isLaunchWilaya = (fr: string): boolean => LAUNCH_WILAYAS.includes(fr);

export const WILAYAS: Wilaya[] = Object.keys(WILAYA_COORDS).map((fr) => ({
  fr,
  ar: AR[fr] ?? fr,
  coord: WILAYA_COORDS[fr],
}));

export const wilayaByFr = (fr: string): Wilaya | undefined =>
  WILAYAS.find((w) => w.fr === fr);
