import Constants from 'expo-constants';

/* Mapbox PUBLIC token (pk.*) — safe to ship in clients; used at runtime to render
   the map. Provided via app.json -> expo.extra.mapboxPublicToken.
   NOTE: the native build also needs a separate SECRET download token (sk.* with
   DOWNLOADS:READ) stored as an EAS secret — that is NOT this value. */
export const MAPBOX_PUBLIC_TOKEN: string =
  (Constants.expoConfig?.extra?.mapboxPublicToken as string | undefined) ?? '';
