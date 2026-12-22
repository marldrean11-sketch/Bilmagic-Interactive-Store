// NODE_PATH=<playwright-core parent> node verification/v2-career.cjs [base URL]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium} = require('playwright-core');
const key = 'bilmagic-career-v2';
const url = new URL('bilmagic-pack-and-ship.html', process.argv[2] || 'http://127.0.0.1:4291/').href;

(async () => {
  const html = fs.readFileSync('bilmagic-pack-and-ship.html', 'utf8');
  assert.match(html.match(/<script defer src="bilmagic-media\/[^" ]+"><\/script>/g).join(' '), /career\.js"><\/script> <script defer src="bilmagic-media\/warehouse\.js/);
  assert.ok(fs.existsSync('bilmagic-media/career.js'));
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const context = await browser.newContext({reducedMotion:'reduce'});
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.url().includes('career.js') && response.status() >= 400) errors.push(response.status()); });
    const day = n => page.clock.setFixedTime(new Date(Date.UTC(2026, 0, n, 12)));
    await day(10); // Saturday
    await page.goto(url);
    const summary = () => page.evaluate(() => window.BMProgress.summary());
    const raw = () => page.evaluate(k => localStorage.getItem(k), key);
    assert.deepEqual(await summary(), {level:1, xp:0, rank:'Warehouse Trainee'});
    assert.equal(await raw(), null, 'idle preview must not write progress');
    await page.click('#menu');
    await page.getByRole('button', {name:/Career/}).click();
    const dialog = page.getByRole('dialog', {name:'Career'});
    assert.match(await dialog.innerText(), /Trainee/);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'career-menu');
    await page.keyboard.press('Escape');
    console.log('PASS career summary, idle state and accessible menu');
    const state = async () => JSON.parse(await raw());
    const setup = () => page.evaluate(() => {
      window.updates = [];
      window.addEventListener('bm-career', e => updates.push(e.detail));
      window.dock = () => stations.find(station => station.type === 'dock');
      window.begin = (mode = 'timed') => {
        resetShift(true, mode === 'training', mode === 'free', mode === 'daily' ? manifestFor() : null);
        shiftReady = null;
      };
      window.testBox = parts => ({parts, lifted:true, sealed:true, labeled:true});
      window.ship = ({errors=0, loose=false, seconds=45, fragile=false, test, rush=false}={}) => {
        ticket = {...orders[orderIndex], items:['chalk', fragile ? 'set' : 'tips'], special:null,
          groups:null, rush:rush ? 90 : undefined};
        orders[orderIndex] = ticket;
        pack = testBox([{id:'chalk', x:0, y:0}, {id:ticket.items[1], x:loose?3:1, y:0, wrapped:fragile, padded:test}]);
        if (test !== undefined) pack.testResult = parcelStability();
        for (let n=0; n<errors; n++) recordAccuracyError();
        recapTimes.packing += seconds * 1000;
        printedAt = remaining + seconds;
        receive({id:'parcel'});
        shipHeldParcel(dock());
      };
    });
    await setup();
    await page.evaluate(() => {
      begin();
      shipHeldParcel(dock()); // no sealed order
    });
    assert.equal(await raw(), null);
    await page.evaluate(() => ship());
    const first = await state();
    assert.ok(first?.xp > 0, 'a confirmed order must earn XP');
    assert.equal(first.version, 2);
    assert.equal(first.orders, 1);
    assert.equal(first.quality, 100);
    assert.equal(await page.evaluate(() => career.credits), 18);
    assert.deepEqual(await page.evaluate(() => updates.at(-1)), await summary());
    await page.evaluate(() => ship({errors:1, loose:true, seconds:180}));
    const second = await state();
    assert.ok(second.xp - first.xp < first.xp && second.quality < 200);
    await page.evaluate(() => ship({fragile:true, test:false}));
    const failed = await state();
    await page.evaluate(() => ship({fragile:true, test:true, rush:true}));
    const passed = await state();
    assert.ok(passed.quality - failed.quality > failed.quality - second.quality);
    assert.equal(passed.tests, 1);
    assert.equal(passed.rush, 1);
    const partialXP = await page.evaluate(() => {
      ticket = {...orders[4], special:'club', items:['tips','chalk'], groups:[['tips'],['chalk']]};
      orders[4] = ticket;
      closedCartons = ticket.items.map((id, i) => { receive({id:'parcel', number:i+1}); return testBox([{id,x:0,y:0}]); });
      shipHeldParcel(dock());
      return BMProgress.summary().xp;
    });
    assert.equal(partialXP, passed.xp, 'club first scan must not count as a shipment');
    await page.evaluate(() => shipHeldParcel(dock()));
    const final = await state();
    assert.equal(final.orders, 5);
    assert.equal(final.cartons, 6);
    assert.equal(final.shifts, 1);
    const report = page.locator('#career-report');
    assert.match(await report.innerText(), new RegExp(`\\+${final.xp} XP`));
    await report.getByRole('button', {name:/Career/}).click();
    assert.match(await dialog.innerText(), /Protection/);
    const ratings = await dialog.locator('.slip .satisfaction').allTextContents();
    assert.equal(ratings.length,5);
    assert.match(ratings[0],/5.0\/5/);
    assert.doesNotMatch(ratings[1],/5.0\/5/);
    assert.match(ratings[2],/protection/i);
    assert.match(await report.innerText(),/Satisfaction/);
    await dialog.getByRole('button', {name:/Close/}).click();
    await page.click('#retry-shift');
    await page.evaluate(() => finishShift());
    assert.match(await report.innerText(), /No orders/);
    assert.deepEqual(await state(), final, 'retry and timeout cannot mint rewards');
    await page.reload();
    assert.equal((await summary()).xp, final.xp);
    console.log('PASS real dispatch, packing quality, two-carton payout, report, timeout and reload');
    assert.equal(final.goals, 1);
    assert.equal(final.clean, 3);
    assert.equal(final.days, 1);
    const wallet = () => page.evaluate(() => localStorage.getItem('bill-magic-career-v1'));
    const before = await wallet();
    await setup();
    await day(11);
    await page.evaluate(() => {
      for (const mode of ['daily', 'free']) { begin(mode); ship(); ship(); ship(); }
    });
    const sunday = await state();
    assert.equal(sunday.goals, 3, 'one new daily and one weekly goal');
    assert.equal(sunday.xp - final.xp, 3 * (63 + 53) + 50 + 150);
    assert.equal(sunday.days, 2);
    assert.equal(sunday.clean, 9);
    assert.equal(await wallet(), before);
    await day(12);
    await page.evaluate(() => { begin('free'); ship({errors:1}); });
    const monday = await state();
    assert.equal(monday.weekly, 0, 'Monday starts a new week');
    assert.equal(monday.daily, 1);
    assert.equal(monday.clean, 0);
    assert.equal(monday.days, 3);
    await day(14);
    await page.evaluate(() => ship());
    assert.equal((await state()).days, 1);
    await page.evaluate(() => resetShift(false));
    await page.setViewportSize({width:320,height:640});
    await page.click('#menu');
    await page.click('#career-menu');
    assert.match(await dialog.innerText(), /Achievements/);
    assert.match(await dialog.innerText(), /First dispatch/);
    assert.match(await dialog.innerText(), /Weekly/);
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    console.log('PASS UTC daily and weekly rewards, streaks, Daily/Free balance, mobile stats');
    await page.setViewportSize({width:1280,height:800});
    await page.evaluate(() => {
      begin('training');
      ticket = trainingOrders[0];
      const useAtBench = id => {
        if (id) receive({id,rotated:false});
        else selectItem(null);
        const failure = benchAction();
        if (failure) throw Error(failure);
      };
      for (const id of ['carton','chalk','set','wrap',null,'sticker',null]) useAtBench(id);
      openParcelInspection(dock());
    });
    await page.click('#run-parcel-test');
    assert.equal(await page.isDisabled('#ship-tested-parcel'), true);
    await page.click('#return-test-parcel');
    await page.evaluate(() => {
      for (const id of ['parcel','wrap',null,null]) {
        if (id === 'wrap') receive({id});
        if (!id) selectItem(null);
        const failure = benchAction();
        if (failure) throw Error(failure);
      }
      openParcelInspection(dock());
    });
    await page.click('#run-parcel-test');
    await page.click('#ship-tested-parcel');
    assert.match(await report.innerText(), /packing quality/);
    assert.equal((await state()).tests, monday.tests + 1);
    assert.equal(await wallet(), before);
    console.log('PASS training: bench, failed test, repack and successful dispatch');
    await page.click('#report-choose');
    const profile = await state();
    const peer = await page.context().newPage();
    await peer.goto(new URL('bilmagic-media/career.js',url).href);
    const replace = text => peer.evaluate(([k,text]) => localStorage.setItem(k,text), [key,text]);
    for (const [level,rank] of [[5,'Warehouse Trainee'],[6,'Order Picker'],[11,'Packing Specialist'],
      [16,'Dispatch Officer'],[21,'Senior Associate'],[26,'Team Leader'],[31,'Warehouse Supervisor'],
      [41,'Operations Manager'],[50,'BILMAGIC Legend'],[60,'BILMAGIC Legend']]) {
      const xp = 300*(level-1);
      await replace(JSON.stringify({...profile,xp}));
      await page.waitForFunction(xp => BMProgress.summary().xp === xp, xp);
      assert.deepEqual(await summary(), {xp,level:Math.min(level,50),rank});
    }
    for (const text of ['{', JSON.stringify({...profile,xp:-1}), JSON.stringify({...profile,version:3})]) {
      await replace(text);
      await page.reload();
      await setup();
      assert.equal((await summary()).xp,0);
      await page.evaluate(() => { begin('free'); ship(); });
      assert.equal(await raw(), text);
      assert.ok((await summary()).xp > 0);
    }
    console.log('PASS rank boundaries, cross-tab refresh, malformed and future saves preserved');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
