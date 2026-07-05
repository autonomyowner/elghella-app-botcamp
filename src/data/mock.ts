/* Elghella — mock data. Ported verbatim from data.jsx (same listings). */
import type { Lang } from '../i18n/strings';

export interface Loc { fr: string; ar: string; }
export interface Kind { id: string; fr: string; ar: string; }
export interface Machine {
  id: string; fr: string; ar: string; kind: Loc; price: number; x: number; y: number;
  wilaya: Loc; dist: number; owner: string; rating: number; reviews: number; avail: boolean;
  priceUnit?: Loc; // optional billing unit; defaults to per-day when absent
}
export type RentItem = Machine;

/* helper to read the localized field of any { fr, ar } record */
export const loc = (o: Loc | RentItem, lang: Lang): string =>
  (o as Record<Lang, string>)[lang];

// machinery rentals — x/y are % positions on the stylized map
export const MACHINES: Machine[] = [
  { id: 'm1', fr: 'Tracteur 90 CV', ar: 'جرار 90 حصان', kind: { fr: 'Tracteur', ar: 'جرار' }, price: 9000, x: 34, y: 38, wilaya: { fr: 'Blida', ar: 'البليدة' }, dist: 4.2, owner: 'Karim B.', rating: 4.8, reviews: 34, avail: true },
  { id: 'm2', fr: 'Moissonneuse-batteuse', ar: 'حاصدة دارسة', kind: { fr: 'Moissonneuse', ar: 'حاصدة' }, price: 24000, x: 58, y: 26, wilaya: { fr: 'Sétif', ar: 'سطيف' }, dist: 7.8, owner: 'SCA El Baraka', rating: 4.9, reviews: 58, avail: true },
  { id: 'm3', fr: 'Semoir pneumatique', ar: 'بذّارة هوائية', kind: { fr: 'Semoir', ar: 'بذّارة' }, price: 6500, x: 46, y: 58, wilaya: { fr: 'Tiaret', ar: 'تيارت' }, dist: 12.1, owner: 'Yacine M.', rating: 4.5, reviews: 19, avail: true },
  { id: 'm4', fr: 'Pulvérisateur 1200 L', ar: 'رشّاش 1200 ل', kind: { fr: 'Pulvérisateur', ar: 'رشّاش' }, price: 5500, x: 70, y: 52, wilaya: { fr: 'Aïn Defla', ar: 'عين الدفلى' }, dist: 9.4, owner: 'Ferme Soltani', rating: 4.6, reviews: 27, avail: false },
  { id: 'm5', fr: 'Tracteur 75 CV + remorque', ar: 'جرار 75 حصان + مقطورة', kind: { fr: 'Tracteur', ar: 'جرار' }, price: 8000, x: 24, y: 64, wilaya: { fr: 'Médéa', ar: 'المدية' }, dist: 15.6, owner: 'Omar K.', rating: 4.4, reviews: 12, avail: true },
  { id: 'm6', fr: 'Moissonneuse fourragère', ar: 'حاصدة أعلاف', kind: { fr: 'Moissonneuse', ar: 'حاصدة' }, price: 21000, x: 62, y: 70, wilaya: { fr: 'Bouira', ar: 'البويرة' }, dist: 18.0, owner: 'Coop Agricole', rating: 4.7, reviews: 41, avail: true },
  { id: 'm7', fr: 'Moissonneuse', ar: 'حصادة', kind: { fr: 'Moissonneuse', ar: 'حاصدة' }, price: 5000, priceUnit: { fr: '/ heure', ar: '/ ساعة' }, x: 50, y: 50, wilaya: { fr: "M'sila", ar: 'المسيلة' }, dist: 6.0, owner: "Coop M'sila", rating: 4.7, reviews: 0, avail: true },
];

