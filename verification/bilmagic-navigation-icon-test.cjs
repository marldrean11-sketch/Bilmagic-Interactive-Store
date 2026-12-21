const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const pages = ['bilmagic-landing.html', 'bilmagic-pack-and-ship.html', 'bilmagic-classic.html'];

for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  assert.match(html, /rel=["']icon["']/i, `${page} should declare a web icon`);
}

const game = fs.readFileSync(path.join(root, 'bilmagic-pack-and-ship.html'), 'utf8');
assert.doesNotMatch(game, /id=["']back-to-intro["']/i, 'main game should not expose a Back button');
assert.match(game, /id=["']exit-game["']/i, 'main game should expose an Exit button');
assert.match(game, /id=["']exit-game-dialog["']/i, 'main game should confirm exiting an active shift');

const classic = fs.readFileSync(path.join(root, 'bilmagic-classic.html'), 'utf8');
assert.doesNotMatch(classic, /id=["']back-to-intro["']/i, 'Classic Packing should not expose a Back button');
assert.match(classic, /id=["']exit-game["']/i, 'Classic Packing should expose an Exit button');

const icon = path.join(root, 'bilmagic-media', 'bilmagic-icon.svg');
assert.ok(fs.existsSync(icon), 'web icon SVG should exist');
assert.match(fs.readFileSync(icon, 'utf8'), /<svg\b/i, 'web icon should be valid SVG markup');

console.log('Navigation and web icon checks passed.');
