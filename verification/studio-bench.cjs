// Standalone, no screenshot waits or gameplay tests in timed windows.
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});try{
 for(const quality of ['auto','high']){
 const p=await b.newPage({viewport:{width:1366,height:768}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))});
 await p.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.times=[];window.requestAnimationFrame=fn=>{if(fn.name==='draw')times.push(performance.now());return raf(fn)}});
 await p.goto('http://127.0.0.1:4291/verification/pet-corner.html?quality='+quality);await p.waitForSelector('[data-state=ready]');
 await p.waitForTimeout(2000);await p.evaluate(()=>{window.load=times[0];times.length=0;document.querySelector('#bm-five').click()});await p.waitForTimeout(10000);
 console.log(quality,await p.evaluate(()=>{
  const d=times.slice(1).map((x,i)=>x-times[i]).sort((a,b)=>a-b),c=document.querySelector('.bm-visit canvas');
  if(!d.length||d[0]<=0)throw Error('No valid draw intervals');
  const slow=d.slice(-Math.ceil(.01*d.length)),q=f=>d[Math.ceil(f*d.length)-1];
  return {firstRequest:load,n:d.length,fps:d.length*1000/(times.at(-1)-times[0]),min:1000/d.at(-1),low:1000*slow.length/slow.reduce((s,x)=>s+x,0),median:q(.5),p95:q(.95),p99:q(.99),heap:performance.memory.usedJSHeapSize,canvas:[c.width,c.height],...document.querySelector('.bm-visit').dataset}
 }));await p.close();if(errors.length)throw Error(errors[0])
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});