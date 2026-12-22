// Use only the Classic UI, including a fragile rejection and a larger carton.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage({reducedMotion:'reduce'}), errors=[];
    p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
    await p.goto('http://127.0.0.1:4291/bilmagic-classic.html');
    const ship=()=>p.click('#ship');
    async function place(kind,r,c){
      await p.click(`.item[data-kind="${kind}"]`);
      await p.click(`#box [aria-label^="Row ${r}, column ${c},"]`);
    }
    await ship();assert.equal(await p.inputValue('#mode'),'classic');
    await place('case',1,1);await place('chalk',1,5);await place('glove',2,1);await place('chalk',2,3);
    await ship();assert.equal(await p.textContent('#shipped'),'1/3');
    for(const last of [false,true]){
      if(last)await p.locator('#cartons .carton').filter({hasText:'Medium'}).click();
      await place('set',1,1);await place('care',2,3);
      if(last){await place('case',3,1);await place('case',4,1);await place('glove',1,5)}
      else await place('glove',3,1);
      await place('chalk',1,4);
      if(!last){await ship();assert.equal(await p.textContent('#shipped'),'1/3')}
      await place('pad',1,3);await ship();
    }
    await p.waitForSelector('#summary[open]');assert.equal(await p.textContent('#summary-title'),'All orders shipped!');
    assert.deepEqual(errors,[]);console.log('PASS Classic:',await p.textContent('#summary-score'));
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
