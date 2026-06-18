// Extends app.json with the @rnmapbox/maps config plugin, reading the SECRET
// download token from the environment (.env.local locally, or an EAS secret in
// the cloud). app.config.js takes precedence and receives app.json as `config`.
module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...(config.plugins || []),
    'expo-secure-store',
    [
      '@rnmapbox/maps',
      {
        RNMapboxMapsDownloadToken: process.env.MAPBOX_DOWNLOAD_TOKEN,
      },
    ],
    // Strips the ARCore requirement Mapbox pulls in transitively, which made
    // Google Play mark the app incompatible with non-ARCore devices.
    './plugins/withoutArcore.js',
  ],
});
