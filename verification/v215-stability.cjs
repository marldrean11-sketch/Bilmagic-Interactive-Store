// NODE_PATH=<folder containing playwright-core> node verification/v215-stability.cjs [seconds] [hold-ms]
// Seconds is a minimum wall time for the soak only. Always finish at least two full map circuits.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

const seconds = Number(process.argv[2] ?? 120), holdMs = Number(process.argv[3] ?? 3500);
assert(Number.isFinite(seconds) && seconds > 0 && Number.isSafeInteger(holdMs) && holdMs >= 500,
  'Usage: node verification/v215-stability.cjs [positive seconds] [hold-ms >= 500]');
const url = new URL('bilmagic-pack-and-ship.html', process.env.BM_BASE || 'http://127.0.0.1:4291/');
assert(url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname), 'Loopback only');
const output = process.env.BM_STABILITY_DIR || require('node:os').tmpdir();
const repoRelative = path.relative(path.resolve(__dirname, '..'), path.resolve(output));
assert(path.isAbsolute(repoRelative) || repoRelative.startsWith('..' + path.sep), 'Evidence must be outside the repository');
fs.mkdirSync(output, {recursive:true});
const dir = fs.mkdtempSync(path.join(output, 'v215-stability-'));
const maps = ['warehouse', 'cross-dock', 'power-annex', 'mezzanine'];
const rosters = [['rio', 'kai', 'khem', 'jc'], ['king', 'dana', 'maya', 'jc']];
const dogs = ['biscuit', 'mochi', 'biscuit', 'luna'];
const options = {viewport:{width:1280, height:800}, deviceScaleFactor:1, reducedMotion:'no-preference'};
// Regression guardrails relative to the first completed circuit, not proof of leak freedom.
const limits = {heapMiB:16, nodes:300, jsEventListeners:20, documents:1};
const report = {status:'running', started:new Date().toISOString(), url:url.href, seconds, holdMs, options,
  limits, windows:[], postGC:[], errors:[], persistence:{}};
const save = () => fs.writeFileSync(path.join(dir, 'report.json'), JSON.stringify(report, null, 2));
const round = n => Math.round(n * 100) / 100;
let page;

async function freshPage(browser, profile) {
  const context = await browser.newContext(options); // No persistent profile, real browser attachment or inherited storage.
  const p = await context.newPage();
  page = p;
  p.setDefaultTimeout(10000);
  const fail = message => report.errors.push({profile, message});
  p.on('crash', () => fail('Renderer crashed'));
  p.on('pageerror', e => fail(e.stack || e.message));
  p.on('console', msg => { if (msg.type() === 'error') fail(msg.text()); });
  p.on('response', r => { if (r.status() >= 400) fail(`${r.status()} ${r.url()}`); });
  await p.goto(url.href);
  assert(await p.evaluate(() => ['bill-magic-character-v1','bilmagic-locker-v2','bilmagic-companions-v2']
    .every(k => localStorage.getItem(k) === null)), 'Expected an empty test profile');
  return p;
}

async function equip(p, character, scarf, dog, bonds) {
  await p.click('#menu');
  await p.click('#game-menu [data-open-dialog="character-dialog"]');
  await p.check(`input[name="player-character"][value="${character}"]`);
  await p.selectOption('#locker-scarf', scarf);
  assert.deepEqual(await p.evaluate(() => [playerCharacter, playerAppearance.scarf, localStorage.getItem(characterKey),
    JSON.parse(localStorage.getItem(lockerKey)).looks[playerCharacter].scarf]), [character, scarf, character, scarf]);
  await p.keyboard.press('Escape');
  await p.click('#menu');
  await p.click('#pet-center-open');
  assert.notEqual(await p.inputValue('#pc-dog'), dog, 'Expected a dog switch');
  await p.selectOption('#pc-dog', dog);
  if (!(dog in bonds)) {
    await p.click('.pc-actions button:first-child');
    await p.click('.pc-actions button:nth-child(2)');
    bonds[dog] = 3;
  }
  const state = await p.evaluate(() => {
    const {pets, kennel} = JSON.parse(localStorage.getItem('bilmagic-companions-v2'));
    return [BMCompanions.dog(), kennel.active, Object.fromEntries(Object.entries({...kennel.rest, [kennel.active]:pets.dog})
      .map(([id,pet]) => [id,pet.friendship]))];
  });
  assert.deepEqual(state, [dog, dog, bonds], 'Dog selection or individual friendship changed');
  await p.click('#pet-center [data-command=follow]');
  assert.equal(await p.getAttribute('#pet-center [data-command=follow]', 'aria-pressed'), 'true');
  await p.keyboard.press('Escape');
  await p.click('#menu-resume');
}

