// Isolated Chrome profile. Optional first argument is a screenshot prefix.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1040,height:660},hasTouch:true});
  p.setDefaultTimeout(20000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const state=s=>p.waitForSelector('.bm-visit[data-state='+s+']');
  const save=()=>p.evaluate(()=>JSON.parse(localStorage['bilmagic-companions-v2']));
  const close=async()=>{await p.keyboard.press('Escape');await p.waitForSelector('#corner-room',{state:'detached'})};
  const open=async()=>{await p.click('#menu');await p.click('#pet-center-open');await p.click('[data-kind=eighty]')};
  const visit=async()=>{await p.click('#pc-visit');await state('ready');assert.equal(await p.innerText('#bm-five').then(t=>t.includes('Glove bump')),true)};
  const shot=async suffix=>{if(process.argv[2])await p.screenshot({path:process.argv[2]+suffix+'.jpg',quality:93})};
  await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html?mode=free');
  await p.click('#clock-in');
  await p.evaluate(()=>{setRenderMode('medium');BMCompanions.bond('cat','Paw greeting')});
  await open();
  const initial=await save();assert(!initial.equipped&&initial.assist);
  await visit();await shot('');
  await p.keyboard.press('e');await state('moving');await p.keyboard.press('x');await state('ready');
  assert.deepEqual(await save(),initial);
  await p.keyboard.press('e');await state('contact');await shot('-bump');
  assert(Number(await p.getAttribute('.bm-visit','data-gap'))<.001);
  await p.keyboard.press('e');await state('ready');await close();
  initial.pets.eighty.friendship=1;initial.pets.eighty.last='Glove bump';
  assert.deepEqual(await save(),initial);
  await p.click('.pc-helper button');await p.uncheck('.pc-toggle input');
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.setViewportSize({width:390,height:844});
  await visit();await p.tap('#bm-five');await state('contact');await shot('-touch');await close();
  initial.equipped=true;initial.assist=false;initial.pets.eighty.friendship=2;
  assert.deepEqual(await save(),initial);
  await p.reload();
  assert.deepEqual(await p.evaluate(()=>['dog','cat','eighty'].map(k=>BMCompanions.friendship(k).score)),[0,1,2]);
  assert.deepEqual(await save(),initial);assert.deepEqual(errors,[]);
  console.log('PASS Eighty cancellation, contact, touch, independent helper and compass settings, Pip and Eighty reload');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
