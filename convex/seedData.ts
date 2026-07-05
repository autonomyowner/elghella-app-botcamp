/* Seed data — ported verbatim from src/data/mock.ts arrays (minus the `id`
   field; Convex assigns `_id`). Lives under convex/ so backend functions can
   import it without reaching into the app's src/ bundle. */

export const MACHINES = [
  { fr: 'Tracteur 90 CV', ar: 'جرار 90 حصان', kind: { fr: 'Tracteur', ar: 'جرار' }, price: 9000, x: 34, y: 38, wilaya: { fr: 'Blida', ar: 'البليدة' }, dist: 4.2, owner: 'Karim B.', rating: 4.8, reviews: 34, avail: true },
  { fr: 'Moissonneuse-batteuse', ar: 'حاصدة دارسة', kind: { fr: 'Moissonneuse', ar: 'حاصدة' }, price: 24000, x: 58, y: 26, wilaya: { fr: 'Sétif', ar: 'سطيف' }, dist: 7.8, owner: 'SCA El Baraka', rating: 4.9, reviews: 58, avail: true },
  { fr: 'Semoir pneumatique', ar: 'بذّارة هوائية', kind: { fr: 'Semoir', ar: 'بذّارة' }, price: 6500, x: 46, y: 58, wilaya: { fr: 'Tiaret', ar: 'تيارت' }, dist: 12.1, owner: 'Yacine M.', rating: 4.5, reviews: 19, avail: true },
  { fr: 'Pulvérisateur 1200 L', ar: 'رشّاش 1200 ل', kind: { fr: 'Pulvérisateur', ar: 'رشّاش' }, price: 5500, x: 70, y: 52, wilaya: { fr: 'Aïn Defla', ar: 'عين الدفلى' }, dist: 9.4, owner: 'Ferme Soltani', rating: 4.6, reviews: 27, avail: false },
  { fr: 'Tracteur 75 CV + remorque', ar: 'جرار 75 حصان + مقطورة', kind: { fr: 'Tracteur', ar: 'جرار' }, price: 8000, x: 24, y: 64, wilaya: { fr: 'Médéa', ar: 'المدية' }, dist: 15.6, owner: 'Omar K.', rating: 4.4, reviews: 12, avail: true },
  { fr: 'Moissonneuse fourragère', ar: 'حاصدة أعلاف', kind: { fr: 'Moissonneuse', ar: 'حاصدة' }, price: 21000, x: 62, y: 70, wilaya: { fr: 'Bouira', ar: 'البويرة' }, dist: 18.0, owner: 'Coop Agricole', rating: 4.7, reviews: 41, avail: true },
  { fr: 'Moissonneuse', ar: 'حصادة', kind: { fr: 'Moissonneuse', ar: 'حاصدة' }, price: 5000, priceUnit: { fr: '/ heure', ar: '/ ساعة' }, x: 50, y: 50, wilaya: { fr: "M'sila", ar: 'المسيلة' }, dist: 6.0, owner: "Coop M'sila", rating: 4.7, reviews: 0, avail: true },
];
