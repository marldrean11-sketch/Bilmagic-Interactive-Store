// Local comparison: node verification/living-benchmark.cjs [new output directory] [port]
// One fresh profile, four sequential sample windows, no competing browser tests.
const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const output=process.argv[2],port=Number(process.argv[3]||4291);
const views={warehouse:[0,17.62,0,.035],'cross-dock':[7.31,18.92,-.55,.035],'power-annex':[4.23,18.92,.22,.035],mezzanine:[-1.48,5.68,.14,.16]};
(async()=>{
 if(output)fs.mkdirSync(output);
 const b=await chromium.launch({channel:'chrome'}),results=[],errors=[];
 try{
  const p=await b.newPage({viewport:{width:1366,height:768}});
  // Optional reference tree: do not run a second HTTP server over a full recovery backup.
  const source=process.env.BM_REFERENCE;
  if(source)await p.route('**/*',route=>{
    const url=new URL(route.request().url()),file=url.pathname.slice(1);
    if(url.origin!==`http://127.0.0.1:${port}`||! /^(bilmagic-pack-and-ship\.html|bilmagic-save-transfer\.js|bilmagic-media\/[\w.-]+\.(?:css|js|svg|webp))$/.test(file)){
      errors.push('Unexpected reference request: '+url.pathname);return route.abort();
    }
    return route.fulfill({path:path.join(source,file)});
  });
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await p.goto(`http://127.0.0.1:${port}/bilmagic-pack-and-ship.html?mode=free`);await p.click('#clock-in');
  await p.evaluate(()=>{
    window.samples=[];window.baseHeading=0;
    const rec=recordFrame,step=move;
    recordFrame=(now,cost)=>{samples.push(now);rec(now,cost)};
    move=dt=>{step(dt);player.yaw=baseHeading+.14*Math.sin(performance.now()/600)};
  });
  for(const [map,view] of Object.entries(views)){
    await p.evaluate(([map,[x,z,yaw,pitch]])=>{
      freePlayMap=map;resetShift(true,false,true);setCameraView('first',false);
      baseHeading=yaw;Object.assign(player,{x,z,yaw,pitch});setRenderMode('auto');
    },[map,view]);
    await p.waitForTimeout(2300);await p.evaluate(()=>{samples.length=0});await p.waitForTimeout(3200);
    const row=await p.evaluate(()=>{
      const deltas=samples.slice(1).map((t,i)=>t-samples[i]).sort((a,b)=>a-b);
      if(!deltas.length)throw Error('No frame intervals');
      return {currentMap,renderMode,width,height,fps:+(1000*deltas.length/(samples.at(-1)-samples[0])).toFixed(1),p95ms:+deltas[Math.floor(deltas.length*.95)].toFixed(1),heapMiB:Math.round(performance.memory.usedJSHeapSize/1048576)};
    });
    assert.equal(row.currentMap,map);results.push(row);console.log(row);
    if(output)for(const camera of ['first','third']){
      await p.evaluate(camera=>setCameraView(camera,false),camera);await p.waitForTimeout(440);
      await p.screenshot({path:path.join(output,`${map}-${camera}.jpg`),quality:90});
    }
  }
  assert.deepEqual(errors,[]);
  if(output)fs.writeFileSync(path.join(output,'measurements.json'),JSON.stringify(results,null,2));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
