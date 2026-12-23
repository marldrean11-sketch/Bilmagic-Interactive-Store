// node verification/v216-lighting.cjs [port] — never use a player's browser profile.
// Compare the static shortcut with the full lighting path in the same animation tick.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const page=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    await page.goto(`http://127.0.0.1:${process.argv[2]||4291}/bilmagic-pack-and-ship.html?mode=free`);
    await page.click('#clock-in');
    const rows=await page.evaluate(()=>{
      const result=[],resolve=rgb;
      let lookups=0;
      rgb=color=>{lookups++;return resolve(color)};
      const views={mezzanine:[-1.48,5.68,.14,.16],warehouse:[0,17.62,0,.035],
        'power-annex':[4.23,18.92,.22,.035],'cross-dock':[7.31,18.92,-.55,.035]};
      for(const [key,[x,z,yaw,pitch]] of Object.entries(views)){
        freePlayMap=key;resetShift(true,false,true);
        const saved=faces.slice(0,staticFaces).map(f=>f.flatPaint);
        for(const [mode,view,state] of [['medium','first','normal'],['high','third','normal'],
          ['low','first','normal'],['ultra','first','normal'],['high','first','flashlight'],['medium','first','outage'],
          ['medium','first','noBounce'],['medium','first','restored']]){
          setRenderMode(mode);setCameraView(view,false);
          Object.assign(player,{x,z,y:0,yaw:yaw+(state==='restored'?.12:0),pitch});
          light=state==='flashlight';outage=state==='outage';optics.light=state!=='noBounce';
          followClear=1;
          const now=performance.now(),camera=gameCamera(),actors=visibleCharacters(characterTime);
          if(camera.third!==(view==='third'))throw Error(`Camera obstructed: ${key} ${view}`);
          const render=()=>drawScene(now,actors,camera);
          render(); // Settle rack hysteresis and sprite creation before comparing.
          lookups=0;render();
          const fast=lookups,actual=ctx.getImageData(0,0,width,height).data,count=sceneQueue.length;
          for(let i=0;i<staticFaces;i++)if(saved[i])faces[i].flatPaint=null;
          lookups=0;render();
          const full=lookups,expected=ctx.getImageData(0,0,width,height).data;
          for(let i=0;i<staticFaces;i++)if(saved[i])faces[i].flatPaint=saved[i];
          if(sceneQueue.length!==count||actual.some((value,i)=>value!==expected[i]))
            throw Error(`Frame mismatch: ${key} ${mode} ${view} ${state}`);
          result.push({key,mode,view,state,count,saved:full-fast});
        }
      }
      return result;
    });
    assert.deepEqual(errors,[]);
    for(const row of rows){
      if(row.key==='mezzanine'&&['normal','restored'].includes(row.state))assert(row.saved>0,`No static colour work avoided: ${JSON.stringify(row)}`);
      else assert.equal(row.saved,0,`Expected the original lighting path: ${JSON.stringify(row)}`);
    }
    const tree=rows.find(r=>r.key==='mezzanine'&&r.mode==='medium'&&r.state==='normal');
    assert(tree.saved>tree.count/4,'Expected the dense view to benefit, not just a few faces');
    console.log('Identical frame pairs:',rows.length,'Mezzanine:',tree);
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
