/* Seed data — ported verbatim from src/data/mock.ts arrays (minus the `id`
   field; Convex assigns `_id`). Lives under convex/ so backend functions can
   import it without reaching into the app's src/ bundle. */

export const SALES = [
  { cat: 'irrig', fr: 'Kit goutte-à-goutte 1 ha', ar: 'طقم ري بالتنقيط 1 هكتار', price: 84000, cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Mostaganem', ar: 'مستغانم' }, seller: 'AgriTech DZ', rating: 4.8, tone: '#1f7a52' },
  { cat: 'pump', fr: 'Pompe immergée 5.5 kW', ar: 'مضخة غاطسة 5.5 ك.و', price: 128000, cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Biskra', ar: 'بسكرة' }, seller: 'Hydro Sahara', rating: 4.6, tone: '#15705a' },
  { cat: 'green', fr: 'Serre tunnel 8×30 m', ar: 'بيت بلاستيكي 8×30 م', price: 310000, cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Tipaza', ar: 'تيبازة' }, seller: 'SerrePro', rating: 4.9, tone: '#1c8a5f' },
  { cat: 'fert', fr: 'Épandeur d’engrais 600 L', ar: 'موزّع سماد 600 ل', price: 96000, cond: { fr: 'Occasion', ar: 'مستعمل' }, wilaya: { fr: 'Sétif', ar: 'سطيف' }, seller: 'Ferme Bouira', rating: 4.4, tone: '#247a4e' },
  { cat: 'irrig', fr: 'Enrouleur d’irrigation 50 m', ar: 'بكرة ري 50 م', price: 240000, cond: { fr: 'Occasion', ar: 'مستعمل' }, wilaya: { fr: 'Relizane', ar: 'غليزان' }, seller: 'IrrigPlus', rating: 4.5, tone: '#1f7a52' },
  { cat: 'pump', fr: 'Pompe solaire 3 kW + panneaux', ar: 'مضخة شمسية 3 ك.و + ألواح', price: 185000, cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Adrar', ar: 'أدرار' }, seller: 'Solar Agri', rating: 4.7, tone: '#15705a' },
  { cat: 'tools', fr: 'Motoculteur 7 CV', ar: 'محراث آلي 7 حصان', price: 73000, cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Blida', ar: 'البليدة' }, seller: 'MecaVert', rating: 4.3, tone: '#247a4e' },
  { cat: 'green', fr: 'Film thermique 200µ (rouleau)', ar: 'غشاء حراري 200µ (لفة)', price: 42000, cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Mascara', ar: 'معسكر' }, seller: 'SerrePro', rating: 4.6, tone: '#1c8a5f' },
];

export const MACHINES = [
  { fr: 'Tracteur 90 CV', ar: 'جرار 90 حصان', kind: { fr: 'Tracteur', ar: 'جرار' }, price: 9000, x: 34, y: 38, wilaya: { fr: 'Blida', ar: 'البليدة' }, dist: 4.2, owner: 'Karim B.', rating: 4.8, reviews: 34, avail: true },
  { fr: 'Moissonneuse-batteuse', ar: 'حاصدة دارسة', kind: { fr: 'Moissonneuse', ar: 'حاصدة' }, price: 24000, x: 58, y: 26, wilaya: { fr: 'Sétif', ar: 'سطيف' }, dist: 7.8, owner: 'SCA El Baraka', rating: 4.9, reviews: 58, avail: true },
  { fr: 'Semoir pneumatique', ar: 'بذّارة هوائية', kind: { fr: 'Semoir', ar: 'بذّارة' }, price: 6500, x: 46, y: 58, wilaya: { fr: 'Tiaret', ar: 'تيارت' }, dist: 12.1, owner: 'Yacine M.', rating: 4.5, reviews: 19, avail: true },
  { fr: 'Pulvérisateur 1200 L', ar: 'رشّاش 1200 ل', kind: { fr: 'Pulvérisateur', ar: 'رشّاش' }, price: 5500, x: 70, y: 52, wilaya: { fr: 'Aïn Defla', ar: 'عين الدفلى' }, dist: 9.4, owner: 'Ferme Soltani', rating: 4.6, reviews: 27, avail: false },
  { fr: 'Tracteur 75 CV + remorque', ar: 'جرار 75 حصان + مقطورة', kind: { fr: 'Tracteur', ar: 'جرار' }, price: 8000, x: 24, y: 64, wilaya: { fr: 'Médéa', ar: 'المدية' }, dist: 15.6, owner: 'Omar K.', rating: 4.4, reviews: 12, avail: true },
  { fr: 'Moissonneuse fourragère', ar: 'حاصدة أعلاف', kind: { fr: 'Moissonneuse', ar: 'حاصدة' }, price: 21000, x: 62, y: 70, wilaya: { fr: 'Bouira', ar: 'البويرة' }, dist: 18.0, owner: 'Coop Agricole', rating: 4.7, reviews: 41, avail: true },
  { fr: 'Moissonneuse', ar: 'حصادة', kind: { fr: 'Moissonneuse', ar: 'حاصدة' }, price: 5000, priceUnit: { fr: '/ heure', ar: '/ ساعة' }, x: 50, y: 50, wilaya: { fr: "M'sila", ar: 'المسيلة' }, dist: 6.0, owner: "Coop M'sila", rating: 4.7, reviews: 0, avail: true },
];

export const COLDROOMS = [
  { fr: 'Chambre froide 80 m³', ar: 'غرفة تبريد 80 م³', x: 40, y: 34, m3: 80, temp: '0 – 4 °C', price: 1800, unit: { fr: 'm³ · jour', ar: 'م³ · يوم' }, wilaya: { fr: 'Boumerdès', ar: 'بومرداس' }, dist: 5.1, owner: 'Frigo Mitidja', rating: 4.8, reviews: 46, avail: true },
  { fr: 'Entrepôt frigorifique 250 m³', ar: 'مستودع تبريد 250 م³', x: 60, y: 44, m3: 250, temp: '-2 – 2 °C', price: 1500, unit: { fr: 'm³ · jour', ar: 'م³ · يوم' }, wilaya: { fr: 'Alger', ar: 'الجزائر' }, dist: 11.3, owner: 'ColdChain DZ', rating: 4.9, reviews: 72, avail: true },
  { fr: 'Chambre négative 40 m³', ar: 'غرفة تبريد سالب 40 م³', x: 30, y: 56, m3: 40, temp: '-18 °C', price: 2400, unit: { fr: 'm³ · jour', ar: 'م³ · يوم' }, wilaya: { fr: 'Tipaza', ar: 'تيبازة' }, dist: 8.7, owner: 'GelPlus', rating: 4.6, reviews: 23, avail: true },
  { fr: 'Chambre froide 120 m³', ar: 'غرفة تبريد 120 م³', x: 68, y: 64, m3: 120, temp: '0 – 6 °C', price: 1700, unit: { fr: 'm³ · jour', ar: 'م³ · يوم' }, wilaya: { fr: 'Blida', ar: 'البليدة' }, dist: 14.0, owner: 'Mitidja Froid', rating: 4.5, reviews: 31, avail: false },
  { fr: 'Mini-chambre 25 m³', ar: 'غرفة صغيرة 25 م³', x: 50, y: 72, m3: 25, temp: '2 – 8 °C', price: 2100, unit: { fr: 'm³ · jour', ar: 'م³ · يوم' }, wilaya: { fr: 'Tizi Ouzou', ar: 'تيزي وزو' }, dist: 19.2, owner: 'Agro Froid', rating: 4.7, reviews: 18, avail: true },
];