async function moveWindow(p, map, camera) {
  if (await p.evaluate(() => cameraView) !== camera) await p.keyboard.press('c');
  const keys = ['w', 'ArrowRight', 'ShiftLeft'];
  for (const key of keys) await p.keyboard.down(key);
  let window;
  try {
    await p.evaluate(() => {
      window.__soak = {start:performance.now(), x:player.x, z:player.z, yaw:player.yaw, draws:0, maxGapMs:0, distance:0};
    });
    await p.waitForTimeout(holdMs);
    window = await p.evaluate(() => {
      const s = window.__soak;
      window.__soak = null;
      const end = performance.now();
      const dog = warehouseCharacters.find(actor => actor.style.kind === 'dog');
      const pose = characterPose(dog, characterTime);
      return {map:currentMap, camera:cameraView, renderMode, width, height, ms:end-s.start, draws:s.draws,
        distance:s.distance, turn:player.yaw-s.yaw, maxGapMs:Math.max(s.maxGapMs, end-(s.last ?? s.start)),
        ready:active && freePlay && !menuOpen() && !ended, held:['forward','lookRight','sprint'].every(heldAction),
        following:dog.command?.mode === 'follow', finite:[player.x,player.y,player.z,pose.x,pose.z].every(Number.isFinite)};
    });
  } finally {
    for (const key of keys.reverse()) await p.keyboard.up(key);
  }
  for (const [key,value] of Object.entries(window)) if (typeof value === 'number') window[key] = round(value);
  assert.deepEqual([window.map, window.camera], [map, camera]);
  assert(window.ready && window.held && window.following && window.finite && window.draws >= 3 &&
    window.distance > 0.1 && Math.abs(window.turn) > 0.1 && window.maxGapMs < 2000, `Stall or inactive game: ${JSON.stringify(window)}`);
  assert(await p.evaluate(() => !['forward','lookRight','sprint'].some(heldAction)), 'Stuck input');
  return window;
}

async function checkpoint(p, cdp, circuit) {
  // Sample at the same idle picker, warehouse, avatar and dog, never during play.
  await p.waitForFunction(() => !active && !menuOpen() && currentMap === 'warehouse' && playerCharacter === 'jc' && BMCompanions.dog() === 'luna');
  await p.waitForTimeout(350);
  await cdp.send('HeapProfiler.collectGarbage');
  const heap = await cdp.send('Runtime.getHeapUsage');
  const row = {circuit, heapMiB:round(heap.usedSize / 1048576), ...await cdp.send('Memory.getDOMCounters')};
  const base = report.postGC[0] || row;
  row.growth = Object.fromEntries(Object.keys(limits).map(key => [key, round(row[key] - base[key])]));
  report.postGC.push(row);
  console.log('Post-GC', JSON.stringify(row));
  save();
  for (const [key,limit] of Object.entries(limits)) assert(row.growth[key] <= limit, `${key} growth exceeded +${limit}`);
}

const snapshot = p => p.evaluate(() => ({character:playerCharacter, scarf:playerAppearance.scarf, camera:cameraView,
  dog:BMCompanions.dog(), name:BMCompanions.name('dog'), savedCharacter:localStorage.getItem(characterKey),
  locker:JSON.parse(localStorage.getItem(lockerKey)), companions:JSON.parse(localStorage.getItem('bilmagic-companions-v2'))}));
