// node verification/v215-corner.cjs [external evidence directory]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});
 try{
  const p=await b.newPage({viewport:{width:1366,height:768},hasTouch:true}),errors=[];
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  p.on('console',m=>{if(['warning','error'].includes(m.type())&&!m.text().includes('GPU stall'))console.log(m.text().slice(0,300))});p.setDefaultTimeout(18000);
  const base='http://127.0.0.1:4291/bilmagic-pack-and-ship.html';
  const state=s=>p.waitForSelector('.bm-visit[data-state='+s+']'),leave=async()=>{await p.click('.bm-visit header button');await p.waitForSelector('#corner-room',{state:'detached'})};
  const shot=async id=>{if(process.argv[2])await p.screenshot({path:path.join(process.argv[2],id+'.jpg'),quality:94})};
  await p.goto(base);await p.click('#menu');await p.click('#corner-open');await state('locked');assert.equal(await p.getAttribute('.bm-visit','data-breed'),'mochi');assert(await p.isDisabled('#bm-five'));await leave();
  await p.click('#pet-center-open');
  assert(await p.locator('#pc-dog option[value=biscuit]').evaluate(option=>option.disabled && option.matches(':disabled')));
  for(const i of [1,2,1])await p.click('.pc-actions button:nth-child('+i+')');
  await p.selectOption('#pc-dog','biscuit');assert(await p.isDisabled('.pc-actions button:nth-child(4)'));
  for(const i of [1,2])await p.click('.pc-actions button:nth-child('+i+')');
  await p.goto(base+'?mode=free');await p.click('#clock-in');
  await p.evaluate(()=>{setRenderMode('high');Object.assign(player,{x:-6.74,z:19.32,yaw:0,pitch:-.17});if(walkBlocked(player.x,player.z))throw Error('blocked');});
  await p.keyboard.down('w');await p.waitForSelector('#corner-enter');await p.keyboard.up('w');await p.waitForTimeout(500);
  const snapshot=()=>p.evaluate(()=>[player.x,player.z,player.yaw,remaining,held,cameraView,currentMap]);const before=await snapshot();
  const t=Date.now();await p.keyboard.press('e');await state('ready');console.log('Ready ms',Date.now()-t);await shot('corner');
  await p.keyboard.down('d');await state('away');await p.keyboard.up('d');assert(await p.isDisabled('#bm-five'));
  await p.keyboard.down('a');await state('ready');await p.keyboard.up('a');
  // Pause further animation requests after a real contact frame so software rasterizers can capture it.
  await p.evaluate(()=>{const raf=window.requestAnimationFrame.bind(window);window.times=[];window.requestAnimationFrame=fn=>{
   if(fn.name!=='draw')return raf(fn);times.push(performance.now());
   if(window.freeze&&document.querySelector('.bm-visit[data-state=contact]')){window.resume=()=>{window.freeze=false;raf(fn)};return -1}return raf(fn)};window.freeze=true});
  await p.keyboard.press('e');await state('contact');await shot('contact');
  const data=await p.evaluate(()=>({...document.querySelector('.bm-visit').dataset}));console.log(data);assert.equal(data.actor,'maya');assert.equal(data.breed,'biscuit');assert(+data.gap<.001);
  await p.evaluate(()=>resume());await p.mouse.move(400,420);await p.mouse.down();await p.mouse.move(514,420);await p.mouse.up();await state('ready');await shot('orbit');
  console.log('Draw sample',await p.evaluate(()=>{const d=times.slice(1).map((x,i)=>x-times[i]).sort((a,b)=>a-b),c=document.querySelector('.bm-visit canvas');return {n:d.length,fps:d.length*1000/(times.at(-1)-times[0]),p95:d[Math.ceil(.95*d.length)-1],heap:performance.memory.usedJSHeapSize,canvas:[c.width,c.height]}}));
  await leave();assert.deepEqual(await snapshot(),before);
  await p.setViewportSize({width:390,height:844});await p.evaluate(()=>setRenderMode('auto'));await p.tap('#corner-enter');await state('ready');await p.evaluate(()=>window.freeze=true);await p.tap('#bm-five');await state('contact');await shot('phone');await p.evaluate(()=>resume());await leave();
  await p.reload();assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage['bilmagic-companions-v2']);return [BMCompanions.dog(),s.pets.dog.friendship,s.kennel.rest.mochi.friendship]}),['biscuit',6,5]);
  assert.deepEqual(errors,[]);console.log('PASS lock, care, walking, high five, contact, camera, shift restore, touch, saved bonds');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
