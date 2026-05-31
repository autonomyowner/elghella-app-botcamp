# Elghella — running & building

React Native (Expo SDK 56) port of the Elghella design prototype. Faithful UI with
the prototype's mock data — no backend. Bilingual FR/AR with a live RTL toggle.

## Preview in Expo Go (fastest)

```bash
cd elghella-app
npx expo start          # add -c to clear cache after native/babel changes
```

Then on your Android phone: install **Expo Go** (the CLI offers to install the
SDK 56 build to a connected device/emulator) and scan the QR code.

What to check:
- Home / Matériel / Location / Froid / Compte tabs (floating glass bar).
- Open an equipment card → detail screen; "Vendre" → post-listing form.
- Location/Froid: map markers → drag the bottom sheet (peek / mid / full); a row → booking screen (calendar + capacity).
- **Compte → Langue → عربية**: the whole app flips to Arabic + RTL instantly, no restart.

> The map here is the stylized SVG farmland map (works offline in Expo Go).
> The real Mapbox map needs a dev build — see below.

## Build the installable APK (EAS cloud)

No Android Studio needed locally.

```bash
npm i -g eas-cli
eas login                       # free Expo account
eas build:configure             # first time only
eas build -p android --profile preview
```

`preview` (see `eas.json`) outputs an installable **.apk** with a shareable
install link/QR. (`production` outputs an `.aab` for the Play Store.)

## Mapbox (real map) — INTEGRATED

`@rnmapbox/maps` (v10) is wired up. The map auto-selects per environment
(`src/map/index.tsx`): the stylized SVG map in **Expo Go**, the real **Mapbox**
map in dev-client / standalone (APK) builds — so the Expo Go preview keeps working.

- Public token (`pk.*`): `app.json` → `extra.mapboxPublicToken` → `Mapbox.setAccessToken`.
- Secret download token (`sk.*`, `DOWNLOADS:READ`): read by the config plugin
  (`app.config.js`) from the `MAPBOX_DOWNLOAD_TOKEN` env var.
  - Local builds: stored in `.env.local` (git-ignored).
  - **EAS cloud builds need it as an EAS secret:**
    `eas secret:create --name MAPBOX_DOWNLOAD_TOKEN --value sk....`

Seeing the real map requires a native build (not Expo Go):
- Dev client: `eas build -p android --profile development` → install → `npx expo start --dev-client`
- Or build the APK (preview profile) per the section above — it includes Mapbox.

Markers are placed by wilaya centroid + a small jitter (`itemCoord` in `src/data/mock.ts`),
since the prototype only had stylized coordinates.

## Project map

- `src/theme` — design tokens + font resolution
- `src/i18n` — FR/AR strings + `LangProvider` (runtime RTL)
- `src/data/mock.ts` — listings (ported from the prototype)
- `src/components` — `Icon`, `Txt`, `Glass`, `Tappable`, `GradientButton`, `Photo`, `ui.tsx`, `cards.tsx`, `GlassTabBar`
- `src/map` — swappable map (`StylizedFarmMap` now, `MapboxMap` later)
- `src/screens` — Home, Sales, SaleDetail, MapBrowse, BookDetail, Me, Sell
- `src/navigation` — tabs + modal stack
