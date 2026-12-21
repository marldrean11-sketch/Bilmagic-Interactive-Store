const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'}),root=process.argv[2]||'http://127.0.0.1:4186/bilmagic-landing.html';
 const errors=[];
 async function page(mobile=false){const p=await b.newPage({viewport:{width:1366,height:768},isMobile:mobile,hasTouch:mobile});p.setDefaultTimeout(4000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await p.addInitScript(()=>{window.contexts=[];window.AudioContext=class extends AudioContext{constructor(...args){super(...args);contexts.push(this)}}});return p}
 try{
 const p=await page();const goto=async()=>p.goto(root); const click=s=>p.locator(s).first().click();
 for(const [mode,dest] of Object.entries({timed:'#shop',free:'#shop',daily:'#daily-dialog',training:'#pause'})){
  await goto();await click(`.mode[href$="mode=${mode}"]`);await p.waitForSelector(dest);console.log(mode,'opened');
  if(mode==='free'){await click('#clock-in');await p.waitForSelector('body[data-playing=true]');await click('#pause');await p.waitForSelector('#pause-dialog[open]');await p.keyboard.press('Escape');await p.waitForSelector('#pause-dialog',{state:'hidden'})}
 }
 await p.waitForSelector('body[data-playing=true]');await click('#fullscreen');await p.waitForFunction(()=>document.fullscreenElement||document.querySelector('#fullscreen').getAttribute('aria-pressed')==='true'); await click('#fullscreen');
 console.log('game performance',await p.evaluate(async()=>{const c=document.querySelector('#warehouse-live'),before=c.dataset.frames;let n=0;const start=performance.now();while(performance.now()-start<3000){await new Promise(requestAnimationFrame);n++}return {browserFPS:n*1000/(performance.now()-start),decorPaused:before===c.dataset.frames}}));
 await goto();assert.equal(await p.evaluate(()=>contexts.length),0);
 await p.keyboard.press('Tab');console.log('focus',await p.evaluate(()=>document.activeElement.textContent.slice(0,30)));
 await click('#mute-all');assert.equal(await p.getAttribute('#mute-all','aria-pressed'),'true');await click('#mute-all');await click('#open-motion-settings');
 await p.locator('[data-mix=masterVolume]').fill('39');
 for(const [k,values] of Object.entries({performance:['low','balanced','high','auto'],motion:['reduced','static','full'],theme:['sunset','morning','rain','midnight','night']}))for(const v of values){await p.selectOption(`[name=landing-${k}]`,v);assert.equal(await p.evaluate(k=>localStorage.getItem('bilmagic-landing:'+k),k),v);if(v==='static'){const sample=()=>p.evaluate(()=>document.querySelector('#warehouse-live').toDataURL().slice(-5000));let a=await sample();await p.waitForTimeout(800);assert.equal(a===await sample(),true)}}
 assert.equal(await p.evaluate(()=>contexts.length),1);await p.keyboard.press('Escape');await p.reload();assert.equal(await p.inputValue('[data-mix=masterVolume]'),'39');
 await p.evaluate(()=>{window.parcels=0;addEventListener('bm-dispatch',()=>parcels++)});for(const s of ['[data-stock=chalk]','[data-stock=balls]','#trial-action','#trial-action'])await click(s);assert.equal(await p.evaluate(()=>parcels),1);
 console.log('demo, audio and settings passed');await click('#jump-to-trailer');await p.waitForFunction(()=>document.querySelector('video').currentTime>.25);await p.waitForFunction(()=>document.querySelector('video').ended,null,{timeout:30000});await click('#replay-trailer');await p.waitForFunction(()=>!document.querySelector('video').paused);console.log('trailer replay passed');
 const saved=JSON.stringify({credits:224,cleared:6,gear:{scanner:2,flashlight:1,tools:2}});await p.evaluate(s=>localStorage.setItem('bill-magic-career-v1',s),saved);await goto();await click('#continue-link');await p.waitForSelector('#shop');assert.equal(await p.evaluate(()=>localStorage.getItem('bill-magic-career-v1')),saved);await goto();await click('a[href="bilmagic-classic.html"]');await click('#ship');console.log('classic',await p.innerText('#ship'));
 const m=await page(true);for(const [width,height] of [[320,640],[390,844],[844,390],[768,1024],[1280,720],[1920,1080]]){
 await m.setViewportSize({width,height});await m.goto(root);await m.waitForTimeout(1550);assert(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow ${width}`);await m.screenshot({path:`verification/view-${width}.png`});await m.tap('#open-motion-settings');await m.waitForSelector('#motion-settings-dialog[open]');await m.keyboard.press('Escape');await m.tap('#start-training-link');await m.waitForSelector('body[data-playing=true]');console.log(width,await m.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,document.getElementById('touch-use').offsetWidth]));}
 await m.emulateMedia({reducedMotion:'reduce'});await m.goto(root);assert.equal(await m.getAttribute('#warehouse-live','data-motion'),'static');
 await p.addInitScript(()=>{window.AudioContext=undefined;window.webkitAudioContext=undefined});await goto();await click('#open-motion-settings');await p.keyboard.press('Escape');await click('#start-game-link:not([hidden]),#continue-link:not([hidden])');await p.waitForSelector('#warehouse-live',{state:'attached'});
 assert.deepEqual(errors,[]);console.log('Browser checks passed');
 }finally{console.log('errors',errors);await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
