// Compare the real Mezzanine draw queue against an uncached pass, including dynamic faces.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try {
    const p=await b.newPage({viewport:{width:1366,height:768}}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(`http://127.0.0.1:${process.argv[2]||4291}/bilmagic-pack-and-ship.html?mode=free`);
    await p.click('#clock-in');
    const stats=await p.evaluate(()=>{
      const result=[];
      for(const key of ['mezzanine','warehouse','mezzanine']){
        freePlayMap=key;resetShift(true,false,true);setRenderMode('medium');setCameraView('first',false);
        Object.assign(player,{x:-1.48,y:0,z:5.68,yaw:.14,pitch:.16});
        drawScene();
        const ids=new Map(faces.map((face,i)=>[face,i]));let reads=0;
        for(const f of faces.slice(0,staticFaces)){
          const normal=f.normal;
          Object.defineProperty(f,'normal',{get(){reads++;return normal},configurable:true});
        }
        const count=staticFaces;
        const queue=(camera,quality,limit)=>{
          const a=[];reads=0;
          geometry.collectVisible(a,camera,width,height,cameraFocalLength(camera),quality,v=>projectFromCamera(v,camera),clipNear,limit);
          return {reads,items:a.map(o=>[ids.get(o.face),o.depth,o.full,...o.pos])};
        };
        for(const [x,y,z] of [[-1.48,1.56,5.68],[7.46,2.7,9.1],[2,4.41,13.1]]){
          for(const [i,yaw] of [0,.01,.02,.03,.29,2.9,3.1,-1,.07].entries()){
            const cam=buildCameraPose(x,y,z,yaw,.16-i*.01),q=i<4?1:i%3;
            const fast=queue(cam,q,count),full=queue(cam,q,0);
            if(JSON.stringify(fast.items)!==JSON.stringify(full.items))throw Error(`Mismatch at ${key} ${z} ${yaw}`);
            result.push({key,z,yaw,fast:fast.reads,full:full.reads,faces:full.items.length});
          }
        }
      }
      return result;
    });
    assert.deepEqual(errors,[]);
    const warm=stats.filter(s=>s.key==='mezzanine'&&s.yaw===.03&&s.z===5.68);
    console.log('Queue pairs:',stats.length,'warm:',warm);
    assert(warm.length===2&&warm.every(s=>s.faces>1000&&s.fast<s.full*.6),'Turning repeats most static facing tests');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
