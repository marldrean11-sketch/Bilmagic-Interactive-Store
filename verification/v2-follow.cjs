const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html?mode=free');await p.click('#clock-in');
  await p.click('#menu');await p.click('#pet-center-open');
  assert.equal(await p.locator('[data-command=follow]').count(),1);
  assert(await p.isDisabled('[data-command=follow]'));
  for(const kind of ['dog','cat']){
   await p.click('#pet-center [data-kind='+kind+']');
   await p.click('.pc-actions button:first-child');await p.click('.pc-actions button:nth-child(2)');
   assert(await p.isEnabled('[data-command=follow]'));
  }
  await p.click('[data-command=follow]');assert.equal(await p.getAttribute('[data-command=follow]','aria-pressed'),'true');
  await p.keyboard.press('Escape');await p.click('#menu-resume');
  for(const map of ['warehouse','cross-dock','power-annex','mezzanine']){
   const result=await p.evaluate(key=>{
    const records=[];
    for(const kind of ['dog','cat']){
     freePlayMap=key;resetShift(true,false,true);
     const animal=warehouseCharacters.find(a=>a.style.kind===kind);
     if(animal.command)throw Error('Stale command');
     const pose=()=>({...characterPose(animal,characterTime)});
     const [x,z]=warehouseRoutes[key][kind==='dog'?0:1][2];
     Object.assign(player,{x,z,y:0});
     const distance=()=>Math.hypot(pose().x-player.x,pose().z-player.z);
     const start=distance();BMCompanions.command(kind,'follow');
     const walk=()=>{const a=pose();characterTime+=.05;updateCharacterActivities(performance.now());const c=pose();
      if(Math.hypot(a.x-c.x,a.z-c.z)>.165||!characterRouteClear([a.x,a.z],[c.x,c.z],0,animal.style))throw Error('Illegal movement '+kind)};
     for(let i=0;i<135;i++)walk();
     records.push({kind,start,finish:distance()});
     BMCompanions.command(kind,'stay');const fixed=pose();Object.assign(player,{x:0,z:1.52});for(let i=0;i<10;i++)walk();
     if(pose().x!==fixed.x||pose().z!==fixed.z)throw Error('Stay failed');
     BMCompanions.command(kind,'rest');walk();if(pose().leg!==0||pose().speed)throw Error('Rest failed');
     Object.assign(player,{x:fixed.x,z:fixed.z});BMCompanions.command(kind,'come');walk();if(animal.command.mode!=='stay')throw Error('Come failed');
     if(key==='mezzanine'){BMCompanions.command(kind,'come');Object.assign(player,{x:7,y:2.85,z:13});walk();if(fixed.z!==pose().z)throw Error('Stairs')}
    }return records;
   },map);
   console.log(map,result);assert(result.every(r=>r.finish<=1.6&&r.finish<=r.start+.001));
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
