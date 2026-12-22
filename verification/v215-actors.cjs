// Optional first argument: an external directory for the Canvas proof sheets.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(new URL('bilmagic-pack-and-ship.html',process.env.BM_URL||'http://127.0.0.1:4291/').href);
    const result=await p.evaluate(()=>{
      const sheet=document.createElement('canvas');sheet.width=1400;sheet.height=900;
      const c=sheet.getContext('2d');c.fillStyle='#1c3128';c.fillRect(0,0,1400,900);
      const render=(style,draw,pose={})=>{
        const actor={style,x:0,y:0,z:0,heading:0,time:0,speed:0,leg:-1,preview:true,...pose};
        const start=faces.length;
        try{draw(actor,characterPart(actor));return faces.slice(start)}finally{faces.length=start}
      };
      const stats=m=>({faces:m.length,facets:m.filter(f=>f.points.length===8&&Math.abs(f.normal[1])>.99).length,
        valid:m.every(f=>Math.abs(Math.hypot(...f.normal)-1)<.001&&f.radius>0&&f.points.flat().every(Number.isFinite))});
      const workers=Object.entries(playerCharacters).map(([id,style],i)=>{
        document.querySelector(`input[name="player-character"][value="${id}"]`).click();
        byId('locker-zoom').value=160;
        [-28,0,120].forEach((angle,j)=>{
          byId('character-turn').value=angle;drawCharacterPreview(j===1?.2:undefined);
          c.drawImage(byId('character-preview'),j===1?115:85,0,200,200,i*200,j*200,200,200);
        });
        const m=render(style,drawWarehouseWorker),wave=render(style,drawWarehouseWorker,{previewWave:true});
        const mouth=model=>model.filter(f=>f.normal[2]>.99&&f.center[1]>1.4&&f.center[2]>.12&&
          f.points.every(([x,y])=>Math.abs(x)<.065&&y<1.46)).map(f=>f.points);
        return {id,...stats(m),expression:JSON.stringify(mouth(wave))!==JSON.stringify(mouth(m))};
      });
      const pets=['mochi','biscuit','luna','cat'].map((breed,i)=>{
        const original=window.BMCompanions;
        try {
          window.BMCompanions={...original,dog:()=>breed};
          const style={kind:breed==='cat'?'cat':'dog'};
          const m=render(style,drawWarehousePet),k=breed==='cat'?365:309;
          for(const f of render(style,drawWarehousePet,{heading:.57,leg:1}).sort((a,b)=>depth(a)-depth(b))){
            const [x,y,z]=f.normal;if(z+.22*y<=0)continue;
            c.beginPath();for(const [u,v,w] of f.points)c.lineTo(160+i*350+u*k,862-(v-.22*w)*k);
            c.closePath();c.fillStyle=c.strokeStyle=shade(f.color,0,.87+z*.16+y*.21+x*.10,[0,0,0]);c.stroke();c.fill();
          }
          return {breed,...stats(m)};
        }finally{window.BMCompanions=original}
      });
      function depth(f){return f.center[2]+.22*f.center[1]-(f.bias||0)}
      return {workers,pets,sheet:sheet.toDataURL()};
    });
    const {sheet,workers,pets}=result;console.table(workers);console.table(pets);
    if(process.argv[2])fs.writeFileSync(path.join(process.argv[2],'actors.png'),Buffer.from(sheet.split(',')[1],'base64'));
    assert.deepEqual(errors,[]);assert.equal(workers.length,7);
    assert([...workers,...pets].every(m=>m.valid&&m.facets>0),'Each close-up mesh needs finite, faceted geometry');
    assert(workers.every(m=>m.expression),'Wave changes the smile, not just the arm');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});