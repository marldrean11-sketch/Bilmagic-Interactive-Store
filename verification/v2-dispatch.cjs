// Exercise the real use/rotate/ship path from legal station approaches. No save or order injection.
const assert=require('node:assert/strict'),{chromium}=require('playwright-core');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  for(const mode of ['rush','sale','night','precision','pets']){
   await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html');
   await p.click('#contracts');await p.click(`[data-contract=${mode}]`);
   await p.evaluate(()=>{
    window.visit=(type,id)=>{
     const s=stations.find(s=>s.type===type&&(!id||id===s.id)),side=type==='stock'?Math.sign(s.x-s.rackX):0;
     Object.assign(player,{x:s.x+1.1*side,z:s.z-(side?0:1.14),y:s.floor||0,yaw:-side*Math.PI/2,pitch:type==='supply'?Math.atan2(s.y-eyeHeight(),1.14):0});
     if(walkBlocked(player.x,player.z)||findTarget()!==s)throw Error(`Approach ${type} ${id} from ${player.x},${player.z}: ${findTarget()?.type}`);
     use();
    };
    window.take=id=>{
     const i=inventorySlots().findIndex(item=>id?item?.id===id:!item);
     if(i<0)throw Error('Missing '+id+' '+byId('notice').textContent);
     byId('belt').children[i].click();
    };
    if(contract.id==='pets')for(const kind of ['dog','cat']){
     const animal=warehouseCharacters.find(a=>a.style.kind===kind),pose=characterPose(animal,characterTime);
     Object.assign(player,{x:pose.x,y:pose.y,z:pose.z-1,pitch:Math.atan2(animal.style.height*.62-1.56,1),yaw:0});
     if(!interactWithPet())throw Error(kind);
    }
   });
   for(let i=0;i<5;i++){
    await p.evaluate(()=>visit('terminal'));
    await p.waitForFunction(()=>printedReceipt&&receiptReady());await p.evaluate(()=>use());
    await p.waitForFunction(()=>ticket&&shiftReady===null);
    if(mode==='sale'){
      const note=p.locator('#gift-message');
      assert(await note.isVisible());assert.equal(await note.inputValue(),'');
      if(i===0){
        await note.pressSequentially('Great game <b>team</b>!');await note.press('Enter');
        assert(await p.evaluate(()=>!menuOpen()&&!keys.size));
      }
    }
    const result=await p.evaluate(()=>{
     if(contract.id==='night'){if(!outage)throw Error('Power still on');visit('breaker');if(outage)throw Error('Reset failed')}
     for(const id of ticket.items)visit('stock',id);
     for(let n=wrapNeeded();n>0;n--)visit('supply','wrap');
     const label=labelSupply(),gift=ticket.special==='gift';
     for(const id of ['carton',label])visit('supply',id);
     if(gift)visit('supply','gift-note');if(ticket.special==='fragile')visit('supply','divider');
     const recipe=cartonRecipe();take('carton');visit('bench');
     for(const id of recipe){take(id);if(!toolPlacement(held))rotateHeld();visit('bench')}
     if(gift){take('gift-note');visit('bench')}
     for(const item of pack.parts.filter(pt=>products[pt.id]?.fragile&&!pt.wrapped)){take('wrap');visit('bench')}
     take(null);visit('bench');if(!pack.sealed)throw Error('Seal: '+byId('notice').textContent);
     take(label);visit('bench');visit('bench');take('parcel');visit('dock');
     if(byId('parcel-test-dialog').open)byId('ship-tested-parcel').click();
     return [orderIndex,accuracyErrors,career.credits,career.cleared];
    });
    assert.deepEqual(result,[i+1,0,0,0],mode+' order '+i+' '+result);
   }
   await p.waitForSelector('#result[open]');assert.match(await p.textContent('#result-title'),/Target met/);
   if(mode==='sale'){
     await p.click('#career-report button');
     assert.equal(await p.locator('.slip .enclosure').count(),1);
     assert.equal(await p.locator('.enclosure').textContent(),'Gift note: Great game <b>team</b>!');
     assert.equal(await p.locator('.enclosure b').count(),0);
     assert(!await p.evaluate(()=>JSON.stringify(localStorage).includes('Great game')));
     await p.keyboard.press('Escape');
   }
   console.log('PASS',mode,await p.textContent('#report'));
  }
  await p.reload();await p.click('#contracts');await p.click('[data-contract=rush]');
  await p.evaluate(()=>{shiftReady=null;remaining=.05});await p.waitForSelector('#result[open]');
  assert.match(await p.textContent('#result-title'),/Target missed/);assert.deepEqual(errors,[]);console.log('PASS Rush timeout');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
