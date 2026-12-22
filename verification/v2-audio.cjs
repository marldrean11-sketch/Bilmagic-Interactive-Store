const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{const create=AudioContext.prototype.createStereoPanner;window.pans=[];AudioContext.prototype.createStereoPanner=function(){const node=create.call(this);pans.push(node);return node}});
  await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html?mode=free');await p.click('#clock-in');
  const pan=await p.evaluate(async()=>{
    const values=[];
    for(const angle of [-1.57,1.57]){player.yaw=angle;await new Promise(r=>setTimeout(r,650));values.push(pans[0]?.pan.value)}
    return values;
  });assert(pan[0]*pan[1]<0,'Conveyor should cross stereo field on turn: '+pan);assert.deepEqual(errors,[]);console.log('Motor stereo pan',pan);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
