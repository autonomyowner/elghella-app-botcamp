/* One-off: downscale the oversized hero JPEG so it doesn't bloat the APK.
   Run: node scripts/resize-hero.js  (source of truth stays in the prototype folder) */
const Jimp = require('jimp');
const jpeg = require('jpeg-js');

// the source is 5120x5120 — raise jpeg-js's default memory/resolution caps
Jimp.decoders['image/jpeg'] = (data) =>
  jpeg.decode(data, { maxResolutionInMP: 200, maxMemoryUsageInMB: 2048 });

(async () => {
  const path = 'assets/emerald-gradient.jpg';
  const img = await Jimp.read(path);
  console.log('orig', img.bitmap.width + 'x' + img.bitmap.height);
  img.resize(1280, Jimp.AUTO).quality(82);
  await img.writeAsync(path);
  console.log('resized', img.bitmap.width + 'x' + img.bitmap.height);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
