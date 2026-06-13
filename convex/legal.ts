// Static legal pages served as public HTML from the Convex deployment
// (*.convex.site) so Google Play has stable Privacy Policy, Terms, and account
// deletion URLs with no external hosting. Edit CONTACT_EMAIL / dates as needed.

const CONTACT_EMAIL = 'psy.zellag22@gmail.com';
const LAST_UPDATED = '13 June 2026';
const APP = 'Elghella';

const page = (title: string, body: string) => `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title} — ${APP}</title>
<style>
  :root { color-scheme: dark; }
  body { margin:0; background:#04100B; color:#dfeae4; font:16px/1.7 -apple-system,Segoe UI,Roboto,Arial,sans-serif; }
  main { max-width:760px; margin:0 auto; padding:40px 22px 80px; }
  h1 { color:#fff; font-size:26px; margin:0 0 4px; }
  h2 { color:#54E59B; font-size:18px; margin:34px 0 8px; }
  .updated { color:#7f988c; font-size:13px; margin-bottom:8px; }
  a { color:#54E59B; }
  ul { padding-left:20px; }
  hr { border:0; border-top:1px solid #1c2c24; margin:40px 0; }
  section[dir="rtl"] { text-align:right; }
  section[dir="rtl"] ul { padding-left:0; padding-right:20px; }
  .brand { color:#54E59B; font-weight:700; letter-spacing:.5px; }
</style>
</head>
<body><main>
<div class="brand">${APP}</div>
${body}
<hr/>
<p class="updated">${APP} — ${CONTACT_EMAIL}</p>
</main></body></html>`;

export const privacyHtml = page(
  'Politique de confidentialité',
  `
<h1>Politique de confidentialité</h1>
<div class="updated">Dernière mise à jour : ${LAST_UPDATED}</div>
<section dir="ltr">
<p>${APP} est une place de marché agricole reliant acheteurs, vendeurs et loueurs de matériel en Algérie. Cette politique explique quelles données nous traitons et pourquoi.</p>
<h2>Données que nous collectons</h2>
<ul>
<li><b>Compte :</b> nom, adresse e-mail, mot de passe (chiffré), wilaya, numéro de téléphone (optionnel).</li>
<li><b>Contenu :</b> annonces que vous publiez (titre, prix, catégorie, état, wilaya) et photos que vous téléchargez.</li>
<li><b>Réservations :</b> demandes de location que vous créez.</li>
<li><b>Technique :</b> journaux de pannes et diagnostics pour stabiliser l'application.</li>
</ul>
<h2>Comment nous utilisons les données</h2>
<ul>
<li>Faire fonctionner le compte et afficher vos annonces et réservations.</li>
<li>Permettre aux acheteurs de contacter les vendeurs (par téléphone/SMS que vous fournissez).</li>
<li>Modération du contenu, prévention des abus et respect de la loi.</li>
</ul>
<h2>Partage</h2>
<p>Nous ne vendons pas vos données. Elles sont traitées par nos prestataires d'infrastructure : <b>Convex</b> (base de données et hébergement) et <b>Mapbox</b> (cartes). Vos coordonnées de contact apparaissent sur vos annonces publiques afin que les acheteurs puissent vous joindre.</p>
<h2>Sécurité &amp; conservation</h2>
<p>Les données transitent par des connexions chiffrées (HTTPS/TLS). Nous conservons vos données tant que votre compte existe.</p>
<h2>Suppression du compte</h2>
<p>Vous pouvez supprimer définitivement votre compte et vos données depuis l'application : <b>Compte → Supprimer le compte</b>. Vous pouvez aussi en faire la demande par e-mail à <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>. Voir <a href="/account-deletion">la page de suppression</a>.</p>
<h2>Enfants</h2>
<p>${APP} n'est pas destiné aux personnes de moins de 16 ans.</p>
<h2>Contact</h2>
<p>Pour toute question : <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
</section>
<hr/>
<section dir="rtl" lang="ar">
<h1>سياسة الخصوصية</h1>
<p>«${APP}» سوق فلاحي يربط بين المشترين والبائعين ومؤجّري العتاد في الجزائر. توضّح هذه السياسة البيانات التي نعالجها وأسبابها.</p>
<h2>البيانات التي نجمعها</h2>
<ul>
<li><b>الحساب:</b> الاسم، البريد الإلكتروني، كلمة المرور (مشفّرة)، الولاية، رقم الهاتف (اختياري).</li>
<li><b>المحتوى:</b> الإعلانات التي تنشرها والصور التي ترفعها.</li>
<li><b>الحجوزات:</b> طلبات التأجير التي تنشئها.</li>
<li><b>تقني:</b> سجلّات الأعطال والتشخيص لتحسين استقرار التطبيق.</li>
</ul>
<h2>كيف نستخدم البيانات</h2>
<ul>
<li>تشغيل الحساب وعرض إعلاناتك وحجوزاتك.</li>
<li>تمكين المشترين من التواصل مع البائعين عبر الهاتف/الرسائل التي تقدّمها.</li>
<li>الإشراف على المحتوى ومنع إساءة الاستخدام والامتثال للقانون.</li>
</ul>
<h2>المشاركة</h2>
<p>لا نبيع بياناتك. تُعالَج عبر مزوّدي البنية التحتية: <b>Convex</b> (قاعدة البيانات والاستضافة) و<b>Mapbox</b> (الخرائط). تظهر بيانات اتصالك على إعلاناتك العامة ليتمكّن المشترون من الوصول إليك.</p>
<h2>الأمان والاحتفاظ</h2>
<p>تنتقل البيانات عبر اتصالات مشفّرة (HTTPS/TLS) ونحتفظ بها طالما بقي حسابك قائمًا.</p>
<h2>حذف الحساب</h2>
<p>يمكنك حذف حسابك وبياناتك نهائيًا من داخل التطبيق: <b>حسابي → حذف الحساب</b>، أو بطلب عبر البريد <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
<h2>الأطفال</h2>
<p>التطبيق غير موجّه لمن هم دون 16 عامًا.</p>
<h2>التواصل</h2>
<p>لأي استفسار: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
</section>
`,
);

