// Run against a local server with playwright-core on NODE_PATH and Chrome installed.
const {chromium}=require('playwright-core'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try {
 const p=await browser.newPage({viewport:{width:1440,height:900}}), errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.goto(process.argv[2]||'http://127.0.0.1:4186/bilmagic-landing.html');
 assert.equal(await p.locator('canvas#warehouse-live').count(),1,'dedicated warehouse scene');
 const frames=[];
 for(let i=0;i<=30;i++){
 if(i)await p.waitForTimeout(1000);
 frames.push(await p.evaluate(()=>{const c=document.querySelector('#warehouse-live');return [c.dataset.scans,c.dataset.packed,c.dataset.frames]}));
 if([2,14,29].includes(i))await p.screenshot({path:`verification/idle-${i}.png`});
 }
 console.log(frames[0],frames.at(-1),errors);assert(+frames.at(-1)[0]>=5);assert(+frames.at(-1)[1]>=2);assert.deepEqual(errors,[]);
 for(const id of ['gameplay-trailer','modes']){await p.evaluate(id=>document.getElementById(id)?.scrollIntoView(),id);await p.waitForTimeout(850);await p.screenshot({path:`verification/${id}.png`})}
 } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
