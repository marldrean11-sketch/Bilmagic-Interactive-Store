const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
  await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html');
  await p.evaluate(()=>localStorage.setItem(careerKey,JSON.stringify({credits:101,gear:{scanner:1,flashlight:0,tools:0},cleared:2})));await p.reload();
  await p.click('#menu');await p.click('#game-menu [data-open-dialog="character-dialog"]');
  const selections={hair:'#b86831',boots:'#77392c',trousers:'#214959',pack:'#b57627'};
  for(const [id,color] of Object.entries(selections)){
   const before=await p.evaluate(()=>byId('character-preview').toDataURL());
   await p.selectOption('#locker-'+id,color);
   assert.notEqual(await p.evaluate(()=>byId('character-preview').toDataURL()),before,id+' not drawn');
  }
  await p.selectOption('#wardrobe-outfit','dock-cobalt');const buy='[data-wardrobe-equip=outfit]';
  await p.click(buy);await p.waitForSelector('#confirm-look[open]');await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(()=>career.credits),101);
  await p.click(buy);await p.click('#buy-look');await p.waitForFunction(()=>career.credits===26);
  await p.reload();assert.deepEqual(await p.evaluate(()=>lockerColors()),selections);
  assert.deepEqual(await p.evaluate(()=>[career.credits,career.cleared,career.gear.scanner,playerAppearance.vest]),[26,2,1,'#75b6f4']);
  assert.deepEqual(errors,[]);console.log('PASS locker preview, cancel, confirmed purchase, save and reload');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
