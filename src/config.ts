import Constants from 'expo-constants';

/* Mapbox PUBLIC token (pk.*) — safe to ship in clients; used at runtime to render
   the map. Provided via app.json -> expo.extra.mapboxPublicToken.
   NOTE: the native build also needs a separate SECRET download token (sk.* with
   DOWNLOADS:READ) stored as an EAS secret — that is NOT this value. */
export const MAPBOX_PUBLIC_TOKEN: string =
  (Constants.expoConfig?.extra?.mapboxPublicToken as string | undefined) ?? '';

/* Convex HTTP-action domain (*.convex.site) derived from the deployment URL.
   Hosts the public Privacy Policy / Terms / account-deletion pages. */
const CONVEX_SITE_URL = (process.env.EXPO_PUBLIC_CONVEX_URL ?? '').replace(
  '.convex.cloud',
  '.convex.site',
);
export const PRIVACY_URL = `${CONVEX_SITE_URL}/privacy`;
export const TERMS_URL = `${CONVEX_SITE_URL}/terms`;
export const DELETION_URL = `${CONVEX_SITE_URL}/account-deletion`;
