// Living Warehouse | world-space print and lighting pass. No extra render loop.
'use strict';
window.BMEdition=(()=>{
  const key='bilmagic-graphics-v2';
  const defaults={version:2,bob:75,reach:100,scale:100,shadows:true,print:true,light:true,glints:true,range:100,smooth:true};
  const prefs={...defaults};
  let writable=true;
  try {
    const raw=localStorage.getItem(key);
    if(raw!==null){
      const data=JSON.parse(raw);
      if(data?.version!==2)throw Error('Unsupported settings');
      for(const [k,v] of Object.entries(defaults))if(typeof data[k]===typeof v)prefs[k]=data[k];
    }
  }catch{writable=false}
  const inks=['#123f32','#224937','#173731','#153d2d'];
  const stamps=inks.map((ink,index)=>{
    const c=document.createElement('canvas');c.width=192;c.height=144;
    const t=c.getContext('2d');
    // The stamp is translucent: highlights and contact shade come from the carton below.
    const fold=t.createLinearGradient(0,0,0,144);
    fold.addColorStop(0,'#fff1bc90');fold.addColorStop(.03,'#ffcf8533');
    fold.addColorStop(.38,'#ffd59900');fold.addColorStop(.83,'#431c090f');fold.addColorStop(1,'#31150670');
    t.fillStyle=fold;t.fillRect(0,0,192,144);
    t.fillStyle='#49240f57';t.fillRect(0,141,192,3);t.fillRect(189,0,3,144);
    t.fillStyle='#fff0ba55';t.fillRect(0,0,2,141);t.fillRect(0,0,189,2);
    // Torn gummed tape, with a split down the centre of the flaps.
    const end=[32,44,36,40][index];
    t.fillStyle='#fad28ab0';t.fillRect(78,0,36,end);
    for(let x=78;x<114;x+=4)t.fillRect(x,end,2,2);
    t.fillStyle='#fff1b76b';t.fillRect(80,0,3,end);
    t.fillStyle='#59301e68';t.fillRect(95,0,2,end-2);
    // Leave the pickable carton's centre free for its live product plate.
    if(index!==3){
      const band=index===1?49:56;
      t.fillStyle=ink;t.fillRect(0,band,192,34);
      t.font='900 25px Arial';t.textAlign='center';t.fillStyle='#fff1cf';t.fillText('BILMAGIC',96,band+26);
      t.textAlign='left';t.fillStyle='#482b1a';
      t.font='bold 13px monospace';t.fillText(['07','EX','08'][index],11,24);
      // Twin arrows remain recognisable after minification without a font dependency.
      const top=index===0?101:10;
      t.strokeStyle='#4c2a17';t.lineWidth=3;t.strokeRect(146,top,34,31);
      for(const x of [156,170]){
        t.fillRect(x-2,top+10,4,15);t.beginPath();t.moveTo(x,top+4);
        t.lineTo(x+6,top+14);t.lineTo(x-6,top+14);t.fill();
      }
      if(index!==1){
        const left=index===0?11:110;
        t.fillStyle='#48281466';t.fillRect(left+1,103,68,30);
        t.fillStyle='#f7eccf';t.fillRect(left,101,68,30);t.fillStyle='#2a2a20';
        for(let x=4;x<62;x+=4)t.fillRect(left+x,105,(x*7%3)+1,14);
        t.font='bold 8px monospace';t.fillText(index===0?'HQ / 07':'QA / 08',left+4,127);
      }
    }
    return c;
  });
  function print(ctx,face,points,lit){
    const [a,,c,d]=points,dx=c[0]-d[0],dy=c[1]-d[1];
    if(Math.abs(dx)<22||Math.abs(a[1]-d[1])<17)return;
    ctx.save();ctx.clip();ctx.globalAlpha=lit?.92:.19;
    ctx.setTransform(dx/192,dy/192,(a[0]-d[0])/144,(a[1]-d[1])/144,d[0],d[1]);
    ctx.drawImage(stamps[face.stockPrint],0,0);ctx.restore();
  }
  // Refinish only the stock furniture and unlabelled packing stock. Product tints stay intact.
  const stockFinish={
    '#8e734e':'#b77a48','#736347':'#a36a3e','#a08359':'#bf8650','#aa8653':'#c38e56','#69644d':'#98613b',
    '#a3936b':'#ca9e68','#305965':'#24504a','#303f46':'#1c3633','#666360':'#534632','#e19b44':'#db902b',
    '#203137':'#12382e','#584431':'#523420','#d6d4b4':'#e3d19e'
  };
  const slabPaint={warehouse:[99,90,82],'cross-dock':[103,98,90],'power-annex':[94,88,87],mezzanine:[99,88,80]};
  const wallPaint={warehouse:'#395852','cross-dock':'#455f60','power-annex':'#41545c',mezzanine:'#425a4f'};
  // Static face terms only. Never brighten an unpowered circuit.
  function bake(face,map){
    const [x,y,z]=face.center,[nx,ny,nz]=face.normal;
    const rack=face.rackGroup, floor=face.concrete&&ny>.95;
    if(rack)face.color=stockFinish[face.color]??face.color;
    if(floor){
      const [r,g,b]=slabPaint[map],variation=(Math.round((x+9)*3+z*7)%7)-3;
      face.color=`rgb(${r+variation},${g+variation},${b+variation})`;
    }else if(face.concrete){
      face.color=wallPaint[map];
      face.lightRamp={start:0,end:3,range:1.12};
    }else if(face.seam&&ny<0)face.color='#243b3a';
    else if(face.matte&&(face.color==='#ac9b50'||face.color==='#c49a57'||face.color==='#c4ac64'))face.color='#d19436';
    // A broad diagonal wash from the clerestory, and a tighter pool under each fixture.
    const strip=Math.max(0,1-Math.abs((z+.48*y+.23*x+5)%5-2.5)*.66);
    const sun=map==='power-annex'?0:strip*strip*Math.max(0,.60*ny+.46*nx-.25*nz);
    const pool=face.fixtureLight**3;
    const shade=rack&&face.material==='cardboard'?(ny<0?-.27:-.15):floor?-.14+pool*.19:0;
    face.indirect=shade+sun*.31+ny*.045+nx*.045;
    if(face.material==='steel'||face.rackProxy){
      if(ny<0)face.indirect-=.15;
      else if(!ny&&(face.rackProxy||face.textureSpan[0]>1))face.lightRamp={start:0,end:3,range:1.12};
    }
    if(face.stockPrint!==undefined)face.lightRamp={start:0,end:3,range:.65};
  }
  function clerestory(surface,box,plate){
    // Recess the window muntins over the existing dispatch wall, outside the aisles.
    for(const x of [-6,-2,2,6]){
      box(x,3.76,23.90,3.9,1.24,.12,'#23373b');
      for(const dx of [-1.42,-.48,.48,1.42]){
        const l=x+dx-.435,r=x+dx+.435;
        surface([[l,3.84,23.81],[r,3.84,23.81],[r,4.93,23.81],[l,4.93,23.81]],'#9ddad9',[0,0,-1],{windowPane:true,bias:-.04});
      }
      box(x,3.72,23.82,3.96,.08,.28,'#9caa9e');
    }
    for(const x of [-6.9,6.9]){
      plate(x,2.97,23.69,2.1,.38,x<0?'INBOUND    01':'OUTBOUND    02',{color:'#133d39',ink:'#f4d689'});
    }
    for(const x of [-2.28,2.28]){
      box(x,4.18,12,.125,.19,23.9,'#30444b');
      box(x,4.16,12,.18,.03,23.9,'#ca993f');
    }
  }
  function controls(){
    for(const input of document.querySelectorAll('[data-optic]')){
      const k=input.dataset.optic, toggle=input.type==='checkbox';
      function update(){
        prefs[k]=toggle?input.checked:input.valueAsNumber;
        if(!toggle)input.nextElementSibling.textContent=input.value+'%';
      }
      if(toggle)input.checked=prefs[k];else input.value=prefs[k];update();
      input.addEventListener('input',()=>{
        update();if(writable)try{localStorage.setItem(key,JSON.stringify(prefs))}catch{writable=false}
        resizeScene();previousPaint='';
      });
    }
    if(!writable)document.getElementById('optics-notice').hidden=false;
  }
  return {prefs,controls,bake,print,clerestory};
})();
