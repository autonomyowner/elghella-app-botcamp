/* Elghella — bilingual strings (FR / عربية). Ported from data.jsx I18N. */

export type Lang = 'fr' | 'ar';

export const I18N = {
  appName: { fr: 'Elghella', ar: 'الغلّة' },
  tagline: { fr: "Le marché de l'agriculture", ar: 'سوق الفلاحة' },
  // tabs
  tab_home: { fr: 'Accueil', ar: 'الرئيسية' },
  tab_rent: { fr: 'Location', ar: 'الكراء' },
  tab_browse: { fr: 'Louer', ar: 'الكراء' },
  seg_machines: { fr: 'Machines', ar: 'آلات' },
  tab_me: { fr: 'Compte', ar: 'حسابي' },
  // home
  hi: { fr: 'Bonjour', ar: 'مرحبا' },
  search_home: { fr: 'Rechercher matériel, location…', ar: 'ابحث عن معدات، كراء…' },
  pillars: { fr: 'Nos services', ar: 'خدماتنا' },
  p_rent: { fr: 'Location de machines', ar: 'كراء الآلات' },
  p_rent_d: { fr: 'Tracteurs · moissonneuses', ar: 'جرارات · حاصدات' },
  near_you: { fr: 'Près de vous', ar: 'بالقرب منك' },
  featured: { fr: 'À la une', ar: 'مميّزة' },
  see_all: { fr: 'Tout voir', ar: 'الكل' },
  all: { fr: 'Tout', ar: 'الكل' },
  message: { fr: 'Message', ar: 'رسالة' },
  call: { fr: 'Appeler', ar: 'اتصال' },
  // rental map
  map_view: { fr: 'Carte', ar: 'خريطة' },
  list_view: { fr: 'Liste', ar: 'قائمة' },
  available: { fr: 'Disponible', ar: 'متوفّر' },
  per_day: { fr: '/ jour', ar: '/ يوم' },
  per_hour: { fr: '/ heure', ar: '/ ساعة' },
  near: { fr: 'autour de vous', ar: 'حولك' },
  filters: { fr: 'Filtres', ar: 'تصفية' },
  book_now: { fr: 'Réserver', ar: 'احجز الآن' },
  rent_now: { fr: 'Louer maintenant', ar: 'اكرِ الآن' },
  distance: { fr: 'Distance', ar: 'المسافة' },
  owner: { fr: 'Propriétaire', ar: 'المالك' },
  reviews: { fr: 'avis', ar: 'تقييم' },
  select_dates: { fr: 'Choisir les dates', ar: 'اختر التواريخ' },
  results: { fr: 'résultats', ar: 'نتيجة' },
  verified: { fr: 'Vérifié', ar: 'موثّق' },
} as const;

export type I18nKey = keyof typeof I18N;

export const t = (k: I18nKey, lang: Lang): string => (I18N[k] ? I18N[k][lang] : (k as string));