export const termsHtml = page(
  'Conditions d’utilisation',
  `
<h1>Conditions d'utilisation</h1>
<div class="updated">Dernière mise à jour : ${LAST_UPDATED}</div>
<section dir="ltr">
<p>En utilisant ${APP}, vous acceptez ces conditions. ${APP} est une plateforme de mise en relation ; nous ne sommes pas partie aux transactions entre utilisateurs et ne garantissons pas les annonces.</p>
<h2>Votre compte</h2>
<p>Vous êtes responsable de l'exactitude de vos informations et de la sécurité de votre compte.</p>
<h2>Contenu et conduite interdits</h2>
<p>Il est interdit de publier du contenu ou d'adopter un comportement qui :</p>
<ul>
<li>est illégal, frauduleux, trompeur ou enfreint les droits d'autrui ;</li>
<li>propose des produits illégaux, contrefaits ou dangereux ;</li>
<li>est haineux, harcelant, menaçant, violent ou sexuellement explicite ;</li>
<li>est du spam, ou usurpe l'identité d'une autre personne.</li>
</ul>
<h2>Signalement et blocage</h2>
<p>Chaque annonce peut être signalée et chaque vendeur peut être bloqué depuis l'application. Nous examinons les signalements et pouvons retirer du contenu ou suspendre des comptes qui enfreignent ces conditions.</p>
<h2>Résiliation</h2>
<p>Vous pouvez supprimer votre compte à tout moment. Nous pouvons suspendre les comptes qui violent ces conditions.</p>
<h2>Responsabilité</h2>
<p>Le service est fourni « tel quel ». ${APP} n'est pas responsable de la qualité, de la sécurité ou de la légalité des articles, ni des transactions entre utilisateurs.</p>
<h2>Contact</h2>
<p><a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
</section>
<hr/>
<section dir="rtl" lang="ar">
<h1>شروط الاستخدام</h1>
<p>باستخدامك «${APP}» فإنك توافق على هذه الشروط. «${APP}» منصّة للربط بين المستخدمين، ولسنا طرفًا في المعاملات ولا نضمن الإعلانات.</p>
<h2>حسابك</h2>
<p>أنت مسؤول عن صحّة معلوماتك وأمان حسابك.</p>
<h2>المحتوى والسلوك الممنوع</h2>
<p>يُمنع نشر محتوى أو القيام بسلوك:</p>
<ul>
<li>غير قانوني أو احتيالي أو مضلّل أو ينتهك حقوق الغير؛</li>
<li>يعرض منتجات غير قانونية أو مقلّدة أو خطِرة؛</li>
<li>يحضّ على الكراهية أو يتضمّن تحرّشًا أو تهديدًا أو عنفًا أو محتوى جنسيًا صريحًا؛</li>
<li>بريد مزعج أو انتحال لهوية الغير.</li>
</ul>
<h2>الإبلاغ والحظر</h2>
<p>يمكن الإبلاغ عن أي إعلان وحظر أي بائع من داخل التطبيق. نراجع البلاغات وقد نزيل المحتوى أو نوقف الحسابات المخالفة.</p>
<h2>الإنهاء</h2>
<p>يمكنك حذف حسابك في أي وقت، ويحقّ لنا إيقاف الحسابات المخالفة.</p>
<h2>المسؤولية</h2>
<p>تُقدَّم الخدمة «كما هي». لا يتحمّل «${APP}» مسؤولية جودة السلع أو سلامتها أو قانونيّتها ولا المعاملات بين المستخدمين.</p>
<h2>التواصل</h2>
<p><a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
</section>
`,
);

