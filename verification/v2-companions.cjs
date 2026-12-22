// Run with playwright-core on NODE_PATH, Chrome and the local BILMAGIC server.
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright-core');
const root = join(__dirname, '..');
const pageName = 'bilmagic-pack-and-ship.html';
const url = new URL(pageName, process.env.BM_BASE || 'http://127.0.0.1:4291/').href;
const key = 'bilmagic-companions-v2';

async function test() {
  const html = readFileSync(join(root, pageName), 'utf8');
  const script = '<script defer src="bilmagic-media/companions.js"></script>';
  assert(html.indexOf(script) > html.indexOf('bilmagic-media/warehouse.js'), 'Missing deferred companions integration');
  assert(existsSync(join(root, 'bilmagic-media/companions.js')));
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:1280,height:720}});
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', e => { if (e.type() === 'error') errors.push(e.text()); });
    const center = page.getByRole('dialog', {name:'Pet Center', exact:true});
    const button = name => center.getByRole('button', {name, exact:true});
    const open = async () => {
      await page.click('#menu');
      await page.locator('#game-menu [data-open-dialog="character-dialog"] + #pet-center-open').click();
      await center.waitFor();
    };
    const save = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
    await page.goto(url);
    await open();
    for (const name of ['Mochi','Pip','Eighty']) {
      await button(name).click();
      assert.equal(await button(name).getAttribute('aria-pressed'),'true');
    }
    assert.equal(await save(),null, 'Browsing should not create a save');
    await page.keyboard.press('Escape');
    await center.waitFor({state:'hidden'});
    assert(await page.locator('#pet-center-open').evaluate(el => el === document.activeElement));
    await page.click('#pet-center-open');
    await button('Close Pet Center').click();
    assert(await page.locator('#game-menu').isVisible());
    await page.keyboard.press('Escape');
    console.log('PASS menu, selection, Escape, focus and close');
    const otherSaves = () => page.evaluate(k => Object.fromEntries(Object.entries(localStorage).filter(([name])=>name!==k)),key);
    await open();
    const before = await otherSaves();
    await button('Mochi').click();
    const name = center.getByRole('textbox',{name:'Companion name'});
    assert.equal(await name.count(),1,'Missing rename control');
    await name.fill('    ');
    await button('Rename').click();
    assert.equal(await save(), null);
    await name.fill(' Luna ');
    await name.press('Enter');
    assert.equal((await save()).pets.dog.name,'Luna');
    assert(await button('High five').isDisabled());
    assert(await button('Equip sun badge').isDisabled());
    await button('Pet').click();
    await button('Treat').click();
    assert.equal((await save()).pets.dog.friendship,3);
    await button('High five').click();
    await button('Spin').click();
    await button('Equip sun badge').click();
    const data = await save();
    assert.equal(data.version,2);
    assert.equal(data.pets.dog.badge,true);
    assert.equal(data.pets.cat.friendship,0);
    await button('Pip').click();
    await button('Pet').click();
    assert.equal((await save()).pets.cat.friendship,1);
    await button('Eighty').click();
    assert.equal((await save()).equipped,false);
    await button('Equip Eighty').click();
    await button('Polish').click();
    assert.equal((await save()).equipped,true);
    assert.deepEqual(await otherSaves(), before,'Pet Center modified another save');
    await page.reload();
    await open();
    await button('Luna').click();
    assert(await button('Remove sun badge').isEnabled());
    await button('Eighty').click();
    await button('Unequip Eighty').click();
    const valid = await save();
    assert.equal(valid.equipped,false);
    for (const raw of ['{',JSON.stringify({...valid,version:3}),JSON.stringify({...valid,pets:{...valid.pets,dog:{...data.pets.dog,friendship:-1}}})]) {
      await page.evaluate(([k,v]) => localStorage.setItem(k,v),[key,raw]);
      await page.reload();
      await open();
      await button('Pet').click();
      assert.equal(await page.evaluate(k => localStorage.getItem(k),key),raw,'Damaged or future save was overwritten');
      assert.match(await center.innerText(), /session only/i);
    }
    console.log('PASS rename, care, unlocks, equipment, reload, save isolation and guard');
    await page.evaluate(([k,v]) => localStorage.setItem(k,JSON.stringify(v)),[key,valid]);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.reload();
    await open();
    const portrait = () => center.locator('canvas').evaluate(el => el.toDataURL());
    const stills = new Set();
    for (const pet of ['Luna','Pip','Eighty']) {
      await button(pet).click();
      assert(await center.locator('canvas').evaluate(el => el.getContext('2d').getImageData(0,0,el.width,el.height).data.some(v=>v)),`Blank portrait: ${pet}`);
      stills.add(await portrait());
      if (pet !== 'Eighty') {
        // Both eyes must survive painter sorting at the preview's three-quarter angle.
        const glints = await center.locator('canvas').evaluate(el => {
          const {data} = el.getContext('2d').getImageData(0,0,el.width,el.height);
          const lit = new Set();
          for (let n=0;n<data.length;n+=4) if (data[n]>225 && data[n+1]>225 && data[n+2]>217 && data[n+3]>220) lit.add((n/4)%el.width);
          return [...lit].filter(x=>!lit.has(x-1)).length;
        });
        assert.equal(glints,2,`${pet} needs two visible eyes`);
      }
      if (process.env.BM_PET_SHOTS) await center.screenshot({path:join(process.env.BM_PET_SHOTS,`pet-${pet}.png`)});
    }
    assert.equal(stills.size,3);
    const still = await portrait();
    await page.waitForTimeout(200);
    assert(still === await portrait(),'Reduced motion must stop the preview');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await button('Spin').click();
    await page.waitForTimeout(180);
    assert(still !== await portrait(),'Preview should animate');
    for (const [width,height] of [[320,568],[390,844],[844,390]]) {
      await page.setViewportSize({width,height});
      await button('Polish').click();
      assert(await center.evaluate(el=>el.scrollWidth<=el.clientWidth && el.getBoundingClientRect().height <= innerHeight));
      assert(await button('Close Pet Center').evaluate(el=>el.getBoundingClientRect().top>=0));
      if (process.env.BM_PET_SHOTS) await page.screenshot({path:join(process.env.BM_PET_SHOTS,`pet-${width}.png`)});
    }
    console.log('PASS portraits, reduced motion, mobile and landscape fit');
    await page.setViewportSize({width:1280,height:720});
    await page.goto(url+'?mode=free');
    await page.click('#clock-in');
    const helper = () => page.evaluate(() => {
      drawScene();
      const face = faces.find(face=>face.companion==='eighty');
      return face ? {angle:face.compass,paint:typeof face.art} : null;
    });
    assert.equal(await helper(),null);
    await open();
    const paused = () => page.evaluate(()=>[characterTime, remaining, {...player}, score, career.credits]);
    const snapshot = await paused();
    await button('Eighty').click();
    await button('Equip Eighty').click();
    assert.deepEqual(await paused(),snapshot,'Paused game advanced during pet care');
    await button('Close Pet Center').click();
    await page.click('#menu-resume');
    const compass = await helper();
    assert.equal(compass?.paint,'function','Equipped Eighty missing from scene');
    assert(Number.isFinite(compass.angle));
    await page.evaluate(()=>{player.yaw+=.5;});
    assert(Math.abs((await helper()).angle-compass.angle+.5)<.01,'Compass must turn relative to camera');
    if (process.env.BM_PET_SHOTS) await page.screenshot({path:join(process.env.BM_PET_SHOTS,'pet-shift.png')});
    await open();
    await center.getByRole('checkbox',{name:'Task compass'}).uncheck();
    await button('Close Pet Center').click();
    await page.click('#menu-resume');
    assert.equal((await helper()).angle,null);
    console.log('PASS opt-in helper, compass, pause and player isolation');
    const live = await page.evaluate(k=>{
      const result = {};
      const aim = kind => {
        const animal = warehouseCharacters.find(actor=>actor.style.kind===kind);
        const pose = characterPose(animal,characterTime);
        Object.assign(player,{x:pose.x,z:pose.z-1,y:pose.y,pitch:Math.atan2(pose.y+animal.style.height*.62-1.56,1),yaw:0});
      };
      const friendship = kind=>JSON.parse(localStorage.getItem(k)).pets[kind].friendship;
      for (const kind of ['dog','cat']) {
        resetShift(true,false,true);
        aim(kind);
        const start = friendship(kind);
        const ok = interactWithPet();
        const greeting = byId('notice').textContent;
        interactWithPet();
        drawScene();
        const tag = faces.some(f=>f.label===JSON.parse(localStorage.getItem(k)).pets[kind].name);
        result[kind] = {ok,greeting,tag,pose:playerPetAction?.kind,delta:friendship(kind)-start};
        if(kind==='cat') result.noCatFetch = !interactWithPet(true);
      }
      resetShift(true,false,true);
      aim('dog');
      result.started = interactWithPet(true) && !!dogFetch;
      if (dogFetch) {
        characterTime += dogFetch.windup+fetchFlightTime+dogFetch.travel*2+.1;
        updateCharacterActivities(performance.now());
      }
      result.back = !dogFetch && JSON.parse(localStorage.getItem(k)).pets.dog.last === 'Fetch';
      return result;
    },key);
    for (const kind of ['dog','cat']) {
      const entry = live[kind];
      assert(entry.ok && entry.tag && entry.pose===`pet-${kind}`,JSON.stringify(live));
      assert.match(entry.greeting,kind==='dog' ? /Luna/ : /Pip/);
      assert.equal(entry.delta,kind==='dog' ? 2 : 1,'Repeated input should not double-count a stroke');
    }
    assert(live.noCatFetch && live.started && live.back, JSON.stringify(live));
    console.log('PASS on-shift renames, petting, stroke deduplication, dog-only fetch and return');
    await open();
    await button('Eighty').click();
    await center.getByRole('checkbox',{name:'Task compass'}).check();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(url+'?mode=training');
    for (const [width,height] of [[844,390],[390,844],[320,568],[1280,720]]) {
      await page.setViewportSize({width,height});
      await page.waitForTimeout(350);
      const overlap = await page.evaluate(()=>{
        drawScene();
        const face = faces.find(f=>f.companion==='eighty');
        if (!face) return ['missing'];
        const camera = gameCamera(), [u,v,w] = projectFromCamera(face.center,camera), screen = canvas.getBoundingClientRect();
        const px = screen.left+screen.width*(.5+u*cameraFocalLength(camera)/w/width);
        const py = screen.top+screen.height*(.5-v*cameraFocalLength(camera)/w/height);
        const r = Math.min(screen.height*.039,screen.width*.05);
        return [...document.querySelectorAll('#view > :not(canvas,.grain)')].filter(el=>{
          const rect = el.getBoundingClientRect();
          return rect.width && rect.height && rect.left<px+r && rect.right>px-r && rect.top<py+r && rect.bottom>py-r;
        }).map(el=>el.id||el.className);
      });
      assert.deepEqual(overlap,[],`Helper clashes with HUD at ${width}×${height}: ${overlap}`);
    }
    console.log('PASS training helper clearance in portrait, landscape and desktop');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
}
test().catch(e => { console.error(e); process.exitCode = 1; });
