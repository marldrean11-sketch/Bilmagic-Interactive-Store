const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  page.setDefaultTimeout(6500);
  const url='http://127.0.0.1:4291/bilmagic-pack-and-ship.html';
  await page.goto(url);
  assert.equal(await page.locator('#locker-zoom').count(),1,'Locker preview zoom');
  await page.click('#menu');await page.click('#game-menu [data-open-dialog="character-dialog"]');
  await page.locator('#locker-zoom').press('ArrowRight');
  await page.selectOption('#locker-skin','#825438');await page.selectOption('#locker-trim','#458ea1');
  await page.reload();assert.equal(await page.evaluate(()=>playerAppearance.skin),'#825438');
  assert.equal(await page.evaluate(()=>playerAppearance.cuff),'#458ea1');
  await page.goto(url+'?mode=free');await page.click('#clock-in');
  assert(await page.isVisible('#shift-track'));
  for(const [width,height] of [[1920,1080],[1366,768],[1280,720],[820,1180],[390,844],[844,390]]){
    await page.setViewportSize({width,height});await page.waitForTimeout(280);
    const fit=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
    assert(fit,'viewport '+width);if(process.argv[2])await page.screenshot({path:process.argv[2]+'/hud-'+width+'.jpg'});
  }
  assert.deepEqual(errors,[]);console.log('Locker, appearance persistence, HUD and six viewport widths passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
