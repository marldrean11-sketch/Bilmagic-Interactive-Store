const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
  await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html');
  const open=async()=>{await p.click('#menu');await p.click('#pet-center-open')};await open();
  const selector='#pc-dog', picture=()=>p.evaluate(()=>document.querySelector('#pet-center canvas').toDataURL());
  assert.equal(await p.locator(selector).count(),1);assert(await p.locator(selector+' option[value=biscuit]').isDisabled());
  await p.evaluate(()=>{for(let i=0;i<6;i++)BMCompanions.bond('dog',i%2?'Treat':'Pet')});await p.reload();await open();
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('bilmagic-companions-v2')));
  const first=(await read()).pets.dog,images=[await picture()];
  for(const [kind,name] of [['biscuit','Biscuit'],['luna','Luna']]){
   await p.selectOption(selector,kind);assert.equal((await read()).pets.dog.name,name);images.push(await picture());
   await p.click('.pc-actions button:first-child');assert.equal((await read()).pets.dog.friendship,1);
   if(process.argv[2])await p.locator('#pet-center canvas').screenshot({path:process.argv[2]+'/'+kind+'.png'});
   await p.reload();await open();assert.equal(await p.inputValue(selector),kind);
  }
  assert.equal(new Set(images).size,3);await p.selectOption(selector,'mochi');assert.deepEqual((await read()).pets.dog,first);
  await p.reload();await p.click('#menu');await p.click('#game-menu [data-open-dialog="character-dialog"]');
  const preview=()=>p.evaluate(()=>byId('character-preview').toDataURL()),old=await preview();await p.selectOption('#locker-scarf','#ba4236');assert.notEqual(await preview(),old);await p.reload();assert.equal(await p.evaluate(()=>playerAppearance.scarf),'#ba4236');
  assert.deepEqual(errors,[]);console.log('PASS companion unlocks, distinct renders, saved bonds, restore original and neckerchief');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
