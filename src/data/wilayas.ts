/* Single source of truth for wilaya FR/AR names + map coordinates.
   Seed data and the Sell-form wilaya picker both read from here, so a
   user-posted listing carries the same bilingual + coord data as seeded ones. */
import { WILAYA_COORDS } from './mock';

export interface Wilaya { fr: string; ar: string; coord: [number, number]; }

// FR (matches WILAYA_COORDS keys) -> Arabic name, for all 58 wilayas, in
// official code order (01–58).
const AR: Record<string, string> = {
  Adrar: 'أدرار', Chlef: 'الشلف', Laghouat: 'الأغواط', 'Oum El Bouaghi': 'أم البواقي',
  Batna: 'باتنة', Béjaïa: 'بجاية', Biskra: 'بسكرة', Béchar: 'بشار', Blida: 'البليدة',
  Bouira: 'البويرة', Tamanrasset: 'تمنراست', Tébessa: 'تبسة', Tlemcen: 'تلمسان',
  Tiaret: 'تيارت', 'Tizi Ouzou': 'تيزي وزو', Alger: 'الجزائر', Djelfa: 'الجلفة',
  Jijel: 'جيجل', Sétif: 'سطيف', Saïda: 'سعيدة', Skikda: 'سكيكدة',
  'Sidi Bel Abbès': 'سيدي بلعباس', Annaba: 'عنابة', Guelma: 'قالمة',
  Constantine: 'قسنطينة', Médéa: 'المدية', Mostaganem: 'مستغانم', "M'sila": 'المسيلة',
  Mascara: 'معسكر', Ouargla: 'ورقلة', Oran: 'وهران', 'El Bayadh': 'البيض',
  Illizi: 'إليزي', 'Bordj Bou Arréridj': 'برج بوعريريج', Boumerdès: 'بومرداس',
  'El Tarf': 'الطارف', Tindouf: 'تندوف', Tissemsilt: 'تيسمسيلت', 'El Oued': 'الوادي',
  Khenchela: 'خنشلة', 'Souk Ahras': 'سوق أهراس', Tipaza: 'تيبازة', Mila: 'ميلة',
  'Aïn Defla': 'عين الدفلى', Naâma: 'النعامة', 'Aïn Témouchent': 'عين تموشنت',
  Ghardaïa: 'غرداية', Relizane: 'غليزان', "El M'Ghair": 'المغير', 'El Meniaa': 'المنيعة',
  'Ouled Djellal': 'أولاد جلال', 'Bordj Badji Mokhtar': 'برج باجي مختار',
  'Béni Abbès': 'بني عباس', Timimoun: 'تيميمون', Touggourt: 'تقرت', Djanet: 'جانت',
  'In Salah': 'عين صالح', 'In Guezzam': 'عين قزام',
};

/* Default wilaya pre-selected in the auth / listing forms. Capital is a neutral
   choice; users can change it freely — all 58 wilayas are open. */
export const DEFAULT_WILAYA = 'Alger';

export const WILAYAS: Wilaya[] = Object.keys(WILAYA_COORDS).map((fr) => ({
  fr,
  ar: AR[fr] ?? fr,
  coord: WILAYA_COORDS[fr],
}));

export const wilayaByFr = (fr: string): Wilaya | undefined =>
  WILAYAS.find((w) => w.fr === fr);
