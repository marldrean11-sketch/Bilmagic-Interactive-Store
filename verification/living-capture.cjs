// Record Chrome composited pixels (including the HTML lobby) at their real times.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const out='verification/living-3d/',base='http://127.0.0.1:4291/';
(async()=>{const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
const c=await p.context().newCDPSession(p);let frames=[];
c.on('Page.screencastFrame',({sessionId,data,metadata})=>{c.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});frames.push([metadata.timestamp,data])});
async function record(name,work){frames=[];await c.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:1280,maxHeight:720});await work();await c.send('Page.stopScreencast');assert(frames.length>20);const start=frames[0][0],seconds=frames.at(-1)[0]-start;console.log(name,frames.length,seconds);
 const pixels=[];for(let i=0,k=0;i<seconds*24;i++){while(k+1<frames.length&&frames[k+1][0]-start<=i/24)k++;pixels.push(Buffer.from(frames[k][1],'base64'))}
 fs.writeFileSync(path.join(process.env.TMPDIR,name+'.mjpeg'),Buffer.concat(pixels));frames=[];
}
try{
await p.goto(base+'bilmagic-landing.html');await p.waitForTimeout(1000);await record('live-background',()=>p.waitForTimeout(9300));
await p.waitForFunction(()=>document.querySelector('#warehouse-live').dataset.view==='1',null,{timeout:35000});console.log('Idle tour advanced');
await p.click('#explore-warehouse');await record('floor-tour',async()=>{for(let i=0;i<4;i++){
 await p.selectOption('#tour-map',String(i));await p.click('#tour-hide');await p.waitForTimeout(3600);await p.click('#tour-show');
}});
for(let i=0;i<4;i++){
 await p.selectOption('#tour-map',String(i));await p.waitForTimeout(420);
 const [x,y]=await p.evaluate(i=>{const [cx,cz,h,p]=BMViews[i][0],[x,y,z]=BMLandmarks[i];const a=(x-cx)*Math.cos(h)-(z-cz)*Math.sin(h),b=(z-cz)*Math.cos(h)+(x-cx)*Math.sin(h),v=y-1.56,d=b*Math.cos(p)+v*Math.sin(p),f=innerHeight/(2*Math.tan(28*Math.PI/180));return [innerWidth/2+a*f/d,innerHeight/2-(v*Math.cos(p)-b*Math.sin(p))*f/d]},i);
 await p.mouse.click(x,y);console.log(i,x,y,await p.innerText('#tour-notice'));
}
await p.click('#tour-album');assert.equal(await p.locator('#stickers .collected').count(),4);await p.reload();await p.click('#open-album');assert.equal(await p.locator('#stickers .collected').count(),4);console.log('Album persisted');assert.deepEqual(errors,[]);
}finally{console.log(errors);await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});