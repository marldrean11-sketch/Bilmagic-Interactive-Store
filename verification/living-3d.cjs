const {chromium}=require('playwright-core'), assert=require('node:assert/strict'),fs=require('node:fs');
const out='verification/living-3d/',base='http://127.0.0.1:'+(process.argv[2]||4291)+'/';fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1366,height:768}}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
const shot=name=>p.screenshot({path:out+name+'.jpg',quality:88});
try{
if(process.argv[3]==='bench'){
await p.goto(base+'bilmagic-pack-and-ship.html?mode=free');await p.click('#clock-in');
for(const [i,key] of ['warehouse','cross-dock','power-annex','mezzanine'].entries()){
await p.evaluate(k=>{freePlayMap=k;resetShift(true,false,true)},key);
for(const mode of ['auto','performance','low']){
await p.evaluate(m=>{setRenderMode(m);setCameraView('first',false)},mode);await p.waitForTimeout(400);
console.log(key,mode,await p.evaluate(async()=>{const a=[],start=performance.now();let last=start;for(let i=0;i<45;i++){await new Promise(requestAnimationFrame);let now=performance.now();a.push(now-last);last=now;}return [currentMap,width,height,Math.round(45000/(last-start)),Math.round(a.sort((x,y)=>x-y)[42]),Math.round(performance.memory.usedJSHeapSize/1048576),warehouseCharacters.map(c=>c.track.length)]}));
if(mode==='low'&&process.argv[2]==='4291')for(const view of ['first','third']){await p.evaluate(([i,v])=>{let [x,z,yaw,pitch]=window.BMViews[i][0];setRenderMode('auto');if(i===2){x=3.88;z=18.3;yaw=.37}if(v==='third'){z+=.8;if(i===2){x=3.86;z=20.1;yaw=.57}if(i===1){x=6.3;z=19.7;yaw=-.3}}Object.assign(player,{x,z,yaw,pitch});setCameraView(v,false)},[i,view]);await p.waitForTimeout(350);await shot(key+'-'+view)}
}}
}else{
await p.goto(base+'bilmagic-landing.html');await p.waitForTimeout(1600);assert(await p.evaluate(()=>!!window.BMViews),'Missing environmental renderer');await shot('desktop');
const before=await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k.startsWith('bill-magic-'))));
await p.click('#explore-warehouse');for(let i=0;i<4;i++){await p.selectOption('#tour-map',String(i));for(let j=0;j<3;j++){await p.waitForTimeout(480);await shot(`preview-${i}-${j}`);await p.click('#tour-next')}}
await p.click('#tour-pause');await p.waitForTimeout(200);const snap=()=>p.evaluate(()=>document.querySelector('#warehouse-live').toDataURL());const still=await snap();await p.waitForTimeout(400);assert(still===await snap());await p.mouse.move(450,300);await p.mouse.down();await p.mouse.move(620,360);await p.mouse.up();assert(still!==await snap());await p.click('#tour-hide');await p.click('#tour-show');await p.click('#tour-pause');await p.click('#tour-return');assert.equal(before,await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k.startsWith('bill-magic-')))));
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(800);await shot('mobile');await p.click('#explore-warehouse');await p.selectOption('#tour-map','3');await p.click('#tour-next');await p.waitForTimeout(600);await shot('ornaments');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}assert.deepEqual(errors,[]);console.log('passed');}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
