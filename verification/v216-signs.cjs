// node verification/v216-signs.cjs [port] — exercise real world-space text, not the HUD.
const {chromium}=require('playwright-core'), assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const p=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    await p.goto(`http://127.0.0.1:${process.argv[2]||4291}/bilmagic-pack-and-ship.html?mode=free`);
    await p.click('#clock-in');
    const results=await p.evaluate(()=>{
      const ft=CanvasRenderingContext2D.prototype.fillText;
      let typeset=0;
      CanvasRenderingContext2D.prototype.fillText=function(...args){
        if(args[3]===226)typeset++;
        return ft.apply(this,args);
      };
      const rows=[];
      try {
        for(const [key,x,z,yaw,pitch] of [['cross-dock',7.31,18.92,-.55,.035],['mezzanine',-1.48,5.68,.14,.16],
          ['warehouse',0,17.62,0,.035],['power-annex',3.8,11.05,-.83,-.18],['cross-dock',7.31,18.92,-.55,.035]]){
          freePlayMap=key;resetShift(true,false,true);setCameraView('first',false);setRenderMode('medium');
          Object.assign(player,{x,y:0,z,yaw,pitch});characterTime=1.25;
          const draw=()=>{typeset=0;drawScene(1250,[],gameCamera());return typeset};
          const pixels=()=>ctx.getImageData(0,0,width,height).data;
          const cold=draw(),before=pixels(),warm=draw(),after=pixels();
          if(before.some((v,i)=>v!==after[i]))throw Error(key+' repeated draw changed pixels');
          const labels=sceneQueue.filter(o=>o.face.label&&o.full).length;
          player.yaw=yaw+.003;const pan=draw();player.yaw=yaw;
          outage=true;draw();const dark=pixels();outage=false;draw();const restored=pixels();
          if(!before.some((v,i)=>v!==dark[i]))throw Error(key+' no outage visible');
          if(before.some((v,i)=>v!==restored[i]))throw Error(key+' lighting recovery');
          // Compare with native lettering and an untimed negative control. A missing
          // sign must not count as a performance improvement. Keep HUD text untouched.
          const entries=faces.slice(0,staticFaces).filter(f=>f.signTiles).map(f=>[f,f.signTiles]);
          if(entries.some(([f,slots])=>f.rackGroup||!f.label||slots.length!==2)||faces.slice(staticFaces).some(f=>f.signTiles))
            throw Error(key+' invalid sign cache owner');
          let tiles=0,bytes=0;
          for(const [face,slots] of entries)for(const tile of slots)if(tile){
            const {width:w,height:h}=tile.mask.canvas;
            if(tile.label!==face.label||w>480||h>90)throw Error(key+' stale or oversized tile');
            bytes+=w*h*4;
          }
          if(entries.length){
            const covered=new Uint8Array(width*height),queueLength=sceneQueue.length;
            for(const {face,points,full} of sceneQueue){
              if(!full||!face.signTiles?.some(Boolean))continue;
              tiles++;
              const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
              const left=Math.max(0,Math.floor(Math.min(...xs))-1),right=Math.min(width,Math.ceil(Math.max(...xs))+1);
              const top=Math.max(0,Math.floor(Math.min(...ys))-1),bottom=Math.min(height,Math.ceil(Math.max(...ys))+1);
              for(let i=top;i<bottom;i++)covered.fill(1,i*width+left,i*width+right);
            }
            const render=drawSignText;
            try {
              for(const [face] of entries)face.signTiles=null;
              draw();const native=pixels();
              for(const [face,slots] of entries)face.signTiles=slots;
              drawSignText=(face,...args)=>{if(!face.signTiles?.some(Boolean))render(face,...args)};
              draw();const blank=pixels();
              let cachedInk=0,nativeInk=0;
              for(let i=0;i<native.length;i++){
                if(native[i]!==before[i]&&!covered[i>>2])throw Error(key+' pixels outside signs');
                nativeInk+=Math.abs(native[i]-blank[i]);cachedInk+=Math.abs(before[i]-blank[i]);
              }
              if(queueLength!==sceneQueue.length||tiles&&(!nativeInk||cachedInk<nativeInk*.8||cachedInk>nativeInk*1.2))
                throw Error(`${key} sign contrast: ${cachedInk} vs ${nativeInk}`);
            } finally {
              for(const [face,slots] of entries)face.signTiles=slots;
              drawSignText=render;
            }
          }
          rows.push({key,cold,warm,pan,labels,tiles,bytes});
        }
      } finally { CanvasRenderingContext2D.prototype.fillText=ft; }
      return rows;
    });
    console.table(results);
    for(const reducedMotion of ['no-preference','reduce']){
      await p.emulateMedia({reducedMotion});
      const vignette=await p.locator('#view').evaluate(el=>{
        const style=getComputedStyle(el,'::after');
        return [style.mixBlendMode,style.backgroundImage,style.pointerEvents];
      });
      assert.equal(vignette[0],'normal','Avoid a full-viewport multiply layer');
      assert.match(vignette[1],/radial-gradient.*42%/);
      assert.equal(vignette[2],'none');
    }
    assert.deepEqual(errors,[]);
    for(const row of results){
      assert(row.labels>0&&row.cold>0,row.key+' expected world labels');
      if(row.key==='cross-dock')assert(row.tiles>0&&row.warm<row.cold/2&&row.pan<row.cold/2,'Repeated projected sign text on a small turn');
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
