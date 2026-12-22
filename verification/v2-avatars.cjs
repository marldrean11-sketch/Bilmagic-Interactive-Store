// Run against a local copy with NODE_PATH pointing to playwright-core.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'no-preference'}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(new URL('bilmagic-pack-and-ship.html',process.env.BM_URL||'http://127.0.0.1:4291/').href);
    await page.evaluate(()=>document.querySelector('[data-open-dialog="character-dialog"]').click());
    await page.waitForSelector('#character-dialog[open]',{timeout:3000});
    const result=await page.evaluate(()=>{
      const sheet=document.createElement('canvas'),preview=byId('character-preview'),turn=byId('character-turn');
      sheet.width=7*170;sheet.height=3*272;
      const ctx=sheet.getContext('2d');
      const names=Object.keys(playerCharacters),counts=[];
      for(const [i,id] of names.entries()) {
        document.querySelector(`input[name="player-character"][value="${id}"]`).click();
        for(const [j,angle] of [-22,140,0].entries()) {
          turn.value=angle;turn.dispatchEvent(new Event('input'));
          if(j===2)drawCharacterPreview(.2);
          ctx.drawImage(preview,117,0,170,272,i*170,j*272,170,272);
        }
        counts.push(playerAppearance.name);
      }
      const model=(style,time,pose={})=>{
        const start=faces.length,actor={style,heading:0,x:0,y:0,z:0,speed:0,time,leg:-1,...pose};
        drawWarehouseWorker(actor,characterPart(actor));
        return faces.splice(start);
      };
      const maya=model(playerCharacters.maya,0),head=m=>m.filter(f=>f.center[1]>1.38);
      const shape=m=>JSON.stringify(head(m).map(f=>f.points));
      const silhouettes=new Set(names.map(k=>shape(model(playerCharacters[k],0))));
      const lowHair=m=>m.filter(f=>f.center[1]>1.24&&f.center[1]<1.54&&f.center[2]<-.18);
      const eyeHeight=m=>Math.max(0,...head(m).filter(f=>f.center[2]>.12&&f.center[1]<1.51&&
        f.normal[2]>.99&&parseInt(f.color.slice(1,3),16)<65).map(f=>Math.max(...f.points.map(p=>p[1]))-Math.min(...f.points.map(p=>p[1]))));
      const eyeFrames=Array.from({length:101},(_,i)=>eyeHeight(model(playerCharacters.maya,i*.05)));
      const uniform=characterLook({outfit:'dock-cobalt',glove:'signal-yellow'});
      const walk=phase=>model(uniform,0,{wearsBadge:true,gait:{phase,run:0,strength:1,forward:1,lateral:0}});
      const left=walk(0),right=walk(Math.PI);
      const ankle=(m,side)=>Math.min(...m.flatMap(f=>f.points.filter(p=>p[0]*side>.03).map(p=>p[1])));
      const steps=[left,right].map(m=>[ankle(m,-1),ankle(m,1)]);
      const sidestep=[-1,1].flatMap(lateral=>[Math.PI/2,-Math.PI/2].map(phase=>{
        const gait={phase,lateral,forward:0,run:1,strength:1};
        return avatarFootPose(1,gait,0).foot[0]-avatarFootPose(-1,gait,0).foot[0];
      }));
      const gear=['vest','sleeve','cuff','palm','fingers','thumb'].filter(k=>left.some(f=>f.color===uniform[k]));
      const tagged=left.filter(f=>f.label===uniform.name).length;
      return {sheet:sheet.toDataURL(),counts,silhouettes:silhouettes.size,tail:lowHair(maya).length,steps,sidestep,gear,tagged,
        breath:shape(maya)!==shape(model(playerCharacters.maya,.72)),eyes:[Math.min(...eyeFrames),Math.max(...eyeFrames)]};
    });
    await page.locator('input[value="maya"]').check();
    await page.evaluate(()=>{byId('character-turn').value=-22;drawCharacterPreview();});
    const preview=page.locator('#character-preview');
    const still=await preview.evaluate(c=>c.toDataURL());
    await page.waitForTimeout(360);
    const idle=await preview.evaluate(c=>c.toDataURL());
    await page.click('#character-wave');
    await page.waitForTimeout(220);
    const wave=await preview.evaluate(c=>c.toDataURL());
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForTimeout(1300);
    const calm=await preview.evaluate(c=>c.toDataURL());
    await page.waitForTimeout(320);
    const steady=await preview.evaluate(c=>c.toDataURL());
    const glove=await page.evaluate(()=>{
      const c=document.createElement('canvas'),ctx=c.getContext('2d');
      ctx.translate(28,25);ctx.lineWidth=3;ctx.lineCap='square';
      drawGlovedArm(ctx);drawGripThumb(ctx,.85);
      return {width:ctx.lineWidth,cap:ctx.lineCap};
    });
    if(process.env.BM_PREVIEW)fs.writeFileSync(process.env.BM_PREVIEW,Buffer.from(calm.split(',')[1],'base64'));
    const {sheet,...summary}=result;
    if(process.env.BM_SHEET)fs.writeFileSync(process.env.BM_SHEET,Buffer.from(sheet.split(',')[1],'base64'));
    console.log(summary);
    assert.deepEqual(errors,[]);
    assert.deepEqual(result.counts,['Maya','Rio','Kai','Khem','King','Dana','JC']);
    assert.equal(result.silhouettes,7,'Head geometry should distinguish all seven, even without color');
    assert.ok(result.tail,'Maya needs tied hair behind the cap');
    assert.ok(result.breath,'Idle head should move with breathing');
    assert.ok(result.eyes[0]<result.eyes[1]/2&&result.eyes[1]>.03,'Eyes should blink and reopen');
    assert.equal(result.tagged,2,'Front and rear name tapes');
    assert.deepEqual(result.gear,['vest','sleeve','cuff','palm','fingers','thumb'],'Equipped gear appears on third-person model');
    assert.ok(result.steps.every((s,i)=>Math.abs(s[i])<.01&&s[1-i]>.06),'Only the swinging boot should lift');
    assert.deepEqual(glove,{width:3,cap:'square'},'Glove pass must not leak paint settings onto the next prop');
    assert.ok(still!==idle,'Idle preview animates');
    assert.ok(wave!==idle,'Wave control repaints the model');
    assert.ok(calm===steady,'Reduced-motion preview is stationary');
    assert.ok(result.sidestep.every(spacing=>spacing>.175),'Strafing feet must not pass through each other');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});