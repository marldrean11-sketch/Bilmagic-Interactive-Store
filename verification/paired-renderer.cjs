// Compare isolated baseline (port 4292, public files only) and working (4291) servers.
// node verification/paired-renderer.cjs <new-json-path> [medium|auto]
const {chromium}=require('playwright-core');
const fs=require('node:fs'), assert=require('node:assert/strict');
const output=process.argv[2],preset=process.argv[3]||'medium';
const views={warehouse:[0,17.62,0,.035],'cross-dock':[7.31,18.92,-.55,.035],'power-annex':[4.23,18.92,.22,.035],mezzanine:[-1.48,5.68,.14,.16]};
async function sweep(browser,port,map,pass){
  const p=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1,reducedMotion:'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  try{
    await p.goto(`http://127.0.0.1:${port}/bilmagic-pack-and-ship.html?mode=free`);
    await p.click('#clock-in');
    await p.evaluate(([key,mode,[x,z,yaw,pitch]])=>{
      freePlayMap=key;resetShift(true,false,true);setCameraView('first',false);
      Object.assign(player,{x,z,y:0,yaw,pitch});setRenderMode(mode);
      const record=recordFrame,step=move;
      window.samples=[];window.startPan=performance.now();
      move=dt=>{step(dt);player.yaw=yaw+.14*Math.sin((performance.now()-startPan)/600)};
      recordFrame=(t,cost)=>{samples.push([t,cost,width,height]);record(t,cost)};
    },[map,preset,views[map]]);
    await p.waitForTimeout(3000);
    await p.evaluate(()=>{startPan=performance.now();samples.length=0});
    await p.waitForTimeout(6000);
    const row=await p.evaluate(()=>{
      const delta=samples.slice(1).map(([t],i)=>t-samples[i][0]).sort((a,b)=>a-b),n=delta.length;
      if(n<5||delta[0]<=0)throw Error('Invalid draw timestamps');
      const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
      const sizes={};for(const [,,w,h] of samples){const k=w+'x'+h;sizes[k]=(sizes[k]||0)+1}
      return {load:performance.getEntriesByType("navigation")[0].loadEventEnd,median:delta[Math.ceil(n*.5)-1],p99:delta[Math.ceil(n*.99)-1],map:currentMap,preset:renderMode,cap:fpsLimit,view:cameraView,sizes,
        seconds:(samples.at(-1)[0]-samples[0][0])/1000,fps:1000/mean(delta),minimum:1000/delta.at(-1),
        low:1000/mean(delta.slice(-Math.ceil(n*.01))),p95:delta[Math.ceil(.95*n)-1],
        submit:mean(samples.map(v=>v[1])),heap:performance.memory.usedJSHeapSize/1048576,delta};
    });
    assert.deepEqual(errors,[]);assert.deepEqual([row.map,row.preset,row.view,row.cap],[map,preset,'first','uncapped']);
    if(preset==='medium')assert.deepEqual(Object.keys(row.sizes),['827x504']);
    return {pass,port,...row};
  }finally{await p.close()}
}
(async()=>{
  assert(output&&!fs.existsSync(output),'Supply a new output file');assert(['medium','auto'].includes(preset));
  const browser=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});
  try{
    const results=[];
    // ABBA: each build goes first twice at each location. No simultaneous game tabs.
    for(const pass of [1,2,3,4])for(const map of Object.keys(views)){
      for(const port of (pass===1||pass===4?[4292,4291]:[4291,4292])){
        const r=await sweep(browser,port,map,pass);results.push(r);
        console.log(pass,map,port,r.fps.toFixed(2),r.submit.toFixed(2));
        fs.writeFileSync(output,JSON.stringify({chrome:browser.version(),results}),{flag:results.length===1?'wx':'w'});
      }
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
