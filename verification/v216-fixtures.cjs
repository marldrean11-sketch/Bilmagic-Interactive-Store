// The lighting shortcut must exactly match the old point-to-all-lamps search.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const p=await browser.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(`http://127.0.0.1:${process.argv[2]||4291}/bilmagic-pack-and-ship.html?mode=free`);
    await p.click('#clock-in');
    const stats=await p.evaluate(()=>{
      const result=[];
      for(const map of ['warehouse','cross-dock','power-annex','mezzanine','warehouse']){
        setWarehouse(map);
        const lamps=fixtures.slice();let scans=0,points=0;
        fixtures[Symbol.iterator]=function(){scans++;return lamps.values()};
        try {
          function check(point,baked){
            const [x,,z]=point;
            let nearest=Infinity;
            for(const [lx,lz] of lamps)nearest=Math.min(nearest,(x-lx)**2+(z-lz)**2);
            const expected=Math.max(0,1-nearest/24);
            if(fixtureLevel(point)!==expected||(baked!==undefined&&baked!==expected))throw Error(`${map}: light mismatch at ${point}`);
            points++;
          }
          for(const f of faces.slice(0,staticFaces)){
            check(f.center,f.fixtureLight);
            for(const point of f.points)check(point);
          }
          for(const point of [[-20,0,0],[3,1,4],[1.2,4,22.25],[6.78,1,14.75]])check(point);
          result.push({map,points,scans,lamps:lamps.length});
        }finally{delete fixtures[Symbol.iterator]}
      }
      return result;
    });
    console.table(stats);assert.deepEqual(errors,[]);
    assert(stats.every(row=>row.points>1000&&row.scans===0),'Repeated linear lamp scan');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
