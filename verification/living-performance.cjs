// Compare recorded draws. Defaults: original vs working tree. Pass a baseline port and output path for other comparisons.
const baseline=Number(process.argv[2]||4292),output=process.argv[3]||'verification/living-3d/performance.json';
const {chromium}=require('playwright-core'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({channel:'chrome'}),data=[];try{
for(const port of [baseline,4291]){
 const p=await b.newPage({viewport:{width:1366,height:768}});p.on('pageerror',e=>{throw e});await p.goto(`http://127.0.0.1:${port}/bilmagic-pack-and-ship.html?mode=free`);await p.click('#clock-in');
 await p.evaluate(()=>{window.samples=[];const old=recordFrame;recordFrame=(t,cost)=>{samples.push(t);old(t,cost)};const original=move;move=dt=>{original(dt);player.yaw=baseHeading+.14*Math.sin(performance.now()/600)};window.baseHeading=0});
 for(const [i,key] of ['warehouse','cross-dock','power-annex','mezzanine'].entries()){
 await p.evaluate(([i,key])=>{freePlayMap=key;resetShift(true,false,true);const [x,z,h,p]=[[0,17.62,0,.035],[7.31,18.92,-.55,.035],[4.23,18.92,.22,.035],[-1.48,5.68,.14,.16]][i];baseHeading=h;Object.assign(player,{x,z,pitch:p})},[i,key]);
 for(const mode of ['auto','performance','low']){
 await p.evaluate(m=>setRenderMode(m),mode);await p.waitForTimeout(1450);await p.evaluate(()=>samples.length=0);await p.waitForTimeout(2000);
 const row=await p.evaluate(()=>{const intervals=samples.slice(1).map((v,i)=>v-samples[i]).sort((a,b)=>a-b);if(!intervals.length)throw Error('No game draws');return {currentMap,renderMode,width,height,fps:+(1000*intervals.length/(samples.at(-1)-samples[0])).toFixed(1),p95ms:+intervals[Math.floor(intervals.length*.95)].toFixed(1),heapMiB:Math.round(performance.memory.usedJSHeapSize/1048576)}});
 data.push({version:port===baseline?'previous':'3D',...row});console.log(port,key,mode,row.fps,row.p95ms);fs.writeFileSync(output,JSON.stringify(data,null,2))
 }}await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});