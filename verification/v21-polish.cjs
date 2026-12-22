const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1366,height:768}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
  await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html?mode=free');await p.click('#clock-in');
  const r=await p.evaluate(()=>{
   const pawGaps=[];
   for(const kind of ['dog','cat'])for(let i=0;i<36;i++){
    const paws=[];drawWarehousePet({x:0,z:1,style:{kind},speed:2,time:i/36,heading:0,leg:-1},(x,y,z,w,h,d)=>{
     if(Math.abs(h-.081*(kind==='dog'?1:.73))<.0001)paws.push(y-h/2);
    });pawGaps.push(Math.min(...paws));
   }
   const planted=[.65,.85,1.05].map(k=>avatarFootPose(1,{phase:k*Math.PI,run:0,strength:1,lateral:0,forward:1},0).foot[2]);
   return {gap:Math.max(...pawGaps),slide:Math.abs(planted[0]+planted[2]-2*planted[1]),hud:byId('shift-objective').getBoundingClientRect().bottom,center:canvas.getBoundingClientRect().top+canvas.clientHeight/2};
  });console.log(r);assert(r.gap<.002,'at least one planted paw');assert(r.slide<.005,'planted boot moves at a constant rate');assert(r.hud<r.center-70,'clear sights');
  await p.click('#menu');await p.click('#pet-center-open');await p.click('#pet-center [data-kind=eighty]');
  const cap=await p.evaluate(()=>{const c=document.querySelector('#pet-center canvas'),d=c.getContext('2d').getImageData(160,0,240,90).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+1]>d[i]+70&&d[i+1]>d[i+2]+20)n++;return n});assert(cap>300,'delivery cap');
  await p.keyboard.press('Escape');await p.click('#menu-resume');await p.getByRole('button',{name:'Fullscreen',exact:true}).first().click();
  await p.waitForSelector('#gameplay.immersive');assert.deepEqual(errors,[]);console.log('PASS gait, HUD clearance, mascot and immersive mode');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
