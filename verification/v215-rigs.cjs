// Exercise the studio with the actual game roster in a disposable browser. No access to player profiles.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:848,height:512},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000);
  await page.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html');
  const price=await page.evaluate(()=>{const price=gearCatalog.scanner.levels[0].price;localStorage.setItem(careerKey,JSON.stringify({credits:price,gear:{scanner:0,tools:0,flashlight:0},cleared:2}));return price});
  await page.reload();await page.click('#start');await page.click('[data-gear=scanner]');await page.reload();
  assert(price>0);assert.deepEqual(await page.evaluate(()=>[career.credits,career.gear.scanner,career.cleared]),[0,1,2]);
  const samples=await page.evaluate(async()=>{
   const {Scene,Vector3}=await import('/bilmagic-media/studio/vendor/three.module.min.js');
   const {workshop}=await import('/bilmagic-media/studio/workshop.js');
   const {crew,companion}=await import('/bilmagic-media/studio/friends.js');
   const target=new Vector3(.029,.738,.195),gaps=[];
   for(const fine of [true,false])for(const [id,style] of Object.entries(playerCharacters)){
    const scene=new Scene(),k=workshop(scene,fine),human=crew(scene,k,id,{...style,scarf:'#ba4236',pack:'#b57627'});
    human.root.position.set(.78,.021,.18);human.root.rotation.y=-1.2;
    for(const breed of ['mochi','biscuit','luna','pip','eighty']){
     target.y=breed==='pip'?.646:.738;
     const dog=companion(scene,k,breed,breed,true);dog.root.position.set(breed==='pip'?-.48:-.61,0,.05);dog.root.rotation.y=.83;
     for(let i=0;i<=12;i++){
      const u=i/12;human.pose(i,u,target,1-u,i,u);dog.pose(i,u,target,u);scene.updateMatrixWorld(true);
      scene.traverse(m=>{if(!m.matrixWorld.elements.every(Number.isFinite))throw Error(`Invalid geometry for ${id} × ${breed}`)});
     }
     gaps.push(human.palm.localToWorld(new Vector3(0,.018,.054)).distanceTo(dog.paw.localToWorld(new Vector3(0,0,.063))));dog.root.removeFromParent();
    }
    k.dispose();
   }
   return gaps;
  });
  assert.equal(samples.length,70);assert(Math.max(...samples)<.001);
  // Reopen without changing the scene origin. Check complete teardown and continuity.
  await page.evaluate(()=>{BMCompanions.bond('dog','Pet');BMCompanions.bond('dog','Treat');setRenderMode('low')});
  await page.click('#menu');const cdp=await page.context().newCDPSession(page);const checkpoints=[];
  for(let i=0;i<4;i++){
   await page.click('#corner-open');
   // Do not keep a Playwright ElementHandle to the removed room across GC.
   await page.waitForFunction(()=>!!document.querySelector('.bm-visit[data-state=ready]'));
   await page.keyboard.press('Escape');await page.waitForSelector('#corner-room',{state:'detached'});
   await page.waitForTimeout(180);await cdp.send('HeapProfiler.collectGarbage');checkpoints.push({...await cdp.send('Memory.getDOMCounters'),heap:(await cdp.send('Runtime.getHeapUsage')).usedSize});
  }
  console.log(checkpoints);assert(checkpoints.at(-1).jsEventListeners<=checkpoints[0].jsEventListeners+5);assert(checkpoints.at(-1).heap<checkpoints[0].heap+8*1024*1024);
  assert(checkpoints.at(-1).nodes<=checkpoints[0].nodes+10);
  await page.evaluate(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:original.call(this,type,...args)}});
  await page.click('#corner-open');await page.waitForSelector('#corner-room p');await page.click('#corner-room button');await page.waitForSelector('#corner-room',{state:'detached'});
  await page.keyboard.press('Escape');await page.click('#start-free');await page.click('#clock-in');assert(await page.evaluate(()=>active&&freePlay&&canvas.width>0));
  assert.deepEqual(errors,[]);console.log('PASS scanner purchase, 70 contact pairs, repeated reduced-motion visits, WebGL denial and return to Free Play');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
