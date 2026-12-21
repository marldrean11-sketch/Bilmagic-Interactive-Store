// Exercise both camera paths and independently check pooled projections during map changes.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try {
  const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${process.argv[2]||4291}/bilmagic-pack-and-ship.html?mode=free`);
  await page.click('#clock-in');
  const result=await page.evaluate(()=>{
    let frames=0,points=0,clipped=0;
    const check=(condition,message)=>{if(!condition)throw Error(message)};
    for(const [i,key] of ['warehouse','cross-dock','power-annex','mezzanine','warehouse'].entries()){
      freePlayMap=key;resetShift(true,false,true);
      for(const view of ['first','third'])for(const [x,z,yaw,pitch] of BMViews[i%4]){
        Object.assign(player,{x,z,yaw,pitch});setCameraView(view,false);
        const camera=gameCamera(),focal=cameraFocalLength(camera),toCamera=p=>projectFromCamera(p,camera);
        for(const quality of [0,1,2]){
          const seen=[];
          geometry.collectVisible(seen,camera,width,height,focal,quality,toCamera,clipNear);
          check(seen.length>10&&new Set(seen).size===seen.length,'empty or aliased frame');
          for(const item of seen){
            const {face,full}=item;
            check(!item.texture&&Number.isFinite(item.depth),'stale or invalid item');
            if(face.art)continue;
            const original=face.points.map(toCamera),expected=full?original:clipNear(original);
            if(!full)clipped++;
            check(expected.length===item.points.length,'stale vertex count');
            for(let j=0;j<expected.length;j++){
              const [u,v,w]=expected[j],[a,b]=item.points[j];
              check(Math.abs(a-width/2-u*focal/w)<1e-6&&Math.abs(b-height/2+v*focal/w)<1e-6,'projection mismatch');points++;
            }
            item.texture='stale';
          }
          frames++;
        }
        drawScene();
      }
    }
    return {frames,points,clipped};
  });
  assert(result.clipped>0);assert.deepEqual(errors,[]);console.log(result);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
