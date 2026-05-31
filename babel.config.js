module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo automatically adds react-native-worklets/plugin
    // (Reanimated 4) when the package is installed — do NOT add it again here.
    presets: ['babel-preset-expo'],
  };
};
