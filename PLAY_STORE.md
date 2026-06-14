# Elghella — Google Play submission guide

Everything in **code** is done (compliance features, legal pages, clean build).
This guide covers the parts that can only be done by you in the **Play Console**.

---

## 0. What's already handled in the app (no action needed)

| Play requirement | How it's met |
|---|---|
| Target API level 35 (Android 15) | Expo SDK 56 builds target API 35 |
| Privacy policy URL | Served at the link below |
| Account deletion (in-app) | **Compte → Supprimer le compte** (permanently deletes profile, listings, photos, bookings, auth) |
| Account deletion (web) | Page + email channel at the link below |
| UGC: report content | Flag icon on every listing |
| UGC: block users | "Bloquer ce vendeur" on every listing |
| UGC: objectionable content defined | In the Terms page |
| Encryption in transit | All traffic is HTTPS/TLS (Convex) |
| No unused sensitive permissions | RECORD_AUDIO, SYSTEM_ALERT_WINDOW, WRITE_EXTERNAL_STORAGE blocked |

### Paste-ready URLs

- **Privacy policy:** `https://cheerful-boar-980.eu-west-1.convex.site/privacy`
- **Terms of service:** `https://cheerful-boar-980.eu-west-1.convex.site/terms`
- **Account deletion:** `https://cheerful-boar-980.eu-west-1.convex.site/account-deletion`

---

## 1. Upload the app bundle

1. Play Console → create app (or open the existing **Elghella** app).
2. **Production → Create new release** (start with **Internal testing** first — faster review, then promote to Production).
3. Upload the `.aab` (download link is at the top of the chat / from `eas build:list`).
4. Enable **Play App Signing** when prompted (recommended; Google manages the signing key, your EAS upload key signs uploads).
5. Add release notes (e.g. "Première version — place de marché agricole.").

---

## 2. App content (left sidebar → "App content") — required declarations

### Privacy policy
Paste the privacy URL above.

### App access
The whole app is usable after a free email sign-up, but provide this dedicated
reviewer account (already created on production, ready to log in):

- **Email:** `playreview@elghella.app`
- **Password:** `Elghella#Review2026`

In Play Console → App access, add an instruction like: "Log in with the provided
email and password on the first screen to access all features."

### Ads
- **No**, the app contains no ads.

### Content rating (IARC questionnaire)
- Category: **Utility / Shopping / Marketplace**.
- Answer **No** to violence, sexual content, profanity, gambling, drugs, etc.
- Expected rating: Everyone / PEGI 3.

### Target audience and content
- Target age: **16+** (matches the privacy policy). Not designed for children.

### Data safety (see section 3 for the exact answers)

### Account deletion
- Declare that the app supports account deletion.
- Deletion URL: paste the account-deletion URL above.

### Government apps / Financial features / Health
- **No** to all (no in-app payments — buyers and sellers transact off-platform,
  so Play Billing is **not** required).

---

## 3. Data safety form — exact answers for this app

**Does your app collect or share user data?** → **Yes** (collects, does not share).
**Is all data encrypted in transit?** → **Yes**.
**Do you provide a way to request data deletion?** → **Yes** (account deletion).

Declare these data types (all: collected, **not** shared, processed because the
user provides it; Convex/Mapbox are infrastructure service providers — exempt
from "sharing"):

| Data type | Collected | Required? | Purpose |
|---|---|---|---|
| Name | Yes | Required | Account management, App functionality |
| Email address | Yes | Required | Account management |
| Phone number | Yes | Optional | App functionality (buyer–seller contact), Account management |
| Photos | Yes | Optional | App functionality (listing images) |

Do **not** declare: location (the map is static, no device location is read),
financial info, contacts, messages, audio, or health data — none are collected.

---

## 4. Store listing (left sidebar → "Main store listing")

### Assets you must provide
- **App icon:** 512×512 PNG (export from `assets/icon.png`).
- **Feature graphic:** 1024×500 PNG (required — needs to be created).
- **Phone screenshots:** 2–8 images (take from the app: Home, Sales, a listing
  detail, the map, the post-listing form). Min 320px, 9:16 portrait.

### Draft text (edit freely)

**App name:** Elghella

**Short description (≤80 chars):**
> Achetez, vendez et louez du matériel agricole partout en Algérie.

**Full description:**
> Elghella est la place de marché agricole de l'Algérie. Achetez et vendez du
> matériel (pompes, irrigation, serres, outils…), louez tracteurs et
> moissonneuses près de chez vous, et trouvez des chambres froides pour vos
> récoltes.
>
> • Annonces avec photos et prix en dinars
> • Location de matériel par wilaya, sur carte
> • Chambres froides pour la conservation
> • Contact direct avec les vendeurs
> • Interface bilingue français / العربية
>
> Publiez votre première annonce en moins d'une minute.

(Add an Arabic translation in the Console's per-language listing if desired.)

**Category:** Shopping (or Business).

---

## 5. Recommended rollout

1. **Internal testing** track first → add your own email as tester → install via
   Play, verify sign-up, posting, photo upload, contact, report/block, delete.
2. Promote the same build to **Production** once it looks good.
3. First review typically takes a few hours to a few days.

---

## 6. Keep your signing key safe
The Android upload keystore is managed by EAS. To back it up or inspect it:
`npx eas-cli credentials` → Android. Don't lose it — it's needed for every future update.
