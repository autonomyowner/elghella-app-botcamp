// Config plugin that strips the ARCore requirement injected transitively by the
// Mapbox Maps SDK (@rnmapbox/maps). Without this, the merged AndroidManifest
// declares the AR camera feature as required, and Google Play marks the app as
// "not compatible" on every device without Google Play Services for AR.
//
// Two layers of defense:
//   1. Exclude the `com.google.ar:core` dependency from the Gradle build so the
//      ARCore code is not bundled at all.
//   2. Force the `android.hardware.camera.ar` uses-feature to required="false"
//      in case anything still merges it in, so Play does not filter devices.
const {
  withProjectBuildGradle,
  withAndroidManifest,
} = require('expo/config-plugins');

const EXCLUDE_SNIPPET = `
    // Injected by withoutArcore.js: Mapbox pulls ARCore transitively, which
    // makes Google Play mark the app incompatible with non-ARCore devices.
    configurations.all {
        exclude group: 'com.google.ar', module: 'core'
    }`;

function withGradleExcludeArcore(config) {
  return withProjectBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('withoutArcore: expected the root build.gradle to be groovy.');
    }
    if (cfg.modResults.contents.includes("module: 'core'")) {
      return cfg; // already applied
    }
    // Append an allprojects block so the exclusion applies to every module.
    cfg.modResults.contents += `\nallprojects {${EXCLUDE_SNIPPET}\n}\n`;
    return cfg;
  });
}

function withArcoreFeatureNotRequired(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    // Make sure the `tools` namespace is declared so tools:replace is valid.
    manifest.$ = manifest.$ || {};
    if (!manifest.$['xmlns:tools']) {
      manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    }
    manifest['uses-feature'] = manifest['uses-feature'] || [];

    const FEATURE = 'android.hardware.camera.ar';
    const existing = manifest['uses-feature'].find(
      (f) => f.$ && f.$['android:name'] === FEATURE
    );
    if (existing) {
      existing.$['android:required'] = 'false';
    } else {
      manifest['uses-feature'].push({
        $: {
          'android:name': FEATURE,
          'android:required': 'false',
          // tools:replace ensures our value wins the manifest merge.
          'tools:replace': 'android:required',
        },
      });
    }
    return cfg;
  });
}

module.exports = function withoutArcore(config) {
  config = withGradleExcludeArcore(config);
  config = withArcoreFeatureNotRequired(config);
  return config;
};
