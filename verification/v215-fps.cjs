// Test real GL submissions, not RAF callback counts. The visit must redraw after camera changes.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1366,height:768}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_'))errors.push(m.text())});
  await p.addInitScript(()=>{
   const gl=WebGL2RenderingContext.prototype;window.frames=[];let count=0,first;
   for(const key of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
    const draw=gl[key];gl[key]=function(...args){count++;return draw.apply(this,args)}
   }
   const raf=requestAnimationFrame;
   window.requestAnimationFrame=f=>{
    if(f.name==='draw'&&count){
     frames.push(count);count=0;
     // Read back the static left wall before the browser clears the default framebuffer.
     if(frames.length===1||frames.length===8){
      const g=document.querySelector('.bm-visit canvas').getContext('webgl2'),pixels=new Uint8Array(256*256*4);
      g.readPixels(0,400,256,256,g.RGBA,g.UNSIGNED_BYTE,pixels);
      if(first)window.drift=pixels.reduce((s,x,i)=>s+Math.abs(x-first[i]),0)/pixels.length;
      else first=pixels;
     }
    }
    return raf(f)
   }
  });
  await p.goto((process.env.BM_BASE||'http://127.0.0.1:4291')+'/verification/pet-corner.html?quality=auto');await p.waitForFunction(()=>frames.length>=8);
  assert(await p.evaluate(()=>window.drift<1),'Cached wall should match direct rendering including fog');
  const sample=()=>p.evaluate(()=>frames.slice());const still=await sample();console.log('Initial / stationary',still[0],still.at(-1));assert(still.at(-1)>20&&still.at(-1)<still[0]*.8,'Do not resubmit the whole static set while only actors move');
  await p.mouse.move(680,380);await p.mouse.down();await p.mouse.move(800,380);await p.mouse.up();await p.waitForFunction(n=>frames.length>=n+8,still.length);
  const post=await sample();assert(Math.max(...post.slice(still.length))>post.at(-1)*1.2,'Orbit must re-render the scenery');
  await p.setViewportSize({width:780,height:560});await p.waitForFunction(()=>document.querySelector('.bm-visit canvas').width===780);await p.click('#bm-five');await p.waitForSelector('[data-state=contact]');assert.equal(await p.getAttribute('.bm-visit','data-gap'),'0.000000');await p.waitForSelector('[data-state=ready]');assert.deepEqual(errors,[]);console.log('PASS orbit, resize, contact, no GL errors');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
