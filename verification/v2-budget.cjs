const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage();await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html?mode=free');await p.click('#clock-in');
  const r=await p.evaluate(()=>{
   function sample(mode,cap,pan){
    setRenderMode(mode);fpsLimit=cap;
    for(let i=0;i<=48;i++){if(pan)player.yaw+=.005;recordFrame(i*1000/30,2.4)}
    return autoScale;
   }
   const idle=sample('auto','60',false),capped=sample('auto','30',true),fixed=sample('high','60',true),moving=sample('auto','60',true);
   return {initialAutoScale,idle,capped,fixed,moving};
  });
  console.log(r);assert.equal(r.idle,r.initialAutoScale);assert.equal(r.fixed,r.initialAutoScale);assert(r.capped>=r.initialAutoScale);assert(r.moving<r.initialAutoScale);
  const lod=await p.evaluate(()=>{
    freePlayMap='mezzanine';resetShift(true,false,true);
    const cam=buildCameraPose(-1.48,1.56,5.68,.14,.16),f=cameraFocalLength(cam);
    return [0,2].map(q=>{
      const visible=[];geometry.collectVisible(visible,cam,width,height,f,q,v=>projectFromCamera(v,cam),clipNear);
      return visible.filter(o=>o.face.art).length;
    });
  });
  console.log('Tree view artwork, high / low',lod);assert(lod[1]>0&&lod[1]<lod[0]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
