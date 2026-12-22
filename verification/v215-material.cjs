// node verification/v215-material.cjs [screenshot-directory] [port]
const {chromium}=require('playwright-core'), assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const out=process.argv[2], port=process.argv[3]||4291;
const aisles={warehouse:[0,10.85,-.97],'cross-dock':[-4.66,10.94,-.86],
  'power-annex':[3.8,11.05,-.83],mezzanine:[-4.62,16.99,-.87]};
(async()=>{
  if(out)fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    await p.goto(`http://127.0.0.1:${port}/bilmagic-pack-and-ship.html?mode=free`);
    await p.click('#clock-in');
    const results=[];
    for(const [map,pose] of Object.entries(aisles)){
      const {shots,...result}=await p.evaluate(({map,pose,save})=>{
        freePlayMap=map;resetShift(true,false,true);setRenderMode('high');setCameraView('first',false);
        const shots={},capture=name=>{if(save)shots[name]=canvas.toDataURL('image/png').split(',')[1]};
        const [x,z,yaw]=pose,y=map==='mezzanine'?mezzanine.floor:0;
        Object.assign(player,{x,y,z,yaw,pitch:-.18});
        const now=performance.now(),camera=gameCamera(),render=()=>drawScene(now,[],camera);
        function luminance(){
          const data=ctx.getImageData(0,0,width,height).data;
          let sum=0;for(let i=0;i<data.length;i+=4)sum+=.21*data[i]+.72*data[i+1]+.07*data[i+2];
          return Math.round(sum/(width*height));
        }
        render();capture('aisle');const lit=luminance();
        const prints=sceneQueue.filter(({face,full,pos})=>face.stockPrint!==undefined&&full&&pos[2]<8).length;
        const concrete=faces.find(f=>f.concrete&&f.center[1]===y&&f.normal[1]===1);
        const cached=getFloorTexture(concrete)===getFloorTexture(concrete)&&getSurfaceTexture('steel')===getSurfaceTexture('steel');
        const aggregate=surfaceTextures.has('concrete');
        optics.print=false;render();const offTextures=sceneQueue.filter(item=>item.texture).length;optics.print=true;
        outage=true;render();capture('dark');const dark=luminance();outage=false;
        setRenderMode('low');render();capture('low');const lowTextures=sceneQueue.filter(item=>item.texture).length;
        setRenderMode('high');setCameraView('third',false);drawScene(now,[],gameCamera());capture('third');
        if(save){
          setCameraView('first',false);Object.assign(player,{yaw:0,pitch:-.24,z:z-3});
          drawScene(now,[],gameCamera());capture('lane');
          const [u,v,angle,tilt]=BMViews[dailyMaps.indexOf(map)][0];
          Object.assign(player,{x:u,y:0,z:v,yaw:angle,pitch:tilt});drawScene(now,[],gameCamera());capture('dispatch');
        }
        return {map:currentMap,lit,dark,prints,cached,aggregate,offTextures,lowTextures,slab:rgb(concrete.color),shots};
      },{map,pose,save:!!out});
      if(out)for(const [name,data] of Object.entries(shots))fs.writeFileSync(path.join(out,`${map}-${name}.png`),Buffer.from(data,'base64'));
      results.push(result);assert.equal(result.map,map);
    }
    console.table(results);assert.deepEqual(errors,[]);
    for(const {map,lit,dark,prints,cached,aggregate,offTextures,lowTextures,slab} of results){
      assert(prints>0&&cached&&lowTextures===0&&offTextures===0,map+' stock view, texture reuse and flat Low');
      assert(aggregate,map+' floor atlas reuses a shared aggregate tile');
      assert(dark<lit*.7,map+' circuit darkens the aisle');
      assert(slab[0]>slab[2],map+' concrete has a warm base before map lighting');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});