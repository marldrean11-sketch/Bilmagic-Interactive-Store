// Static runtime only. Do not publish the checkout, development gallery or test harnesses.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'checkpoint-site');
const files = [
  'index.html', 'bilmagic-landing.html', 'bilmagic-classic.html',
  'bilmagic-pack-and-ship.html', 'bilmagic-save-transfer.js',
  ...[
    'bilmagic-icon.svg', 'career.js', 'companions.js', 'decor.js', 'edition.js', 'edition.css',
    'map-0.webp', 'map-1.webp', 'map-2.webp', 'map-3.webp', 'mixer.js', 'showroom.js',
    'trailer-poster.webp', 'warehouse-trailer.mp4', 'warehouse.css', 'warehouse.js', 'warehouse.webp',
    'studio/daylight.js', 'studio/friends.js', 'studio/visit.js', 'studio/workshop.js',
    'studio/vendor/LICENSE', 'studio/vendor/RoundedBoxGeometry.js',
    'studio/vendor/three.core.min.js', 'studio/vendor/three.module.min.js'
  ].map(name => 'bilmagic-media/' + name)
];
// Require a fresh build directory: stale output must never be served.
fs.mkdirSync(output);
for (const file of files) {
  const src = path.join(root, file), dest = path.join(output, file);
  assert.equal(fs.realpathSync(src), src, file);
  assert(fs.statSync(src).isFile() && fs.statSync(src).size > 0, file);
  fs.mkdirSync(path.dirname(dest), {recursive:true});
  fs.copyFileSync(src, dest, fs.constants.COPYFILE_EXCL);
  assert(fs.readFileSync(src).equals(fs.readFileSync(dest)), file);
}
assert(fs.readFileSync(path.join(output, 'index.html')).equals(fs.readFileSync(path.join(output, 'bilmagic-landing.html'))));
console.log(`Verified ${files.length} static runtime files`);
