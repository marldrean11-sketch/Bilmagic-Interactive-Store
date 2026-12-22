// A concealed face, a front face, and a silhouette control for the holiday tree.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try {
  const page=await b.newPage();await page.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html?mode=free');await page.click('#clock-in');
  const result=await page.evaluate(()=>{
   freePlayMap='mezzanine';resetShift(true,false,true);faces.length=staticFaces;
   for(const [x,z,probe] of [[.2,13,'behind'],[.2,8,'front'],[2.4,13,'edge']])
    surface([[x-.03,1.54,z],[x+.03,1.54,z],[x+.03,1.6,z],[x-.03,1.6,z]],'#ffffff',[0,0,-1],{probe});
   function view(yaw){const cam=buildCameraPose(.2,1.56,5.68,yaw,0),v=[];
    geometry.collectVisible(v,cam,width,height,cameraFocalLength(cam),0,p=>projectFromCamera(p,cam),clipNear);return v}
   const first=view(0),probes=first.filter(o=>o.face.probe).map(o=>o.face.probe),away=view(Math.PI),second=view(0);
   return {probes,reuse:first.every((item,i)=>item===second[i]),n:first.length,away:away.length};
  });console.log(result);assert.deepEqual(result.probes,['front','edge']);assert(result.n>result.away&&result.reuse);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
