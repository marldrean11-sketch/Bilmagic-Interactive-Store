const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage(),url='http://127.0.0.1:4291/';p.setDefaultTimeout(30000);
  await p.goto(url);const keys=['bilmagic-locker-v2','bilmagic-graphics-v2','bill-magic-career-v1','bilmagic-career-v2','bilmagic-companions-v2'];
  const entries=[{version:2,looks:{maya:{skin:'#825438'}}},{version:2,bob:35},{credits:104,cleared:2,gear:{scanner:1}}];
  entries.push({version:2,xp:670,orders:8,cartons:8,items:16,quality:730,errors:0,perfect:2,tests:0,rush:0,specials:1,shifts:1,day:0,daily:0,weekly:0,goals:0,clean:2,bestClean:3,days:0,bestDays:0},
    {version:2,equipped:true,assist:true,pets:Object.fromEntries(['dog','cat','eighty'].map((k,i)=>[k,{name:['Boba','Pip','Eighty'][i],badge:i===0,friendship:7,last:''}]))});
  await p.evaluate(([keys,entries])=>keys.forEach((key,i)=>localStorage.setItem(key,JSON.stringify(entries[i]))),[keys,entries]);
  await p.locator('[data-bilmagic-save-menu]').first().click();const dl=p.waitForEvent('download');await p.click('[data-export]');
  const buffer=fs.readFileSync(await (await dl).path());
  for(const k of keys)assert(JSON.parse(buffer).entries.some(row=>row[0]===k),k+' not exported');
  const q=await browser.newPage();await q.goto(url);await q.locator('[data-bilmagic-save-menu]').first().click();
  await q.setInputFiles('input[type=file]',{name:'backup.json',mimeType:'application/json',buffer});
  await q.click('[data-import]');await q.waitForTimeout(1200);await q.goto(url+'bilmagic-pack-and-ship.html?mode=training');
  assert.deepEqual(await q.evaluate(()=>[playerAppearance.skin,optics.bob,career.credits,career.gear.scanner]),['#825438',35,104,1]);
  assert.deepEqual(await q.evaluate(()=>[BMProgress.summary().xp,BMCompanions.name('dog'),BMCompanions.badge('dog')]),[670,'Boba',true]);
  assert.match(await q.locator('#rank-strip').textContent(),/670 XP/);
  await q.evaluate(keys=>{localStorage.setItem(keys[0],'{broken');localStorage.setItem(keys[1],'{"version":999}')},keys);
  await q.reload();await q.evaluate(()=>{byId('locker-skin').onchange();document.querySelector('[data-optic=bob]').dispatchEvent(new Event('input'))});
  assert.deepEqual(await q.evaluate(keys=>keys.slice(0,2).map(k=>localStorage.getItem(k)),keys),['{broken','{"version":999}']);
  console.log('Backup import, legacy credits & gear, malformed locker and future optics preserved.');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