export const deletionHtml = page(
  'Suppression du compte',
  `
<h1>Suppression du compte</h1>
<div class="updated">Dernière mise à jour : ${LAST_UPDATED}</div>
<section dir="ltr">
<p>Vous pouvez supprimer définitivement votre compte ${APP} et toutes les données associées.</p>
<h2>Depuis l'application</h2>
<p>Ouvrez <b>Compte</b>, puis touchez <b>Supprimer le compte</b> et confirmez. La suppression est immédiate et irréversible.</p>
<h2>Par e-mail</h2>
<p>Envoyez une demande depuis l'adresse e-mail de votre compte à <a href="mailto:${CONTACT_EMAIL}?subject=Suppression%20de%20compte">${CONTACT_EMAIL}</a>. Nous traitons la demande sous 30 jours.</p>
<h2>Ce qui est supprimé</h2>
<ul>
<li>Votre profil (nom, e-mail, téléphone, wilaya).</li>
<li>Vos annonces et leurs photos.</li>
<li>Vos réservations, signalements et blocages.</li>
<li>Vos identifiants de connexion.</li>
</ul>
<p>Certaines données peuvent être conservées brièvement si la loi l'exige ou pour prévenir la fraude.</p>
</section>
<hr/>
<section dir="rtl" lang="ar">
<h1>حذف الحساب</h1>
<p>يمكنك حذف حسابك في «${APP}» وكل البيانات المرتبطة به نهائيًا.</p>
<h2>من داخل التطبيق</h2>
<p>افتح <b>حسابي</b> ثم اضغط <b>حذف الحساب</b> وأكّد. الحذف فوري ولا يمكن التراجع عنه.</p>
<h2>عبر البريد الإلكتروني</h2>
<p>أرسل طلبًا من بريد حسابك إلى <a href="mailto:${CONTACT_EMAIL}?subject=حذف%20الحساب">${CONTACT_EMAIL}</a>، ونعالجه خلال 30 يومًا.</p>
<h2>ما الذي يُحذف</h2>
<ul>
<li>ملفك الشخصي (الاسم، البريد، الهاتف، الولاية).</li>
<li>إعلاناتك وصورها.</li>
<li>حجوزاتك وبلاغاتك وعمليات الحظر.</li>
<li>بيانات تسجيل الدخول.</li>
</ul>
<p>قد نحتفظ ببعض البيانات لفترة قصيرة إذا اقتضى القانون ذلك أو لمنع الاحتيال.</p>
</section>
`,
);
