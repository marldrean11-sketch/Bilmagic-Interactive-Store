// Check actual draw intervals at the densest Free Play view in local Chrome.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
 const p=await browser.newPage({viewport:{width:1366,height:768}});p.on('pageerror',e=>{throw e});
 await p.goto(`http://127.0.0.1:${process.argv[2]||4291}/bilmagic-pack-and-ship.html?mode=free`);await p.click('#clock-in');
 await p.evaluate(()=>{freePlayMap='mezzanine';resetShift(true,false,true);setRenderMode('auto');Object.assign(player,{x:-1.48,z:5.68,pitch:.16});const move0=move,rec=recordFrame;window.times=[];window.costs=[];move=dt=>{move0(dt);player.yaw=.14+.14*Math.sin(performance.now()/600)};recordFrame=(t,c)=>{times.push(t);costs.push(c);rec(t,c)}});
 await p.waitForTimeout(1550);await p.evaluate(()=>{times.length=costs.length=0});await p.waitForTimeout(2600);
 const result=await p.evaluate(()=>{
   const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
   return {fps:intervals.length*1000/(times.at(-1)-times[0]),p95:intervals[Math.floor(intervals.length*.95)],avg:costs.reduce((s,c)=>s+c,0)/costs.length,width,staticFaces};
 });
 console.log(result);
 assert(result.fps>=30,'Mezzanine Auto below 30 FPS');
 assert(result.p95<=50.5,'Mezzanine Auto exceeds 50 ms p95 frame budget');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
