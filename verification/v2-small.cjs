const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try {
  const p=await browser.newPage({hasTouch:true,isMobile:true});
  const issues=[];p.on('pageerror',e=>issues.push(e.message));
  await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html?mode=training');
  for(const [width,height] of [[320,568],[360,640],[390,844],[844,390]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(370);
   await p.locator('#coach').waitFor({state:'visible'});
   const conflicts=await p.evaluate(()=>{
    const coach=document.querySelector('#coach').getBoundingClientRect();
    const targets=[coach,...[...document.querySelectorAll('#use,#shift-objective')].filter(el=>el.checkVisibility({visibilityProperty:true})).map(el=>el.getBoundingClientRect())];
    return [...document.querySelectorAll('.touch button,.screen-top button')].filter(el=>{
      const r=el.getBoundingClientRect();return r.width&&r.height&&(r.right>innerWidth+1||r.left<0||targets.some(t=>r.left<t.right&&r.right>t.left&&r.top<t.bottom&&r.bottom>t.top));
    }).map(el=>[el.textContent,Math.round(el.getBoundingClientRect().top),Math.round(coach.top),Math.round(coach.bottom)]);
   });
   if(conflicts.length)issues.push({width,conflicts});
   if(process.argv[2])await p.screenshot({path:process.argv[2]+'/training-'+width+'.jpg'});
  }
  assert.deepEqual(issues,[]);console.log('PASS touch buttons clear of Training instructions');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