async function persistence(browser, p) {
  const expected = await snapshot(p);
  assert.deepEqual([expected.character, expected.savedCharacter, expected.dog, expected.name], ['jc','jc','luna','Luna']);
  assert.equal(Object.keys(expected.locker.looks).length, 7);
  await p.reload();
  assert.deepEqual(await snapshot(p), expected, 'Profile changed across reload');
  report.persistence = {reload:true, character:expected.character, scarf:expected.scarf, dog:expected.dog, looks:Object.keys(expected.locker.looks)};
  const openSave = async q => { await q.click('#menu'); await q.click('#game-menu [data-bilmagic-save-menu]'); };
  await openSave(p);
  const [download] = await Promise.all([p.waitForEvent('download'), p.click('[data-export]')]);
  const buffer = fs.readFileSync(await download.path());
  const q = await freshPage(browser, 'import');
  await openSave(q);
  await q.setInputFiles('input[type=file]', {name:'soak.json', mimeType:'application/json', buffer});
  await Promise.all([q.waitForEvent('load'), q.click('[data-import]')]);
  assert.deepEqual(await snapshot(q), expected, 'Fresh-profile import changed saved data');
  report.persistence.cleanImport = true;
  await q.keyboard.press('Escape');
  await q.click('#menu');
  await q.click('#pet-center-open');
  for (const dog of ['mochi','biscuit','luna']) {
    await q.selectOption('#pc-dog', dog);
    const actual = await snapshot(q);
    assert.equal(actual.dog, dog);
    assert.deepEqual(actual.companions.pets.dog, expected.companions.kennel.rest[dog] ?? expected.companions.pets.dog);
  }
  report.persistence.inactiveDogsRestored = true;
}

async function run() {
  console.log('Evidence:', dir);
  const browser = await chromium.launch({channel:'chrome'});
  try {
    report.chrome = browser.version();
    const p = await freshPage(browser, 'soak');
    const cdp = await p.context().newCDPSession(p);
    // Only unlock the starter dog's roster in this disposable profile. All switches and movement use UI input.
    const bonds = await p.evaluate(() => {
      for (let i=0; i<6; i++) BMCompanions.bond('dog', i%2 ? 'Treat' : 'Pet');
      const real = recordFrame;
      recordFrame = (now,cost) => {
        real(now,cost);
        const s = window.__soak;
        if (!s) return;
        const t = performance.now();
        s.maxGapMs = Math.max(s.maxGapMs, t-(s.last ?? s.start));
        s.distance += Math.hypot(player.x-s.x, player.z-s.z);
        s.x = player.x; s.z = player.z; s.last = t; s.draws++;
      };
      return {mochi:JSON.parse(localStorage.getItem('bilmagic-companions-v2')).pets.dog.friendship};
    });
    const start = performance.now();
    let circuit = 0;
    do {
      const roster = rosters[circuit % 2];
      circuit++;
      for (const [i,map] of maps.entries()) {
        const character = roster[i], dog = dogs[i], scarf = ['#ba4236','#227670','#505bab','#ba4236'][i];
        await p.click('#start-free');
        await p.check(`input[name="warehouse-map"][value="${map}"]`);
        await p.click('#clock-in');
        assert.deepEqual(await p.evaluate(() => [currentMap, active, freePlay, warehouseCharacters.some(a => !!a.command)]), [map,true,true,false]);
        await equip(p, character, scarf, dog, bonds);
        const stats = await moveWindow(p, map, i%2 ? 'third' : 'first');
        report.windows.push({circuit, character, scarf, dog, ...stats});
        assert.deepEqual(report.errors, []);
        await p.keyboard.press('p');
        await p.click('#choose-shift');
      }
      await checkpoint(p, cdp, circuit);
      report.soakSeconds = round((performance.now() - start) / 1000);
    } while (circuit < 2 || report.soakSeconds < seconds);
    report.heldSeconds = round(report.windows.reduce((sum,w) => sum + w.ms,0) / 1000);
    report.draws = report.windows.reduce((sum,w) => sum + w.draws,0);
    report.bonds = bonds;
    await persistence(browser, p);
    assert.deepEqual(report.errors, []);
    report.status = 'pass';
    console.log('PASS', report.soakSeconds, 's;', report.windows.length, 'map windows;', report.heldSeconds, 's held;', report.draws, 'draws;', report.persistence);
  } catch (e) {
    if (page && !page.isClosed()) await page.screenshot({path:path.join(dir,'failure.png'), timeout:3000}).catch(() => {});
    throw e;
  } finally { await browser.close(); }
}
run().catch(e => {
  report.status = 'fail'; report.failure = e.stack; process.exitCode = 1; console.error(e);
}).finally(save);