export const MACHINE_KINDS: Kind[] = [
  { id: 'all', fr: 'Tout', ar: 'الكل' },
  { id: 'Tracteur', fr: 'Tracteurs', ar: 'جرارات' },
  { id: 'Moissonneuse', fr: 'Moissonneuses', ar: 'حاصدات' },
  { id: 'Semoir', fr: 'Semoirs', ar: 'بذّارات' },
  { id: 'Pulvérisateur', fr: 'Pulvérisateurs', ar: 'رشّاشات' },
];

/* "84 000 DA" — manual grouping (avoids Hermes Intl/toLocaleString quirks) */
export const fmtDZD = (n: number): string =>
  n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' DA';

/* Approximate wilaya centroids [lng, lat] for all 58 Algerian wilayas, ordered
   by official wilaya code (01–58). Used for map markers + listing coords. */
export const WILAYA_COORDS: Record<string, [number, number]> = {
  Adrar: [-0.294, 27.874],
  Chlef: [1.534, 36.155],
  Laghouat: [2.889, 33.8],
  'Oum El Bouaghi': [7.115, 35.879],
  Batna: [6.174, 35.555],
  Béjaïa: [5.058, 36.75],
  Biskra: [5.728, 34.85],
  Béchar: [-2.217, 31.617],
  Blida: [2.83, 36.47],
  Bouira: [3.902, 36.374],
  Tamanrasset: [5.51, 22.785],
  Tébessa: [8.124, 35.404],
  Tlemcen: [-1.315, 34.878],
  Tiaret: [1.321, 35.371],
  'Tizi Ouzou': [4.049, 36.717],
  Alger: [3.059, 36.754],
  Djelfa: [3.25, 34.67],
  Jijel: [5.766, 36.798],
  Sétif: [5.408, 36.19],
  Saïda: [0.149, 34.833],
  Skikda: [6.909, 36.879],
  'Sidi Bel Abbès': [-0.631, 35.187],
  Annaba: [7.766, 36.9],
  Guelma: [7.427, 36.462],
  Constantine: [6.614, 36.365],
  Médéa: [2.753, 36.264],
  Mostaganem: [0.089, 35.931],
  "M'sila": [4.545, 35.705],
  Mascara: [0.14, 35.396],
  Ouargla: [5.334, 31.954],
  Oran: [-0.631, 35.698],
  'El Bayadh': [1.017, 33.682],
  Illizi: [8.47, 26.483],
  'Bordj Bou Arréridj': [4.748, 36.069],
  Boumerdès: [3.477, 36.766],
  'El Tarf': [8.308, 36.76],
  Tindouf: [-8.133, 27.671],
  Tissemsilt: [1.807, 35.371],
  'El Oued': [7.114, 33.5],
  Khenchela: [7.144, 35.431],
  'Souk Ahras': [7.942, 36.286],
  Tipaza: [2.448, 36.589],
  Mila: [6.264, 36.45],
  'Aïn Defla': [1.968, 36.265],
  Naâma: [-0.319, 33.266],
  'Aïn Témouchent': [-1.14, 35.298],
  Ghardaïa: [3.674, 32.491],
  Relizane: [0.556, 35.737],
  "El M'Ghair": [6.15, 33.7],
  'El Meniaa': [0.45, 30.58],
  'Ouled Djellal': [5.08, 34.41],
  'Bordj Badji Mokhtar': [5.47, 19.87],
  'Béni Abbès': [-2.2, 31.85],
  Timimoun: [0.24, 29.26],
  Touggourt: [6.04, 33.11],
  Djanet: [9.48, 24.55],
  'In Salah': [2.47, 27.19],
  'In Guezzam': [5.74, 19.56],
};

/* [lng, lat] for a rent item — wilaya centroid offset by a small jitter
   derived from the prototype's x/y so co-located items don't overlap. */
export const itemCoord = (item: RentItem): [number, number] => {
  const base = WILAYA_COORDS[item.wilaya.fr] ?? [2.9, 36.5];
  return [base[0] + (item.x - 50) / 150, base[1] - (item.y - 50) / 150];
};
