// Run against the local static server. Isolated browser profile; no player data.
const {chromium}=require('playwright-core'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try {
  const p=await browser.newPage({viewport:{width:1366,height:768}}), errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html?mode=free');
  await p.click('#clock-in');
  assert.deepEqual(await p.locator('[name=render-mode]').evaluateAll(rs=>rs.map(r=>r.value).sort()),['auto','high','low','medium','performance','ultra']);
  const result=await p.evaluate(()=>{
    const sizes=['low','medium','high','ultra'].map(key=>{setRenderMode(key);return width});
    const count=faces.filter(f=>f.stockPrint).length;
    return {sizes,count};
  });
  assert(result.sizes.every((v,i,a)=>i===0||v>a[i-1]));assert(result.count>0);
  assert.deepEqual(errors,[]);console.log(result);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
