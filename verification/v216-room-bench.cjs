// node verification/v216-room-bench.cjs <new JSON output> [passes] [port for a standalone run]
// Completed draw submissions (not display present). Keep pixel reads and tracing outside timing.
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict');
async function sample(browser,port,pass){
  const p=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1,reducedMotion:'no-preference'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  p.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_'))errors.push(m.text())});
  try{
    await p.addInitScript(()=>{
      const raf=window.requestAnimationFrame.bind(window),gl=WebGL2RenderingContext.prototype;
      let calls=0;window.draws=[];
      for(const key of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
        const draw=gl[key];gl[key]=function(...args){calls++;return draw.apply(this,args)};
      }
      window.requestAnimationFrame=fn=>{
        if(fn.name==='draw'&&calls){
          const room=document.querySelector('.bm-visit');
          draws.push([performance.now(),calls,room.dataset.state]);calls=0;
        }
        return raf(fn);
      };
    });
    await p.goto(`http://127.0.0.1:${port}/verification/pet-corner.html?quality=auto`);
    await p.waitForFunction(()=>draws.length>=8,null,{timeout:45000});
    const first=await p.evaluate(()=>{
      const c=document.querySelector('.bm-visit canvas');
      return {initial:draws[0][0],eighth:draws[7][0],size:[c.width,c.height],...c.parentElement.dataset};
    });
    assert.deepEqual(first.size,[1280,720]);assert.equal(first.state,'ready');
    await p.waitForTimeout(1400);
    const windows={};
    for(const kind of ['settled','orbit','highFive']){
      const data=await p.evaluate(async kind=>{
        const c=document.querySelector('.bm-visit canvas'),t=performance.now();
        if(kind==='orbit'){
          window.dragPoint=(x,buttons)=>c.dispatchEvent(new MouseEvent('pointermove',{clientX:x,clientY:350,buttons,pointerId:1}));
        }
        if(kind==='highFive')document.querySelector('#bm-five').click();
        draws.length=0;
        const end=kind==='highFive'?5200:3600;
        while(performance.now()-t<end){
          await new Promise(requestAnimationFrame);
          if(kind==='orbit')dragPoint(680+90*Math.sin(2*Math.PI*(performance.now()-t)/end),1);
        }
        return {samples:draws.slice(),gap:c.parentElement.dataset.gap,heap:performance.memory.usedJSHeapSize};
      },kind);
      const a=data.samples;
      assert(a.length>=4,kind+' too few submissions');
      if(kind==='highFive')assert(a.some(s=>s[2]==='contact')&&+data.gap<.001&&a.at(-1)[2]==='ready','Missing contact or return');
      windows[kind]=data;
      if(kind==='settled'){await p.mouse.move(680,350);await p.mouse.down()}
      if(kind==='orbit'){
        assert(Math.max(...a.map(s=>s[1]))>windows.settled.samples.at(-1)[1],'Orbit did not repaint');
        await p.mouse.move(680,350);await p.mouse.up();await p.waitForTimeout(600);
      }
    }
    assert.deepEqual(errors,[]);return {port,pass,first,windows};
  }finally{await p.close()}
}
(async()=>{
  const out=process.argv[2],passes=Number(process.argv[3]||4);assert(out&&!fs.existsSync(out));
  const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});
  try{
    const results=[];
    for(let pass=1;pass<=passes;pass++)for(const port of process.argv[4]?[Number(process.argv[4])]:[1,4].includes(pass)?[4292,4291]:[4291,4292]){
      const row=await sample(b,port,pass);results.push(row);
      console.log(pass,port,row.first.initial,row.first.eighth,...Object.values(row.windows).map(({samples:a})=>[a.at(-1)[1],(1000*(a.length-1)/(a.at(-1)[0]-a[0][0])).toFixed(2)]));
      fs.writeFileSync(out,JSON.stringify({chrome:b.version(),results}),{flag:results.length===1?'wx':'w'});
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
