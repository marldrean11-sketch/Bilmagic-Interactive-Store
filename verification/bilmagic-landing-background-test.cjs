const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const landing = fs.readFileSync(path.join(root, 'bilmagic-landing.html'), 'utf8');

assert.match(landing, /<link rel="stylesheet" href="bilmagic-media\/warehouse.css">/);
assert.deepEqual([...landing.matchAll(/<script defer src="bilmagic-media\/(\w+)\.js"><\/script>/g)].map(m=>m[1]),
  ['mixer','decor','showroom','warehouse']);
const hero=landing.match(/<section class="hero".*?<\/section>/s)[0];
for(const id of ['explore-warehouse','open-album']){
  assert.equal(landing.split('id="'+id+'"').length,2,id);
  assert.ok(new RegExp('<button[^>]*type="button"[^>]*id="'+id+'"').test(hero),id);
}
assert.doesNotMatch(hero,/<canvas|<img/);
assert.ok(/#warehouse-live\{position:fixed;inset:0;z-index:-1;width:100%;height:100%/.test(landing));
assert.ok(/\.intro\{width:min\(46vw,/.test(landing));
assert.ok(/\.hero\{[^}]*padding-bottom:3\dsvh/.test(landing));
assert.equal(landing.match(/\.showModal\(/g).length,1);
assert.ok(/\.trial:has\(\[data-phase="shipped"\]\)\{min-height:100svh/.test(landing));
assert.ok(/\.trial:has\(\[data-phase="shipped"\]\)>.shell\{width:min\(44vw,/.test(landing));
assert.ok(/trialBench.dataset.phase="shipped";\s*document.getElementById\("quick-order"\).scrollIntoView\([^;]+;\s*window.dispatchEvent/.test(landing));
assert.equal(landing.match(/new Event\("bm-dispatch"\)/g).length,1);
assert.doesNotMatch(landing, /warehouse-scene|hero-atmosphere|warehouse-particle|cursor-light|landingMotionKey|pointermove|warehouse\.webp/);
assert.match(landing, /body\s*\{[^}]*isolation:\s*isolate/);
const header=landing.match(/<header.*?<\/header>/s)[0];
for(const id of ['mute-all','open-motion-settings'])assert.match(header,new RegExp('<button[^>]*id="'+id+'"'));
assert.match(landing, /<dialog id="motion-settings-dialog".*?<div id="mix-controls"><\/div>\s*<div id="scene-controls"><\/div>.*?>Done<\/button>.*?<\/dialog>/s);
assert.match(landing, /getElementById\("motion-settings-dialog"\).showModal\(\)/);
assert.match(landing, /window.dispatchEvent\(new (?:Custom)?Event\("bm-dispatch"\)\)/);
assert.match(landing, /prefers-reduced-motion:\s*reduce/);
assert.ok(landing.includes('const releaseKey="bm-living-warehouse-3d-v1";'));
assert.deepEqual(landing.match(/localStorage\.(?:removeItem|clear|setItem)\([^)]*\)/g),
  ['localStorage.setItem(releaseKey,"seen")']);
for(const [,script] of landing.matchAll(/<script[^>]*>(.*?)<\/script>/gs))new Function(script);

console.log('Landing warehouse background checks passed.');
