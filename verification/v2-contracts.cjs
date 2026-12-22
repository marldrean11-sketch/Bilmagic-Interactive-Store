const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html');
  assert.equal(await p.locator('#contracts').count(),1,'Challenge selector');
  for(const mode of ['rush','sale','night','precision','pets']){
   await p.click('#contracts');await p.click('[data-contract='+mode+']');
   const result=await p.evaluate(()=>{
    const signature=JSON.stringify(orders);retryCurrentShift();
    return [freePlay,contract.id,orders.length,orders.every(o=>packingSolver(o.items.concat(o.special==='fragile'?['divider']:[]))(0)),JSON.stringify(orders)===signature,
     contract.id==='sale'?orders.every(o=>o.special==='gift'):contract.id==='rush'?orders.every(o=>o.items.length>=4)&&remaining===540:
     contract.id==='precision'?orders.every(o=>o.special==='fragile'):contract.id==='night'?orders.every(o=>o.lightsOut)&&currentMap==='power-annex':contract.visited.size===0];
   });assert.deepEqual(result,[true,mode,5,true,true,true]);
   await p.evaluate(()=>returnToShiftPicker());assert.equal(await p.evaluate(()=>contract),null);
  }
  assert.deepEqual(errors,[]);console.log('Five contract starts, routes, packing solvability, retries and cleanup passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
