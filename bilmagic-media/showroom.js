// Static warehouse geometry, materials and collision builders. Each consumer owns its arrays.
'use strict';
window.BMGeometry=function({faces,solids,surfaceTextures,stations,floorTextures,floorTextureScale,products,warehouseMaps,inAnnexWing,fixtures,annexEastStock,annexWall,mezzanine,supplies}){
let currentMap,dockStation;
const canopy=[];
function surface(points,color,normal,options={}) {
  if(options.canopy)canopy.push(options.canopy);
  // Shared by static geometry and animated props. Avoid temporary arrays per face.
  let x=0,y=0,z=0,maxSquared=0;
  for(const p of points){x+=p[0];y+=p[1];z+=p[2]}
  x/=points.length;y/=points.length;z/=points.length;
  for(const p of points)maxSquared=Math.max(maxSquared,(p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2);
  const center=[x,y,z],radius=Math.sqrt(maxSquared);
  const face={points,color,normal,center,radius,...options};
  if(face.material) {
    const u=Math.abs(normal[0])>.9?2:0, v=Math.abs(normal[1])>.9?2:1;
    face.textureSpan=[Math.abs(points[2][u]-points[0][u]),Math.abs(points[2][v]-points[0][v])];
  }
  if(normal[1]>.95&&(face.concrete||face.stairTread)) {
    const [a,,c]=points;
    face.shadowReceiver=[Math.min(a[0],c[0]),Math.max(a[0],c[0]),Math.min(a[2],c[2]),Math.max(a[2],c[2])];
  }
  faces.push(face);
}
function box(x,y,z,w,h,d,color,solid=false,options={}) {
  const l=x-w/2,r=x+w/2,b=y,t=y+h,n=z-d/2,f=z+d/2;
  surface([[l,b,n],[r,b,n],[r,t,n],[l,t,n]],color,[0,0,-1],options);
  surface([[r,b,f],[l,b,f],[l,t,f],[r,t,f]],color,[0,0,1],options);
  surface([[l,b,f],[l,b,n],[l,t,n],[l,t,f]],color,[-1,0,0],options);
  surface([[r,b,n],[r,b,f],[r,t,f],[r,t,n]],color,[1,0,0],options);
  surface([[l,t,n],[r,t,n],[r,t,f],[l,t,f]],color,[0,1,0],options);
  surface([[l,b,f],[r,b,f],[r,b,n],[l,b,n]],color,[0,-1,0],options);
  if(solid) solids.push({l,r,n,f,b,t});
}
function plate(x,y,z,w,h,label,options={}) {
  const {axis="z",side=-1,color="#242d23",ink="#e0e9cd",glow=false,emissive=false,bias=-.018}=options;
  const l=-w/2* -side,r=w/2* -side;
  const points = axis==="z"
    ? [[x+l,y+h,z],[x+r,y+h,z],[x+r,y,z],[x+l,y,z]]
    : [[x,y+h,z-l],[x,y+h,z-r],[x,y,z-r],[x,y,z-l]];
  surface(points,color,axis==="z"?[0,0,side]:[side,0,0],{label,ink,glow,emissive,bias});
}
function stripe(x,z,w,d,color,floor=0) {
  const y=floor+.009;
  surface([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],color,[0,1,0],{bias:-.045,matte:true});
}
let seed=4312;
function random() {
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
}
function textureRandom(seed) {
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}
function textureCanvas(width,height) {
  const tile=document.createElement("canvas");
  tile.width=width;
  tile.height=height;
  return tile.getContext("2d");
}
function makeSurfaceTexture(material) {
  const size=192;
  const tile=textureCanvas(size,size);
  const grain=textureRandom(material==="steel"?111:material==="concrete"?212:392);
  const image=tile.createImageData(size,size);
  const strength=material==="concrete"?22:material==="cardboard"?31:12;
  for(let i=0;i<image.data.length;i+=4) {
    const speck=grain()-.5;
    const value=speck<0?23:225;
    image.data[i]=image.data[i+1]=image.data[i+2]=value;
    image.data[i+3]=Math.abs(speck)*strength;
  }
  tile.putImageData(image,0,0);
  // The middle 100 texels span a face. Keep the outer overscan for oblique views.
  if(material==='steel') {
    const rim=tile.createLinearGradient(0,46,0,146);
    rim.addColorStop(0,'#22150865');rim.addColorStop(.085,'#301d113e');
    rim.addColorStop(.11,'#fff4bf23');rim.addColorStop(.34,'#2c170a0b');
    rim.addColorStop(.84,'#fff0c41c');rim.addColorStop(.92,'#fff2ce67');
    rim.addColorStop(.96,'#fff6dd7a');rim.addColorStop(1,'#ffe1a02e');
    tile.fillStyle=rim;tile.fillRect(0,0,size,size);
    tile.fillStyle='#f9f4da10';
    for(let i=0;i<size;i+=4)tile.fillRect(0,i,size,1);
  }else if(material==='cardboard'){
    tile.fillStyle='#6836140e';
    for(let i=0;i<size;i+=4)tile.fillRect(i,0,1,size);
    tile.fillStyle='#3b1e0f38';tile.fillRect(0,46,size,1);tile.fillRect(46,0,1,size);
    tile.fillStyle='#fff1b942';tile.fillRect(0,145,size,1);tile.fillRect(145,0,1,size);
  }else if(material==='tape'){
    tile.fillStyle='#6a391854';tile.fillRect(95,0,3,size);
    tile.fillStyle='#fff4c745';tile.fillRect(51,0,5,size);tile.fillRect(99,0,2,size);
    return tile.canvas;
  }else if(material==='concrete'){
    // Muted, broad changes in the cement between the smaller flecks of aggregate.
    const cloud=textureCanvas(16,16);
    for(let i=0;i<256;i++){
      cloud.fillStyle=grain()<.48?'#251c150e':'#ffead60c';cloud.fillRect(i%16,i>>4,1,1);
    }
    tile.drawImage(cloud.canvas,0,0,size,size);
  }
  for(let i=0;i<950;i++) {
    const x=grain()*size,y=grain()*size;
    const length=material==="steel"?2+grain()*8:.5+grain()*1.6;
    const dark=grain()<.64;
    tile.fillStyle=material==="steel"?(dark?"#15212b1a":"#e2f1f520"):(dark?"#321f1622":"#fff4da22");
    tile.fillRect(x,y,length,material==="concrete"?.55+grain():.6);
  }
  return tile.canvas;
}
function getSurfaceTexture(material) {
  if(!surfaceTextures.has(material))surfaceTextures.set(material,makeSurfaceTexture(material));
  return surfaceTextures.get(material);
}
function floorFootprints(floor) {
  const footprints=solids.filter(({b,t})=>Math.abs(b-floor)<.11&&t-b>.12&&t-b<4);
  for(const station of stations) {
    if(station.type==="stock"&&station.floor===floor) {
      const l=station.rackX-.77,r=station.rackX+.77;
      footprints.push({l,r,n:station.z-station.rackDepth/2,f:station.z+station.rackDepth/2});
    }
    if(floor===0&&(station.type==="terminal"||station.type==="bench")) {
      footprints.push({l:station.x-.98,r:station.x+.98,n:station.z+.11,f:station.z+.99});
    }
  }
  return footprints;
}
function contactShade([x,,z],footprints) {
  let closest=Infinity;
  for(const {l,r,n,f} of footprints) {
    const dx=Math.max(l-x,0,x-r), dz=Math.max(n-z,0,z-f);
    closest=Math.min(closest,dx*dx+dz*dz);
  }
  return .17*Math.max(0,1-closest/.65);
}
function getFloorAtlas(floor) {
  if(floorTextures.has(floor))return floorTextures.get(floor);
  const scale=floorTextureScale;
  const tile=textureCanvas(18*scale,24*scale);
  tile.fillStyle=tile.createPattern(getSurfaceTexture("concrete"),"repeat");
  tile.fillRect(0,0,tile.canvas.width,tile.canvas.height);

  // Bake the penumbra once for each level. The atlas stays fixed to the floor as the camera moves.
  const mask=textureCanvas(tile.canvas.width,tile.canvas.height);
  mask.fillStyle="#1a1916";
  for(const {l,r,n,f} of floorFootprints(floor)) {
    mask.fillRect((l+8.86)*scale,(n-.19)*scale,(r-l+.28)*scale,(f-n+.38)*scale);
  }
  tile.filter="blur(8px)";
  tile.globalAlpha=.57;
  tile.drawImage(mask.canvas,0,0);
  tile.filter="none";
  tile.globalAlpha=1;

  // Paired, broken wheel scuffs. All wear is baked once, never redrawn per frame.
  const wear=textureRandom(594);
  tile.lineCap='round';
  for(let i=0;i<45;i++) {
    const x=wear()*tile.canvas.width,y=wear()*tile.canvas.height;
    const bend=wear()>.5?1:-1,length=(.6+wear()*2)*scale;
    for(const offset of [0,.43*scale]){
      tile.strokeStyle='#37251915';tile.lineWidth=1.3+wear()*1.5;
      tile.beginPath();tile.moveTo(x+offset,y);
      tile.quadraticCurveTo(x+offset,y+length*.65,x+offset+bend*length*.32,y+length);tile.stroke();
    }
  }
  for(let i=0;i<195;i++) {
    const x=wear()*tile.canvas.width,y=wear()*tile.canvas.height;
    const length=8+wear()*45;
    tile.strokeStyle=wear()<.7?"#35261a20":"#ffebd024";
    tile.lineWidth=.45+wear()*.85;
    tile.beginPath();tile.moveTo(x,y);tile.lineTo(x+length*.20,y+length);tile.stroke();
  }
  floorTextures.set(floor,tile.canvas);
  return tile.canvas;
}
function getFloorTexture(face) {
  if(face.floorTexture)return face.floorTexture;
  const [x,floor,z]=face.center;
  const scale=floorTextureScale,padding=.72;
  const left=Math.max(0,Math.floor((x+9-padding-.75)*scale));
  const top=Math.max(0,Math.floor((z-padding-.75)*scale));
  const atlas=getFloorAtlas(floor);
  const size=Math.ceil((1.5+padding*2)*scale);
  const tile=textureCanvas(size,size);
  tile.drawImage(atlas,left,top,size,size,0,0,size,size);
  face.floorTexture={image:tile.canvas,left,top};
  return face.floorTexture;
}
function carton(x,y,z,w,h,d,tint) {
  box(x,y,z,w,h,d,tint,false,{edges:true,material:"cardboard"});
  const top=y+h+.008,left=x-w*.095,right=x+w*.095,near=z-d*.495,far=z+d*.495;
  surface([[left,top,near],[right,top,near],[right,top,far],[left,top,far]],
    "#a3936b",[0,1,0],{detail:true,bias:-.012,material:"tape"});
}
function rack(x,z,id,side=x<0?1:-1,floor=0,depthScale=1) {
  const rackStart=faces.length;
  const faceX=x+side*.73;
  const product=products[id];
  const rackColor="#305965", beam="#e19b44";
  box(x,floor,z,1.52,.15,4.05*depthScale,"#303f46",true);
  for(const dx of [-.72,.72]) for(const dz of [-1.97*depthScale,1.97*depthScale]) {
    box(x+dx,floor,z+dz,.075,3.72,.086,rackColor,false,{edges:true,material:"steel"});
    const edge=x+dx+side*.04;
    for(let y=floor+.32;y<floor+3.5;y+=.32) {
      surface([[edge,y,z+dz-.025],[edge,y+.049,z+dz-.025],[edge,y+.049,z+dz+.025],[edge,y,z+dz+.025]],"#243539",[side,0,0],{detail:true});
    }
  }
  for(const y of [.23,1.15,2.12,3.31]) {
    box(x,floor+y,z,1.44,.085,3.91*depthScale,"#666360",false,{edges:true,material:"steel",rackInset:true});
    // A single slab replaces the deck and both rails beyond picking distance.
    box(x,floor+y-.015,z,1.535,.143,3.96*depthScale,beam,false,{rackProxy:true});
    for(const dx of [-.73,.73]) box(x+dx,floor+y-.015,z,.075,.143,3.96*depthScale,beam,false,{edges:true,material:"steel",rackInset:true});
  }
  for(let row=0;row<3;row++) for(let col=0;col<5;col++) {
    const y=floor+[.319,1.239,2.209][row];
    const stock = row===1 && col===2;
    const offset=(col-2)*.70*depthScale;
    const color=stock?product.color:["#8e734e","#736347","#a08359","#aa8653","#69644d"][Math.floor(random()*5)];
    const h=.37+random()*.28;
    const cartonX=x+side*(.29-random()*.14);
    const first=faces.length;
    carton(cartonX,y,z+offset,.68,h,(.57+random()*.08)*depthScale,color);
    // At aisle distance keep both long sides and the two exposed ends of each row.
    for(let i=first;i<faces.length;i++) {
      const face=faces[i],nz=face.normal[2];
      if(face.normal[0]===side||nz)face.stockPrint=stock?3:(row+col)%3;
      if(face.normal[1]||(nz<0&&col!==0)||(nz>0&&col!==4))face.rackInset=true;
    }
    if(stock) plate(cartonX+side*.342,y+.095,z+offset,.47*depthScale,.19,product.short,{axis:"x",side,color:"#d6d4b4",ink:"#273024"});
  }
  plate(faceX+side*.043,floor+2.065,z,1.35,.25,product.code,{axis:"x",side,color:"#203137",ink:"#edffc4",glow:true});
  plate(faceX+side*.044,floor+1.96,z,1.22,.12,product.short,{axis:"x",side,color:"#584431",ink:"#fae7bf"});
  const group={x,z,y:floor+1.86,radius:Math.hypot(.85,1.9,2.1*depthScale),far:false,end:faces.length};
  for(let i=rackStart;i<faces.length;i++)faces[i].rackGroup=group;
  stations.push({type:"stock",id,name:product.code+" · "+product.name,x:faceX+side*.12,z,y:floor+1.54,floor,range:2.1,rackX:x,rackDepth:4.05*depthScale});
}
// Each bank is a complete grid: its nearest lamp is the pair of nearest axes.
// Share positions with the builders so the light field follows the actual lamps.
const ceilingX=[-6,0,6],ceilingZ=[1.95,5.2,9.5,14,18.9,22.65];
const deckX=[-5.3,1.2,6.78],deckZ=[14.75,19.3,22.25];
function nearestAxis(value,axis) {
  let d=Infinity;
  for(let i=0;i<axis.length;i++)d=Math.min(d,(value-axis[i])**2);
  return d;
}
function lampLevel(point) {
  const x=point[0],z=point[2];
  let d=nearestAxis(x,ceilingX)+nearestAxis(z,ceilingZ);
  if(currentMap==="mezzanine")d=Math.min(d,nearestAxis(x,deckX)+nearestAxis(z,deckZ));
  return Math.max(0,1-d/24);
}
function buildWarehouse() {
  const cross=currentMap==="cross-dock";
  const annex=currentMap==="power-annex";
  const mezz=currentMap==="mezzanine";
  const ceiling=mezz?7.55:5.3;
  const lamps=ceiling-.565;
  const mapDefinition=warehouseMaps[currentMap];
  for(let x=-9;x<9;x+=1.5) for(let z=0;z<24;z+=1.5) {
    const c=(cross?83:77)+Math.floor(random()*8);
    const eastFloor=annex&&inAnnexWing(x+.75,z+.75);
    surface([[x,0,z],[x+1.5,0,z],[x+1.5,0,z+1.5],[x,0,z+1.5]],"rgb("+(eastFloor?c+5:c)+","+(c+6)+","+(c+10)+")",[0,1,0],{seam:true,concrete:true});
    surface([[x,ceiling,z+1.5],[x+1.5,ceiling,z+1.5],[x+1.5,ceiling,z],[x,ceiling,z]],"#34464d",[0,-1,0],{seam:true});
    if((x+9)%3===0&&(z+.01)%3<.1)stripe(x+.61,z+.78,.75,.031,"#43483c");
  }
  for(let z=0;z<24;z+=1.5) for(const x of [-9,9]) {
    const side=x<0?1:-1;
    for(const [y,h,tint] of [[0,1.02,"#374f57"],[1.02,.13,"#af8a54"],[1.15,ceiling-1.15,"#647880"]]) {
      surface([[x,y,z],[x,y,z+1.5],[x,y+h,z+1.5],[x,y+h,z]],tint,[side,0,0],{seam:true,concrete:y>1.1});
    }
  }
  for(const z of [0,24]) for(let x=-9;x<9;x+=1.5) {
    const side=z===0?1:-1;
    surface([[x,0,z],[x+1.5,0,z],[x+1.5,ceiling,z],[x,ceiling,z]],"#5d737b",[0,0,side],{seam:true,concrete:true});
  }
  for(const z of ceilingZ) {
    box(0,lamps+.255,z,18,.2,.23,"#455b66");
    for(const x of ceilingX) {
      box(x,lamps+.005,z,2.16,.16,.36,"#263941");
      surface([[x-.98,lamps,z-.105],[x+.98,lamps,z-.105],[x+.98,lamps,z+.105],[x-.98,lamps,z+.105]],"#fff0cd",[0,-1,0],{glow:true,lamp:true,source:true});
      fixtures.push([x,z]);
    }
  }
  for(const x of [-8.93,8.93]) for(let z=2;z<24;z+=4) {
    box(x,0,z,.15,ceiling,.23,"#44616e");
    box(x,.12,z,.22,.73,.29,"#835c38");
    box(x,4.19,z,.10,.12,3.92,"#435865");
  }
  if(cross) {
    buildCrossDock(mapDefinition);
    return;
  }
  if(annex) {
    buildPowerAnnex(mapDefinition);
    return;
  }
  if(mezz) {
    buildMezzanine(mapDefinition);
    return;
  }
  for(const x of [-1.73,1.73]) for(let z=4.75;z<20.6;z+=.7) stripe(x,z,.065,.67,"#ac9b50");
  for(let x=-2;x<=2;x+=.47) stripe(x,20.42,.29,.14,"#c2a95b");
  for(const [x,sign] of [[-5.14,"C   STOCK"],[-1.98,"A   STOCK"],[1.95,"B   STOCK"],[5.04,"D   STOCK"]]) {
    box(x,3.31,6.25,1.39,.38,.12,"#303a31");
    plate(x,3.37,6.185,1.32,.228,sign,{color:"#323e32",ink:"#e9eac6",glow:true});
  }
  for(let z=4;z<22;z+=1.17) for(const x of [-7.2,7.2]) stripe(x,z,.047,.62,"#85814b");
  rack(-3.17,7.35,"case"); rack(-3.17,12.2,"chalk"); rack(-3.17,17.05,"care");
  rack(3.17,7.35,"glove"); rack(3.17,12.2,"set"); rack(3.17,17.05,"cue");
  rack(6.35,19.12,"tips");
  rack(-6.35,7.35,"brush"); rack(-6.35,12.2,"rack"); rack(-6.35,17.05,"cloth");
  rack(6.35,7.35,"bridge"); rack(6.35,12.2,"bumper");
  desk(-2.36,3.14,"terminal");
  desk(...mapDefinition.bench,"bench");
  supplyShelf(...mapDefinition.supplies);
  buildDispatch(0,4.22,"07   DISPATCH");
  for(const x of [-6.7,6.7]) {
    box(x,0,23.57,3.08,2.91,.22,"#3c493f");
    plate(x,2.43,23.432,1.8,.23,"STAFF ONLY",{color:"#42483a",ink:"#b8be9f"});
  }
}
function buildCrossDock(site) {
  const wings=[
    {x:-6.38,side:1,z:[7.48,12.18,16.88],items:["brush","rack","cloth"]},
    {x:-2.9,side:-1,z:[7.48,12.18,16.88],items:["case","chalk","care"]},
    {x:.85,side:1,z:[9.36,14.04,18.72],items:["glove","set","cue"]},
    {x:4.03,side:-1,z:[9.36,14.04,18.72],items:["bridge","bumper","tips"]}
  ];
  for(const wing of wings) wing.items.forEach((id,i)=>rack(wing.x,wing.z[i],id,wing.side));
  for(const x of [-5.62,-3.7,.03,5.02,8.18]) for(let z=5.2;z<21.1;z+=.72) {
    stripe(x,z,.045,.58,x>=5?"#c4ac64":"#719d92");
  }
  for(let x=-7.9;x<8;x+=.36) {
    stripe(x,5.28,.22,.12,"#c4ac64");
    stripe(x,21.05,.22,.11,"#c4ac64");
  }
  for(const [x,z,name] of [[-4.6,5.73,"WEST PICK WING"],[2.59,7.02,"EAST PICK WING"],[6.58,11.62,"OUTBOUND LANE"]]) {
    box(x,3.34,z,2.85,.39,.12,"#303f3b");
    plate(x,3.40,z-.066,2.76,.25,name,{color:"#334742",ink:"#dcecc9",glow:true});
  }
  desk(-5.62,3.34,"terminal");
  desk(...site.bench,"bench");
  supplyShelf(...site.supplies);
  buildDispatch(5.94,1.12,"EAST   DISPATCH");
  box(-4.94,0,23.57,3.08,2.91,.22,"#3c493f");
  plate(-4.94,2.43,23.432,1.8,.23,"STAFF ONLY",{color:"#42483a",ink:"#b8be9f"});
}
function buildPowerAnnex(site) {
  const wings=[
    {x:-6.45,side:1,z:[7.8,12.35,16.9],items:["brush","rack","cloth"]},
    {x:-2.83,side:-1,z:[7.8,12.35,16.9],items:["case","chalk","care"]},
    {x:2.25,side:1,z:[7.8,12.35,16.9],items:annexEastStock[0]},
    {x:5.33,side:-1,z:[7.8,12.35,16.9],items:annexEastStock[1]}
  ];
  for(const wing of wings) wing.items.forEach((id,i)=>rack(wing.x,wing.z[i],id,wing.side));
  for(const [start,end] of annexWall) {
    const z=(start+end)/2, depth=end-start;
    box(.04,0,z,.22,3.5,depth,"#52625c",true,{edges:true});
    box(.04,1.03,z,.245,.16,depth,"#9a824c",false,{edges:true});
    for(const z of [start+.12,end-.12]) box(.04,0,z,.32,3.53,.34,"#677570",false,{edges:true});
  }
  box(.04,3.12,12,.33,.41,3.72,"#536352",false,{edges:true});
  plate(.04,3.20,10.12,2.69,.24,"ANNEX   CROSSING",{ink:"#f0e5b3",glow:true});
  for(const x of [-5.52,-3.77,3.12,4.45,7.91]) for(let z=5.54;z<19.76;z+=.69) {
    stripe(x,z,.054,.54,x>0?"#b49d55":"#8ba28c");
  }
  for(let x=.53;x<8.7;x+=.43) {
    stripe(x,5.43,.28,.13,"#c6a45c");
    stripe(x,19.18,.28,.13,"#c6a45c");
  }
  for(const [x,z,sign] of [[-4.67,5.8,"LIT   STOCK"],[3.81,5.78,"EAST   DARK WING"],[-6.92,20.23,"BREAKER   BAY"]]) {
    box(x,3.28,z,2.74,.40,.115,"#384642");
    plate(x,3.35,z-.064,2.63,.24,sign,{color:"#384642",ink:"#e8dfad",glow:true});
  }
  desk(-5.58,3.23,"terminal");
  desk(...site.bench,"bench");
  supplyShelf(...site.supplies);
  buildDispatch(6.14,-6.92,"ANNEX   DISPATCH");
  box(-8.24,0,22.78,.24,2.88,1.87,"#4b5c54",true,{edges:true});
  box(-5.64,0,22.78,.24,2.88,1.87,"#4b5c54",true,{edges:true});
  for(let x=-7.92;x< -5.83;x+=.32) stripe(x,21.66,.21,.13,"#c6a45c");
}
function buildMezzanine(site) {
  const {floor,left,right,foot,landing}=mezzanine;
  const stairX=(left+right)/2, stairWidth=right-left, steps=16;
  const tread=(landing-foot)/steps, rise=floor/steps;
  for(let x=-9;x<9;x+=1.5) for(let z=landing;z<24;z+=1.5) {
    const far=Math.min(24,z+1.5);
    surface([[x,floor,z],[x+1.5,floor,z],[x+1.5,floor,far],[x,floor,far]],"#697b7e",[0,1,0],{seam:true,concrete:true});
    surface([[x,floor-.19,far],[x+1.5,floor-.19,far],[x+1.5,floor-.19,z],[x,floor-.19,z]],"#39443c",[0,-1,0],{seam:true});
  }
  for(let x=-8.75;x<9;x+=1.5) {
    box(x,floor-.20,landing+.04,.98,.20,.18,"#8d7045");
  }
  for(const [min,max] of [[-8.92,left],[right,8.92]]) {
    box((min+max)/2,floor+.89,landing-.055,max-min,.075,.075,"#c6a668");
    box((min+max)/2,floor+.48,landing-.055,max-min,.054,.062,"#85754d");
    for(let x=min;x<=max+.01;x+=1.16)box(x,floor,landing-.05,.065,.95,.071,"#b69963");
  }
  for(let i=0;i<steps;i++) {
    const near=foot+i*tread,far=near+tread,top=(i+1)*rise;
    box(stairX,0,(near+far)/2,stairWidth,top,tread,"#626b5e",false,{edges:true,stairTread:true});
    stripe(stairX,near+.034,stairWidth-.085,.051,i%4===0?"#e0c679":"#a0926a",top);
  }
  for(const x of [left,right]) {
    for(let i=0;i<=steps;i+=4)box(x,i*rise,foot+i*tread,.074,.97,.075,"#b59a60");
    for(const offset of [.52,.94]) {
      surface([[x,offset,foot],[x,floor+offset,landing],[x,floor+offset+.074,landing],[x,offset+.074,foot]],"#bda065",[-1,0,0]);
      surface([[x+.055,offset+.074,foot],[x+.055,floor+offset+.074,landing],[x,floor+offset+.074,landing],[x,offset+.074,foot]],"#c7a975",[0,1,0]);
      surface([[x+.055,offset,foot],[x+.055,offset+.074,foot],[x+.055,floor+offset+.074,landing],[x+.055,floor+offset,landing]],"#bda065",[1,0,0]);
    }
  }
  for(const x of [-7.76,-.74,4.92]) for(const z of [13.05,19.55]) {
    box(x,0,z,.25,floor-.17,.25,"#5c6d5f",true,{edges:true});
    box(x,.16,z,.276,.33,.278,"#9f864d");
  }
  for(const z of deckZ) for(const x of deckX) {
    box(x,floor-.29,z,1.56,.075,.21,"#303f34");
    surface([[x-.68,floor-.306,z-.07],[x+.68,floor-.306,z-.07],[x+.68,floor-.306,z+.07],[x-.68,floor-.306,z+.07]],
      "#e0e6c3",[0,-1,0],{glow:true,lamp:true,source:true});
    fixtures.push([x,z]);
  }
  const racks=[
    {x:-6.35,side:1,items:["brush","rack","cloth"]},
    {x:-2.93,side:-1,items:["case","chalk","care"]},
    {x:.92,side:1,items:["glove","set","cue"]},
    {x:4.33,side:-1,items:["bridge","bumper","tips"]}
  ];
  for(const {x,side,items} of racks) {
    items.forEach((id,i)=>rack(x,[14.51,18.11,21.72][i],id,side,floor,.748));
  }
  for(const [x,y,z,w,sign,side] of [
    [stairX,2.45,6.05,2.2,"STAIRS   TO   STOCK",-1],
    [stairX,floor+2.1,12.84,2.2,"PACK   AND   SHIP   DOWN",1],
    [-3.45,2.26,12.1,2.6,"GROUND   DISPATCH",-1]
  ]) {
    box(x,y-.07,z,w,.37,.10,"#304039");
    plate(x,y,z+side*.052,w-.08,.24,sign,{side,color:"#304039",ink:"#efe1a9",glow:true});
  }
  desk(-2.36,3.34,"terminal");
  desk(...site.bench,"bench");
  supplyShelf(...site.supplies);
  box(-3.45,0,11.35,2.46,.71,1.38,"#505c50",true,{edges:true});
  box(-3.45,0,12.1,3.28,2,.18,"#424e45");
  plate(-3.45,.32,10.655,1.48,.22,"OUTBOUND",{color:"#302f23",ink:"#e2bd76",glow:true});
  addDockScanner(-3.45,10.4,1.6);
  buildBreaker(5.12,9.94);
}
function buildBreaker(x,z) {
  box(x,.66,z,.67,1.43,.23,"#6e765e",true,{edges:true});
  plate(x,1.33,z-.127,.62,.33,"BREAKER",{color:"#332f20",ink:"#edbe78",glow:true});
  stations.push({type:"breaker",name:"Reset breaker",x,y:1.42,z:z-.26,range:2.14});
}
function buildPoolStation() {
  const x=-7.14,z=1.19;
  const wood="#624331",rail="#473326",felt="#246b50",trim="#a78758";
  for(const dx of [-1,1]) for(const dz of [-.39,.39]) {
    box(x+dx,0,z+dz,.16,.78,.16,wood,false,{edges:true});
    box(x+dx,0,z+dz,.19,.12,.19,rail);
  }
  box(x,.65,z,2.52,.26,1.26,wood,true,{edges:true});
  box(x,.91,z,2.51,.032,1.25,felt);
  for(const side of [-1,1]) {
    box(x,.937,z+side*.58,2.52,.104,.10,rail,false,{edges:true});
    box(x+side*1.21,.937,z,.10,.104,1.08,rail,false,{edges:true});
    box(x,.943,z+side*.52,2.25,.041,.04,"#347a54");
  }
  for(const dx of [-1.145,0,1.145]) for(const dz of [-.535,.535]) {
    box(x+dx,.943,z+dz,.115,.043,.105,"#161b18");
  }
  for(const [dx,dz,color] of [[-.7,0,"#f3ecd1"],[.43,0,"#edbb51"],[.52,-.05,"#903e3b"],
    [.52,.05,"#384d9d"],[.61,-.1,"#be7240"],[.61,0,"#262724"],[.61,.1,"#d8c35f"]]) {
    box(x+dx,.943,z+dz,.075,.067,.075,color,false,{edges:true});
  }
  box(x-.33,.963,z-.33,1.27,.024,.026,"#c69b65");
  box(x,.73,z+.637,1.2,.04,.016,trim);
  box(x,2.31,.10,2.59,.38,.124,"#344738",false,{edges:true});
  plate(x,2.38,.166,2.45,.24,"CUE LAB  /  POOL",{side:1,ink:"#e7efbd",glow:true});
  stations.push({type:"pool",name:"Play pool · Cue Lab",x,y:.99,z:z+.69,range:2.45});
}
function buildDispatch(dockX,breakerX,sign) {
  box(dockX,.02,23.63,4.9,3.94,.34,"#333e37");
  for(let y=.26;y<3.35;y+=.185) box(dockX,y,23.421,4.24,.159,.065,y%2>.9?"#475449":"#556357",false,{edges:true});
  for(const x of [dockX-2.29,dockX+2.29]) box(x,0,23.33,.15,3.63,.38,"#8f8051");
  for(const x of [dockX-2.66,dockX+2.66]) {
    box(x,0,21.83,.18,.95,.18,"#9d7a44",true,{edges:true});
    box(x,.53,21.83,.19,.15,.19,"#3c4238");
    box(x,3.10,23.49,.26,.19,.26,"#6a452c",false,{glow:true});
    plate(x,3.14,23.354,.19,.10,"",{color:"#c57e44",glow:true});
  }
  plate(dockX,3.54,23.381,3.3,.43,sign,{ink:"#e9edc6",glow:true});
  box(dockX,0,22.55,2.46,.71,1.56,"#505c50",true,{edges:true});
  plate(dockX,.32,21.766,1.48,.22,"OUTBOUND",{color:"#302f23",ink:"#e2bd76",glow:true});
  addDockScanner(dockX,21.5);
  buildBreaker(breakerX,22.84);
}
function addDockScanner(x,z,endOffset=1.78) {
  const near=z+.36, far=z+endOffset;
  for(const side of [-1,1])stripe(x+side*1.47,z-.49,.075,1.62,"#c49a57");
  for(let offset=-1.25;offset<=1.26;offset+=.25) {
    const left=x+offset, line=z-1.24;
    surface([[left,.009,line],[left+.105,.009,line],[left+.255,.009,line+.21],[left+.15,.009,line+.21]],
      "#c49a57",[0,1,0],{bias:-.046,matte:true});
  }
  box(x,.71,(near+far)/2,2.29,.045,far-near,"#333d36");
  for(const side of [-1,1]) {
    box(x+side*1.14,.742,(near+far)/2,.105,.105,far-near,"#788575",false,{edges:true});
    box(x+side*1.06,.758,far+.055,.13,.39,.15,"#626e62",false,{edges:true});
  }
  box(x,.77,far+.104,2,.345,.11,"#202923");
  box(x,1.115,far+.045,2.25,.115,.21,"#677565",false,{edges:true});
  box(x+.91,.765,z+.63,.17,.37,.18,"#536557",false,{edges:true});
  box(x+.91,1.13,z+.61,.29,.14,.25,"#354639",false,{edges:true});
  plate(x+.91,1.15,z+.481,.21,.09,"",{color:"#69715a"});
  dockStation={type:"dock",name:"Dispatch chute",x,y:1.23,z,range:2.22,near,far};
  stations.push(dockStation);
}
function desk(x,z,type) {
  const terminal=type==="terminal";
  box(x,.88,z,2.06,.13,.92,terminal?"#66827d":"#9b7657",true,{edges:true});
  for(const dx of [-.89,.89]) for(const dz of [-.345,.345]) box(x+dx,0,z+dz,.09,.88,.09,"#435e63");
  box(x,.19,z+.19,1.89,.10,.48,"#4b5946");
  plate(x,.69,z-.351,1.57,.17,terminal?"ORDER TERMINAL":"PACKING BENCH",{ink:terminal?"#d7f479":"#e9c084",glow:true});
  if(terminal) {
    box(x,1.01,z+.07,.51,.08,.34,"#37483a");
    box(x,1.08,z+.19,.15,.22,.2,"#445347");
    box(x,1.26,z+.15,.83,.55,.31,"#344952",false,{edges:true});
    plate(x,1.34,z-.009,.71,.38,"READY",{color:"#233b38",ink:"#defda6",glow:true});
    box(x,.99,z-.34,.64,.042,.18,"#243328");
    for(let n=0;n<9;n++) box(x-.26+n*.065,1.032,z-.35,.034,.009,.07,"#77866d");
    carton(x-.68,.99,z+.18,.29,.19,.35,"#949372");
    const printerX=x+.67;
    box(printerX,1.01,z-.14,.51,.25,.34,"#35433a",false,{edges:true});
    box(printerX,1.23,z-.135,.47,.037,.31,"#566653",false,{edges:true});
    box(printerX,1.177,z-.316,.40,.034,.016,"#141c16");
    box(printerX+.15,1.268,z-.18,.054,.008,.032,"#c8e581",false,{glow:true});
  } else {
    box(x,1.012,z,1.79,.018,.83,"#354938");
    box(x-.78,1.045,z+.33,.28,.10,.18,"#aa773e",false,{edges:true});
    box(x-.76,1.146,z+.32,.14,.07,.12,"#d4b176");
  }
  stations.push({type,name:terminal?"Print pick ticket":"Use packing bench",x,y:1.43,z:z-.51,range:terminal?2.75:2.32,
    printer:terminal?{x:x+.67,y:1.197,z:z-.325}:null});
}
function supplyShelf(center,z) {
  box(center,.91,z,3.17,.13,.85,"#566a57",true,{edges:true,material:"steel"});
  box(center,.17,z,3.17,.10,.66,"#3e5142",false,{edges:true,material:"steel"});
  box(center,1.72,z,3.17,.11,.85,"#546a58",false,{edges:true,material:"steel"});
  for(const x of [center-1.52,center+1.51]) for(const dz of [-.37,.37]) box(x,0,z+dz,.07,2.36,.07,"#576c5a");
  box(center,2.28,z+.32,3.17,.10,.07,"#647864");
  plate(center,2.31,z+.272,2.74,.28,"PACKING SUPPLIES",{ink:"#e6efbc",glow:true});
  for(const [index,id] of Object.keys(supplies).entries()) {
    const x=center+(index%3-1)*1.03, y=index<3?1.04:1.83;
    const supply=supplies[id];
    for(let row=0;row<3;row++) box(x,y+row*.07,z+.06,.64,.058,.51,supply.color,false,{edges:true,material:id==="carton"?"cardboard":null});
    plate(x,y+.006,z-.217,.58,.12,supply.short,{color:index<3?"#263729":"#4a3c31",ink:"#e6efbc",glow:true});
    stations.push({type:"supply",id,name:"Take "+supply.name.toLowerCase(),x,y:y+.15,z:z-.31,range:1.9,
      shelfPoint:[x,y+.175,z-.06]});
  }
}
// Both canvases reuse projection buffers. Only near-plane intersections need clipping arrays.
const projected=[];
let used=0;
// Project a bounding sphere onto a vertical cut through the holiday tree. The
// five inset triangles leave the jagged branch edges and spaces below them open.
function canopyTest(camera){
  if(!canopy.length)return null;
  const dx=canopy[0].x-camera.x,dz=canopy[0].z-camera.z,D=Math.hypot(dx,dz);
  if(D<2.5||dx*camera.sy+dz*camera.cy<1)return null;
  const a=dx/D,b=dz/D;
  return (x,y,z,r)=>{
    const depth=x*a+z*b;
    if(depth<D+r)return false;
    const scale=D/depth,side=Math.abs(x*b-z*a)*scale;
    if(side>1.24)return false;
    const h=camera.y+y*scale;
    if(h<.61||h>4.7)return false;
    const margin=r*D/(depth-r),edge=side+margin*(1+side/D)+.025;
    const rise=margin*(1+Math.abs(y)/depth)+.025;
    for(let j=canopy.length-1;j>=0;j--){
      const tier=canopy[j],above=h-tier.y;
      if(above>=rise&&edge<tier.r*(1-(above+rise)/1.29))return true;
    }
    return false;
  };
}
// Back faces, the deck and the opaque tree core depend on the eye position,
// not the view angles. Keep one byte per static face, never a projected point.
let turnMask,eyeX,eyeY,eyeZ,treeActive;
function collectVisible(visible,camera,width,height,focal,quality,toCamera,clipNear,staticCount=0) {
  const {cy,sy,cp,sp}=camera, halfX=width/(2*focal),halfY=height/(2*focal);
  const mezz=currentMap==='mezzanine', deck=mezzanine.floor, lip=mezzanine.landing+.08;
  const below=mezz&&camera.y<deck-.2, above=mezz&&camera.y>deck;
  const slope=(deck-camera.y)/Math.max(.001,lip-camera.z);
  const concealed=mezz&&canopyTest(camera);
  const limit=mezz?staticCount:0;
  if(limit){
    if(turnMask?.length!==limit)turnMask=new Uint8Array(limit);
    if(eyeX!==camera.x||eyeY!==camera.y||eyeZ!==camera.z||treeActive!==!!concealed){
      eyeX=camera.x;eyeY=camera.y;eyeZ=camera.z;treeActive=!!concealed;
      turnMask.fill(0);
    }
  }
  let currentRack=null;
  const range=quality===0?9:quality===1?7:6;
  for(let indexInScene=0;indexInScene<faces.length;indexInScene++) {
    const face=faces[indexInScene],group=face.rackGroup;
    if(group){
      if(group!==currentRack){
        currentRack=group;
        const distance=(group.x-camera.x)**2+(group.z-camera.z)**2;
        group.far=distance>(range+(group.far?0:.6))**2;
        // A whole rack is contiguous. Cull its enclosing sphere before testing individual faces.
        const a=group.x-camera.x,b=group.y-camera.y,d=group.z-camera.z,k=sy*a+cy*d;
        const far=k*cp+b*sp+group.radius;
        if(far<.07||Math.abs(cy*a-sy*d)>far*halfX+group.radius||Math.abs(b*cp-k*sp)>far*halfY+group.radius){
          indexInScene=group.end-1;continue;
        }
      }
      if(group.far?face.rackInset||face.detail:face.rackProxy)continue;
    }
    const fixed=indexInScene<limit,known=fixed?turnMask[indexInScene]:0;
    if(known===1)continue;
    const c=face.center,dx=c[0]-camera.x,dy=c[1]-camera.y,dz=c[2]-camera.z;
    if(!known){
      const n=face.normal;
      if(n[0]*dx+n[1]*dy+n[2]*dz>=0){
        if(fixed)turnMask[indexInScene]=1;
        continue;
      }
    }
    const radius=face.radius, forward=sy*dx+cy*dz, z=forward*cp+dy*sp, far=z+radius;
    if(far<.07||face.detail&&z>radius*focal*(quality===0?.8:.37))continue;
    const x=cy*dx-sy*dz,y=dy*cp-forward*sp;
    if(Math.abs(x)>far*halfX+radius||Math.abs(y)>far*halfY+radius)continue;
    if(mezz&&!known){
      let hidden=concealed&&(!face.art||face.extent)&&concealed(dx,dy,dz,face.extent||radius);
      // Test the silhouette of the deck at the stair landing, not its entire bounding box.
      if(!hidden&&!face.art&&c[2]>lip){
        hidden=camera.z>=lip&&(below&&c[1]-radius>deck||above&&c[1]+radius<deck-.2)&&c[2]-radius>lip
          ||below&&c[1]>deck&&face.points.every(p=>p[2]>lip&&p[1]>=deck&&p[1]-camera.y<(p[2]-camera.z)*slope)
          ||above&&c[1]<deck-.2&&face.points.every(p=>p[2]>lip&&p[1]<=deck-.2&&p[1]-camera.y>(p[2]-camera.z)*slope);
      }
      if(fixed)turnMask[indexInScene]=hidden?1:2;
      if(hidden)continue;
    }
    // Discard tiny artwork before sorting. Keep nearby lights and all interaction targets.
    if(face.decoration&&!face.silhouette&&radius<.33&&z>3){
      const cutoff=face.art?(quality===0?.9:quality===2?3.8:2.45):(quality===0?2.4:quality===2?6.5:4);
      if(radius*focal<cutoff*z)continue;
    }
    const index=visible.length;
    const item=projected[index]??={face:null,points:[],pos:[0,0,0],depth:0,full:false,texture:null};
    item.face=face;item.texture=null;item.full=false;
    item.pos[0]=x;item.pos[1]=y;item.pos[2]=z;
    const backWall=!mezz&&c[2]>=22.9&&camera.z<22.4&&cy>.48&&face.normal[2]<-.85&&Math.abs(c[0]-dockStation.x)<2.4;
    const depth=(backWall?(dz*cy+(dockStation.x-camera.x)*sy)*cp:z)+(face.bias||0);
    if(face.art){
      if(z>.09){item.depth=depth;visible.push(item)}
      continue;
    }
    let vertices=face.points, clipped=false;
    if(z-radius<.07){
      const near=vertices.map(toCamera);
      if(near.some(p=>p[2]<.07)){
        vertices=clipNear(near);clipped=true;
        if(vertices.length<3)continue;
      }
    }
    const points=item.points;
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(let i=0;i<vertices.length;i++){
      const v=vertices[i];let u,vv,w;
      if(clipped){u=v[0];vv=v[1];w=v[2]}
      else {
        const a=v[0]-camera.x,b=v[1]-camera.y,d=v[2]-camera.z,k=sy*a+cy*d;
        u=cy*a-sy*d;vv=b*cp-k*sp;w=k*cp+b*sp;
      }
      const p=points[i]??=[0,0],px=p[0]=width/2+u*focal/w,py=p[1]=height/2-vv*focal/w;
      left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);
    }
    if(right<0||left>width||bottom<0||top>height)continue;
    if(quality&&face.decoration&&!face.silhouette&&!face.label&&z>3&&(right-left)*(bottom-top)<(quality===2?6:2))continue;
    points.length=vertices.length;
    const floorTile=(face.seam||face.matte)&&face.normal[1]>.95&&(c[1]<.02||mezz&&Math.abs(c[1]-deck)<.02);
    item.depth=depth+(floorTile?1.45:0);
    item.full=!clipped;visible.push(item);
  }
  // Keep projection storage across turns, but not stale animated faces or previous maps.
  for(let i=visible.length;i<used;i++)projected[i].face=null;
  used=visible.length;
}
return {collectVisible,lampLevel,surface,box,plate,stripe,textureCanvas,getSurfaceTexture,floorFootprints,contactShade,getFloorTexture,carton,build(key){
  turnMask=null;canopy.length=0;seed=4312;currentMap=key;buildWarehouse();buildPoolStation();return dockStation;
}};
};

window.BMViews=[
[[0,17.62,0,.035],[-.6,20.14,-.62,-.13],[-6.55,4.15,-2.95,-.18]],
[[7.31,18.92,-.55,.035],[4.48,20.4,-.88,-.16],[6.23,15.62,-.1,-.04]],
[[4.23,18.92,.22,.035],[4.06,20.45,.55,.13],[3.82,14.34,.03,-.02]],
[[-1.48,5.68,.14,.16],[-1,6.87,.29,.25],[4.6,4.14,-.38,.16]]]
window.BMViewNames=[['Dispatch','Trophy case','Cue Lab'],['East dock','Cue freight','Outbound aisle'],['Power wall','Neon eight','East aisle'],['Holiday floor','Tree ornaments','Staircase']]
window.BMLandmarks=[[-2.96,1.49,22.41],[2.45,1.33,21.72],[3.25,2.04,22.35],[.48,1.7,9.56]];
window.BMObjects=(mode,t,dockStation,{plate,carton,surface,ctx},target)=>{
  const {width,height}=ctx.canvas,{x,near}=dockStation;
  if(mode===2)target('lights',6.14,2.3,22.94,.96);
  if(mode===3){target('lights',.2,2.35,10.8,1.55);target('train',.2,.21,9.32,.65);target('globe',-5.42,1.35,11.42,.35)}
  // Collectibles sit against their display faces, not on pick shelves.
  const [X,Y,Z]=BMLandmarks[mode];
  const token=(id,a,b,c,crate)=>{
    if(crate){carton(a,b-.15,c,.42,.32,.32,'#eaa938');plate(a,b-.08,c-.17,.34,.16,'BM ★',{ink:'#392717',color:'#ffe58b',emissive:true})}
    else surface([[a-.15,b-.15,c],[a+.15,b-.15,c],[a+.15,b+.15,c],[a-.15,b+.15,c]],'#ffd45f',[0,0,-1],{bias:-.16,art:([u,v,w],f)=>{
      const R=f*.14/w;ctx.save();ctx.translate(width/2+u*f/w,height/2-v*f/w);ctx.scale(R,R);
      const grad=ctx.createRadialGradient(-.34,-.43,.03,0,0,1);grad.addColorStop(0,'#fff');grad.addColorStop(.45,mode===2?'#54fafa':'#ffda4a');grad.addColorStop(1,'#754017');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.font='bold 1.2px Arial';ctx.fillStyle='#211c21';ctx.textAlign='center';ctx.fillText(mode===2?'8':'★',0,.42);ctx.restore();
    }});
    target(id,a,b,c,.24);
  };
  token('find'+mode,X,Y,Z,mode===1);
  if(t%42>29)token('find4',x-.8,.95,near+.4,true);
};
// Display-only camera. No game inputs, orders, career storage, audio graph or frame loop.
window.BMShowroom=function(canvas){
const ctx = canvas.getContext("2d",{alpha:false});
const surfaceTextures=new Map(), floorTextures=new Map();
const floorTextureScale=48;
const products = {
  case:  {name:"BILMAGIC cue case", code:"A-01", short:"CASE", w:4, h:1, color:"#c4aa72"},
  chalk: {name:"BILMAGIC cue chalk", code:"A-02", short:"CHALK", w:1, h:1, color:"#a3c889"},
  glove: {name:"BILMAGIC playing glove", code:"B-01", short:"GLOVE", w:2, h:1, color:"#93b4bd"},
  set:   {name:"BILMAGIC ball set", code:"B-02", short:"BALL SET", w:2, h:2, color:"#e3a575", fragile:true},
  care:  {name:"Cue care kit", code:"A-03", short:"CARE KIT", w:3, h:1, color:"#d7a5b6", fragile:true},
  cue:   {name:"BILMAGIC pool cue", code:"B-03", short:"POOL CUE", w:5, h:1, color:"#d7bd88"},
  tips:  {name:"BILMAGIC cue tips", code:"D-03", short:"TIPS", w:1, h:1, color:"#b4a3cd"},
  brush: {name:"BILMAGIC table brush", code:"C-01", short:"BRUSH", w:2, h:1, color:"#cfad86"},
  rack:  {name:"BILMAGIC triangle rack", code:"C-02", short:"RACK", w:2, h:2, color:"#c9a16f"},
  cloth: {name:"BILMAGIC table cloth", code:"C-03", short:"CLOTH", w:3, h:1, color:"#84bfad"},
  bridge:{name:"BILMAGIC bridge head", code:"D-01", short:"BRIDGE", w:2, h:1, color:"#bdadd2", fragile:true},
  bumper:{name:"BILMAGIC cushion set", code:"D-02", short:"CUSHION", w:3, h:1, color:"#afbf80"}
};
const supplies = {
  carton:{name:"Shipping carton", short:"BOX", color:"#bb9862"},
  wrap:{name:"Bubble wrap", short:"WRAP", color:"#abd3cc"},
  sticker:{name:"Shipping sticker", short:"LABEL", color:"#e6e2d0"},
  "gift-note":{name:"Gift note", short:"NOTE", color:"#e5c1ab"},
  divider:{name:"Cardboard divider", short:"DIVIDER", w:2, h:1, color:"#b28e65"},
  "gift-label":{name:"Gift shipping label", short:"GIFT TAG", color:"#dec2de"}
};
const startTime = 720;
const careerKey="bill-magic-career-v1";
const starterGear={scanner:0,flashlight:0,tools:0};
let career={credits:0,cleared:0,gear:{...starterGear}}, careerStorage=true;
const tray = {x:2.36,z:3.14,w:1.68,d:.79,y:1.035,columns:5,rows:3};
const player = {x:0,y:0,z:1.52,yaw:0,pitch:0};
const cameraViewKey="bill-magic-camera-view-v1";
let cameraView="first";

const warehouseMaps={
  warehouse:{name:"Warehouse 07",cleared:0,spawn:{x:0,z:1.52,yaw:-.98},bench:[2.36,3.14],supplies:[5.94,3.23]},
  "cross-dock":{name:"Cross-Dock East",cleared:2,spawn:{x:-5.62,z:1.45,yaw:0},bench:[6.84,9.46],supplies:[6.06,4.22]},
  "power-annex":{name:"Power Annex",cleared:4,spawn:{x:-5.58,z:1.53,yaw:0},bench:[3.45,3.50],supplies:[6.88,4.23]},
  mezzanine:{name:"Mezzanine Stockroom",cleared:6,spawn:{x:0,z:1.52,yaw:-.98},bench:[3.4,5.38],supplies:[5.68,3.05]}
};
const dailyMaps=["warehouse","cross-dock","power-annex","mezzanine"];
const dailyRecordPrefix="bill-magic-daily-v1-";
const recapRecordPrefix="bill-magic-recap-v1-";
const annexEastStock=[["glove","set","cue"],["bridge","bumper","tips"]];
const mezzanine={floor:2.85,left:6.36,right:8.56,foot:6.58,landing:12.38};
const warehouseRoutes={
  warehouse:[
    [[-.82,3.9],[.88,5.4],[.75,8.7],[-.88,7.4]],
    [[4.55,4.35],[4.67,7.3],[4.56,10],[4.85,8.1]],
    [[-.92,9.6],[-.88,17.8],[.93,18.1],[.95,11]],
    [[-4.85,5.25],[-4.74,10.4],[-4.75,17.9],[-4.8,20.4]]
  ],
  "cross-dock":[
    [[-4.16,3.35],[-4.08,4.7],[-4.6,7.2],[-4.65,5.1]],
    [[1.4,4.85],[2.48,7.42],[2.43,11.5],[2.26,8.3]],
    [[-4.58,7.15],[-4.54,13],[-4.85,18.7],[-4.91,20.5]],
    [[7.72,12],[7.83,15.5],[7.97,19.35],[8.22,16.8]]
  ],
  "power-annex":[
    [[-4.06,3.4],[-3.36,4.73],[-4.55,5.76],[-4.6,4.76]],
    [[3.35,4.35],[3.72,7.25],[3.64,11.2],[3.51,7.8]],
    [[-4.64,7.2],[-4.6,12.5],[-4.72,18.2],[-4.86,20.4]],
    [[7.79,7.45],[7.91,12.5],[7.96,18.05],[8.2,15.05]]
  ],
  mezzanine:[
    [[-.55,3.9],[1.12,5.1],[1.2,8.2],[.18,7]],
    [[4.11,6.38],[4.85,7.37],[4.6,8.64],[4.01,8.02]],
    [[-.95,5.1],[-.9,8.1],[-.85,11.1],[.21,9.6]],
    [[2.62,13.1],[2.62,17.6],[2.91,21.75],[2.8,16.25]]
  ]
};
const workerRoutes={
  warehouse:[[2.36,2.05],[.83,2.05],[.82,7],[.88,19.7],[0,20.47]],
  "cross-dock":[[6.84,8.39],[8.28,8.39],[8.28,12.3],[7.9,19.2],[5.94,20.47]],
  "power-annex":[[3.45,2.4],[4.89,2.4],[4.89,4.95],[3.72,5.24],[3.72,19.57],[6.14,20.47]],
  mezzanine:[[3.4,4.28],[1.68,4.22],[1.55,7.15],[-.88,8.15],[-3.45,9.37]]
};
const characterStyles=[
  {kind:"dog",name:"Mochi",radius:.31,height:.75,speeds:[1.24,2.75,1.48,1.05],rest:[.7,1.45,2.0,.6],offset:1.15},
  {kind:"cat",name:"Pip",radius:.24,height:.49,speeds:[.75,1.9,1.34,.95],rest:[2.25,.8,1.65,1.5],offset:3.5},
  {kind:"worker",name:"Sam",radius:.36,height:1.72,speeds:[1.06,1.14,.93,1.08],rest:[1.7,.75,2.2,.75],offset:.25,vest:"#efa84d",skin:"#ba8160"},
  {kind:"worker",name:"Alex",radius:.36,height:1.72,speeds:[.95,1.09,1.06,.94],rest:[.9,1.8,.7,2.6],offset:4.1,vest:"#9dbf69",skin:"#825438"}
];
const annexWing={left:.15,right:9,near:5.42,far:19.15};
// Restore the east wing from the breaker end toward Operations.
const annexRowEdges=[annexWing.far,16.45,11.75,annexWing.near];
const annexRowCount=annexRowEdges.length-1;
const annexStartDelay=140, annexRowDelay=320;
const annexWall=[[6.1,10.15],[13.85,18.88]];
const inAnnexWing=(x,z)=>x>=annexWing.left&&x<=annexWing.right&&z>=annexWing.near&&z<=annexWing.far;
const mapPreferenceKey="bill-magic-map-v1";
let currentMap="warehouse", chosenMap="warehouse";
let warehouseCharacters=[], characterTime=0;
const petStrokeTime=1.35, fetchWindupTime=.34, fetchFlightTime=.48;
let petFocus=null, dogFetch=null, playerPetAction=null, workerShipping=false;
const stations = [];
const cameraObstacles=[];
const faces = [];
const solids = [];
const fixtures = [];
let active = false, ended = false, orderIndex = 0, ticket = null, cargo = [], drops = [];
let closedCartons=[], scannedCartons=0, previousSpecial=null;
let orders=[], previousOrders=[], printedAt=0, rushBonuses=0;
let training = false, freePlay = false, coaching = null;
let firstShiftWaypoint=null;
let dailyChallenge=null, dailyPreview=null, dailyElapsed=0;
let pickerDayExpires=0;
const sessionBests=new Map();
let recapTimes={picking:0,packing:0,shipping:0}, recapPhase="picking", accuracyErrors=0;
let freePlayMap=null, lastFloorCue="";
const careerRun=()=>!training&&!freePlay&&!dailyChallenge;
const eyeHeight=()=>player.y+1.56+bob;
const upperFloor=()=>currentMap==="mezzanine"&&player.y>=mezzanine.floor/2;
let held = null, packed = false, movingX = 0, movingZ = 0;
let remaining = startTime, score = 0, mistakes = 0, outage = false;
const annexOffline=()=>currentMap==="power-annex"&&outage;
let annexRestartAt=null;
let light = false, walk = 0, bob = 0, noticeUntil = 0, lastFrame = 0;
const orderCueDuration=3000;
let orderCueKey="", orderCueUntil=0;
const audioSettings={sound:true,music:true,soundVolume:100,petVolume:100,musicVolume:100};
const audioVolumeControls={soundVolume:"sound-volume",petVolume:"pet-volume",musicVolume:"music-volume"};
const characterKey="bill-magic-character-v1";
const playerCharacters={
  maya:{name:"Maya",vest:"#b8c573",skin:"#ba8160",sleeve:"#3b5247",cuff:"#67816a",palm:"#3b3829",fingers:"#504b37",thumb:"#736748"},
  rio:{name:"Rio",vest:"#9fcfdb",skin:"#825438",sleeve:"#34556d",cuff:"#75a4bb",palm:"#263744",fingers:"#3e5665",thumb:"#688391"},
  kai:{name:"Kai",vest:"#edaa6a",skin:"#d3a081",sleeve:"#824e39",cuff:"#bd886a",palm:"#372926",fingers:"#58423c",thumb:"#89695d"},
  khem:{name:"Khem",vest:"#66c3ad",skin:"#a97450",sleeve:"#285f5b",cuff:"#84ae98",palm:"#243d38",fingers:"#426159",thumb:"#719788"},
  king:{name:"King",vest:"#c1a9e0",skin:"#75472d",sleeve:"#514061",cuff:"#ab8ec0",palm:"#342937",fingers:"#59485e",thumb:"#89738c"},
  dana:{name:"Dana",vest:"#edca73",skin:"#c89566",sleeve:"#796432",cuff:"#bea45c",palm:"#463825",fingers:"#625035",thumb:"#8d784b"},
  jc:{name:"JC",vest:"#bdc9ae",skin:"#98664d",sleeve:"#485767",cuff:"#8396a0",palm:"#30383e",fingers:"#515e65",thumb:"#78858d"}
};
const wardrobeCatalog={
  outfit:{
    "dock-cobalt":{name:"Dock Cobalt",price:75,colors:{vest:"#75b6f4",sleeve:"#263f65",cuff:"#76b8d7"}},
    "annex-ember":{name:"Annex Ember",price:100,colors:{vest:"#f4a168",sleeve:"#873e31",cuff:"#e6a26c"}},
    "stockroom-sage":{name:"Stockroom Sage",price:120,colors:{vest:"#b8d693",sleeve:"#3b6853",cuff:"#a2bf87"}}
  },
  glove:{
    "night-grip":{name:"Night Grip",price:35,colors:{palm:"#292b31",fingers:"#464b54",thumb:"#777e8d"}},
    "signal-yellow":{name:"Signal Yellow",price:50,colors:{palm:"#7a6224",fingers:"#ba8c30",thumb:"#f1d06a"}},
    "ice-grip":{name:"Ice Grip",price:60,colors:{palm:"#4e6e77",fingers:"#87acb5",thumb:"#cae9e9"}}
  }
};
const emptyWardrobe={unlocked:[],looks:{}};
let playerCharacter="maya";
let playerAppearance=playerCharacters[playerCharacter];
let pack = null, width = 800, height = 480, clockLabel = "";
const foldTime=380, tapeTime=310, labelTime=320, scanTime=1500, sweepTime=430;
const wrapTime=670, wrapContact=.62, labelContact=.38, packingHandReturn=145;
const cartonOpenTime=770, cartonSetPhase=.24;
const parcelLiftTime=540, parcelSetTime=370, parcelReadTime=790, parcelHandoffTime=1100;
const parcelLiftGrip=.31;
const parcelDimensions=[.62,.27,.39];
let parcelLift=null, parcelHandoff=null;
let parcelInspection=null;
const printTime=840, ticketTakeTime=760, ticketGripPhase=.28, ticketTransferPhase=.64;
const orderReadSeconds=5;
let printedReceipt=null, takingReceipt=null;
let shiftReady=null;
const productHandTime=620, placeReleasePhase=.72, dropReleasePhase=.36, itemTurnTime=370;
const floorGripPhase=.42;
let productMotion=null;
let playerStride=0, playerRunBlend=0;
const conveyorTravel=4500, conveyorSpacing=450, conveyorPitch=.145;
let dispatchScan=null, dockStation=null, conveyorRunAt=0;
const conveyorParcels=[];
let nativeFullscreen = false, previousPaint = "", heldMotion = 0;
const renderModeKey="bill-magic-render-mode-v1";
const fpsLimitKey="bill-magic-fps-limit-v1", fullscreenFpsKey="bill-magic-fullscreen-fps-v1";
const frameIntervals={"30":1000/30,"60":1000/60,uncapped:0};
const renderModes={auto:null,performance:.70,low:.50};
const initialAutoScale=.96;
let renderMode="auto", autoScale=initialAutoScale;
let frameCosts=0, scaleCheckedAt=0, previousMapAt=0, fpsUpdatedAt=0;
let heldPixelRatio=1, heldScale=1;
let fpsLimit="uncapped", showFullscreenFps=true, nextRenderAt=0;
let mouseSensitivity=1, fieldOfView=56;
const renderedFrames=[];
let mapDirty=true;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
const lerp = (a,b,t) => a+(b-a)*t;
function annexRowAt(x,z) {
  if(!inAnnexWing(x,z))return -1;
  for(let row=0;row<annexRowCount;row++)if(z>=annexRowEdges[row+1])return row;
  return -1;
}
function annexRowsOnline(now=performance.now()) {
  if(annexOffline())return 0;
  if(annexRestartAt===null||reducedMotion.matches)return annexRowCount;
  return clamp(1+Math.floor((now-annexRestartAt-annexStartDelay)/annexRowDelay),0,annexRowCount);
}
const bounds = {left:-8.85,right:8.85,near:.32,far:23.65};
const geometry=window.BMGeometry({faces,solids,surfaceTextures,stations,floorTextures,floorTextureScale,products,warehouseMaps,inAnnexWing,fixtures,annexEastStock,annexWall,mezzanine,supplies});
const {surface,box,plate,stripe,textureCanvas,getSurfaceTexture,floorFootprints,contactShade,getFloorTexture,carton}=geometry;
const decorations=window.BMDecor({box,plate,surface,stripe,ctx,solids});
let staticFaces=0;
function setWarehouse(key) {
  if(currentMap===key&&staticFaces)return;
  currentMap=key;
  printedReceipt=null;
  takingReceipt=null;
  productMotion=null;
  playerPetAction=null;
  parcelLift=parcelHandoff=null;
  const [benchX,benchZ]=warehouseMaps[key].bench;
  Object.assign(tray,{x:benchX,z:benchZ});
  faces.length=0;stations.length=0;solids.length=0;fixtures.length=0;
  floorTextures.clear();
  dockStation=geometry.build(key);
  const startDecor=faces.length;
  decorations.build(key);
  for(let i=startDecor;i<faces.length;i++)faces[i].decoration=true;
  cameraObstacles.length=0;
  for(const station of stations) {
    if(station.type!=="stock")continue;
    cameraObstacles.push({l:station.rackX-.77,r:station.rackX+.77,n:station.z-station.rackDepth/2,
      f:station.z+station.rackDepth/2,b:station.floor,t:station.floor+3.75});
  }
  const [supplyX,supplyZ]=warehouseMaps[key].supplies;
  cameraObstacles.push({l:supplyX-1.585,r:supplyX+1.585,n:supplyZ-.43,f:supplyZ+.43,b:0,t:2.60});
  if(key==="mezzanine")cameraObstacles.push({l:-9,r:9,n:mezzanine.landing,f:24,b:mezzanine.floor-.20,t:mezzanine.floor});
  cameraObstacles.push(...solids);
  staticFaces=faces.length;
  const footprintsByFloor=new Map([[0,floorFootprints(0)]]);
  if(key==="mezzanine")footprintsByFloor.set(mezzanine.floor,floorFootprints(mezzanine.floor));
  for(const face of faces) {
    face.fixtureLight=fixtureLevel(face.center);
    if(face.concrete) {
      const footprints=face.normal[1]>.95?footprintsByFloor.get(face.center[1]):null;
      if(footprints)face.contactShade=contactShade(face.center,footprints);
      const levels=face.points.map(point=>fixtureLevel(point)-(footprints?contactShade(point,footprints)*2.5:0));
      const dim=Math.min(...levels), bright=Math.max(...levels);
      if(bright-dim>.16)face.lightRamp={start:levels.indexOf(dim),end:levels.indexOf(bright),range:bright-dim};
    }
    if(key==="power-annex")face.annexRow=annexRowAt(face.center[0],face.center[2]);
  }
  warehouseCharacters=buildWarehouseCharacters(key);
  previousPaint="";mapDirty=true;
}
function fixtureLevel(point) {return geometry.lampLevel(point)}
function characterRouteClear(a,b,floor,style) {
  const samples=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.2)||1;
  const radius=style.radius;
  for(let step=0;step<=samples;step++) {
    const progress=step/samples,x=lerp(a[0],b[0],progress),z=lerp(a[1],b[1],progress);
    if(x<bounds.left+radius||x>bounds.right-radius||z<bounds.near+radius||z>bounds.far-radius)return false;
    if(currentMap==="mezzanine"&&
      (floor>0?z<mezzanine.landing+radius:
        z>=mezzanine.foot-radius&&z<=mezzanine.landing+radius&&x>mezzanine.left-radius&&x<mezzanine.right+radius))return false;
    if(solids.some(s=>s.t>floor+.04&&s.b<floor+style.height&&x>s.l-radius&&x<s.r+radius&&z>s.n-radius&&z<s.f+radius))return false;
  }
  return true;
}
function buildWarehouseCharacters(key) {
  return warehouseRoutes[key].flatMap((patrol,index)=>{
    const style=characterStyles[index], floor=key==="mezzanine"&&index===3?mezzanine.floor:0;
    const delivery=index===2?workerRoutes[key]:null;
    const working=delivery?.every((point,leg)=>!leg||characterRouteClear(delivery[leg-1],point,floor,style));
    const dockLeg=working?delivery.length-1:-1;
    const stops=working?[...delivery,...delivery.slice(1,-1).reverse()]:patrol;
    const track=[];
    let duration=0;
    for(const [leg,from] of stops.entries()) {
      const to=stops[(leg+1)%stops.length];
      if(!characterRouteClear(from,to,floor,style)) {
        const safe=stops.find(point=>characterRouteClear(point,point,floor,style));
        return safe?[{style,floor,home:safe,heading:0,track:[],duration:0}]:[];
      }
      const heading=Math.atan2(to[0]-from[0],to[1]-from[1]);
      const rest=working?(leg===0?3.1:leg===dockLeg?1.25:.2):style.rest[leg];
      const restHeading=working&&leg===0?Math.atan2(tray.x-from[0],tray.z-from[1]):
        working&&leg===dockLeg?Math.atan2(dockStation.x-from[0],dockStation.z-from[1]):heading;
      const job=working?(leg===0?"pack":leg===dockLeg?"scan":leg<dockLeg?"carry":null):null;
      track.push({from,to:from,heading:restHeading,leg,speed:0,job,start:duration,end:duration+rest});
      duration+=rest;
      const speed=working?1.28:style.speeds[leg], travel=Math.hypot(to[0]-from[0],to[1]-from[1])/speed;
      track.push({from,to,heading,leg,speed,job:working&&leg<dockLeg?"carry":null,start:duration,end:duration+travel});
      duration+=travel;
    }
    return [{style,floor,home:stops[0],heading:track[0].heading,track,duration}];
  });
}
function characterPose(character,time) {
  const {style,floor,home,heading,track,duration}=character;
  if(reducedMotion.matches||!active||!duration)return {style,x:home[0],y:floor,z:home[1],heading,speed:0,leg:-1,time:0};
  if(dogFetch?.dog===character) {
    const {pose,to,start,travel,windup}=dogFetch;
    const legTime=Math.max(0,time-start-windup-fetchFlightTime);
    const returning=legTime>=travel;
    const progress=clamp(returning?2-legTime/travel:legTime/travel,0,1);
    const facing=Math.atan2(to[0]-pose.x,to[1]-pose.z)+(returning?Math.PI:0);
    return {...pose,x:lerp(pose.x,to[0],progress),z:lerp(pose.z,to[1],progress),
      heading:facing,speed:legTime>0&&legTime<2*travel?2.85:0,leg:-1,time:legTime,fetching:true,returning};
  }
  if(character.petting) {
    return {...character.petting.pose,speed:0,leg:2, petted:true,time:Math.max(0,time-character.petting.start)};
  }
  const cycle=(Math.max(0,time-(character.delay||0))+style.offset)%duration;
  const part=track.find(segment=>cycle<segment.end);
  const phase=cycle-part.start, progress=phase/(part.end-part.start);
  let direction=part.heading;
  if(!part.speed&&!part.job) {
    const previous=track[(2*part.leg+track.length-1)%track.length].heading;
    const dx=player.x-part.from[0], dz=player.z-part.from[1];
    if(Math.abs(player.y-floor)<.7&&Math.hypot(dx,dz)<2.8)direction=Math.atan2(dx,dz);
    const difference=direction-previous;
    direction=previous+Math.atan2(Math.sin(difference),Math.cos(difference))*easeMotion(Math.min(1,phase/.36));
  }
  return {style,x:lerp(part.from[0],part.to[0],progress),y:floor,z:lerp(part.from[1],part.to[1],progress),
    heading:direction,speed:part.speed,leg:part.leg,time:phase,job:part.job};
}
function visibleCharacters(time) {
  const cy=Math.cos(player.yaw), sy=Math.sin(player.yaw), halfX=width/(2*cameraFocalLength());
  return warehouseCharacters.map(actor=>characterPose(actor,time)).filter(actor=>{
    const dx=actor.x-player.x,dz=actor.z-player.z,depth=dx*sy+dz*cy,distance=Math.hypot(dx,dz);
    return distance<24&&distance>actor.style.radius+.12&&depth>-.7&&Math.abs(dx*cy-dz*sy)<Math.max(0,depth)*halfX+1.15;
  });
}

const colors = new Map();
function rgb(color) {
  if(!colors.has(color)) {
    const out=color.startsWith("#")?[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)):color.match(/\d+/g).map(Number);
    colors.set(color,out);
  }
  return colors.get(color);
}
function shade(color,fog,mul,tint) {
  const [r,g,b]=rgb(color);
  const mixed=mul*(1-fog), normal=1-fog;
  const red=Math.round(Math.min(255,r*mixed+tint[0]*normal+18*fog));
  const green=Math.round(Math.min(255,g*mixed+tint[1]*normal+25*fog));
  const blue=Math.round(Math.min(255,b*mixed+tint[2]*normal+20*fog));
  return "rgb("+red+","+green+","+blue+")";
}
function cameraPoint([x,y,z],cy,sy,cp,sp,eye,origin=player) {
  const dx=x-origin.x, dz=z-origin.z;
  const forward=sy*dx+cy*dz;
  return [cy*dx-sy*dz,(y-eye)*cp-forward*sp,forward*cp+(y-eye)*sp];
}
function buildCameraPose(x,y,z,yaw,pitch,third=false) {
  return {x,y,z,third,cy:Math.cos(yaw),sy:Math.sin(yaw),cp:Math.cos(pitch),sp:Math.sin(pitch)};
}
function projectFromCamera(point,camera) {
  return cameraPoint(point,camera.cy,camera.sy,camera.cp,camera.sp,camera.y,camera);
}
function clipNear(points) {
  const near=.07, clipped=[];
  let prev=points.at(-1), prevInside=prev[2]>=near;
  for(const point of points) {
    const inside=point[2]>=near;
    if(inside!==prevInside) {
      const t=(near-prev[2])/(point[2]-prev[2]);
      clipped.push([lerp(prev[0],point[0],t),lerp(prev[1],point[1],t),near]);
    }
    if(inside) clipped.push(point);
    prev=point;
    prevInside=inside;
  }
  return clipped;
}
function polygon(points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
  ctx.closePath();
}
function animationPhase(now,start,duration) {
  return start===undefined||reducedMotion.matches?1:clamp((now-start)/duration,0,1);
}
const easeMotion=t=>t*t*(3-2*t);
function conveyorMesh(now) {
  const {x,near,far}=dockStation;
  const testing=parcelInspection?.running&&!reducedMotion.matches;
  const moving=(testing||conveyorParcels.length>0);
  const speed=(far-near)/conveyorTravel;
  const offset=moving?(Math.max(0,now-(testing?parcelInspection.startedAt:conveyorRunAt))*speed)%conveyorPitch:0;
  for(let z=near+offset-conveyorPitch;z<far;z+=conveyorPitch) {
    const front=Math.max(near,z), back=Math.min(far,z+.058);
    if(back<=front)continue;
    surface([[x-1.08,.764,front],[x+1.08,.764,front],[x+1.08,.764,back],[x-1.08,.764,back]],
      "#708377",[0,1,0],{edges:true});
  }
  if(parcelHandoff&&now>=parcelHandoff.startedAt+parcelSetTime&&now<parcelHandoff.rollAt)
    drawBeltParcel(x,near,near+.39,parcelHandoff.gift);
  if(testing) {
    const progress=clamp((now-parcelInspection.startedAt)/parcelTestTime,0,1);
    const position=near+Math.sin(progress*Math.PI)*Math.max(0,far-near-.43)*.66;
    drawBeltParcel(x,position,position+.39,ticket?.special==="gift");
  }
  if(!moving)return;
  for(const parcel of conveyorParcels) {
    if(now<parcel.startedAt)continue;
    const front=near+(now-parcel.startedAt)*speed, back=Math.min(front+.39,far);
    if(back<=front)continue;
    drawBeltParcel(x,front,back,parcel.gift);
    if(parcel.sample)plate(x,.82,front-.007,.49,.15,'BM-001',{color:'#e5ff9a',ink:'#18302c',bias:-.08});
  }
}
function drawBeltParcel(x,front,back,gift) {
  carton(x,.768,(front+back)/2,.62,.27,back-front,"#ba9862");
  const labelStart=front+.08,labelEnd=Math.min(front+.20,back);
  if(labelEnd<=labelStart)return;
  box(x+.16,1.042,(labelStart+labelEnd)/2,.19,.006,labelEnd-labelStart,
    gift?"#e7c9e8":"#eee6ce",false,{bias:-.12});
  if(labelEnd-labelStart<.08)return;
  for(let index=0;index<6;index++) {
    box(x+.10+index*.022,1.049,labelStart+.045,index%3===0?.009:.005,.003,.055,"#394438",false,{bias:-.13});
  }
}
function dispatchMesh(now) {
  if(!dispatchScan||now<dispatchScan.startedAt||now>=dispatchScan.endsAt)return;
  const {x,z}=dispatchScan.station;
  plate(x+.91,1.15,z+.48,.21,.09,"",{color:"#a0f8ae",emissive:true,bias:-.04});
  if(reducedMotion.matches||now>=dispatchScan.startedAt+sweepTime)return;
  const sweep=z+.34+.97*animationPhase(now,dispatchScan.startedAt,sweepTime);
  surface([[x-.93,.783,sweep],[x+.93,.783,sweep],[x+.93,.783,sweep+.04],[x-.93,.783,sweep+.04]],
    "#78f19f",[0,1,0],{emissive:true,bias:-.13});
}
const characterCorners=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const characterSides=[
  [[0,1,2,3],[0,0,-1]],[[5,4,7,6],[0,0,1]],
  [[4,0,3,7],[-1,0,0]],[[1,5,6,2],[1,0,0]],
  [[3,2,6,7],[0,1,0]],[[4,5,1,0],[0,-1,0]]
];
function characterPart(actor) {
  const ca=Math.cos(actor.heading), sa=Math.sin(actor.heading);
  return (x,y,z,w,h,d,color,pitch=0,yaw=0)=>{
    const cx=actor.x+ca*x+sa*z, cy=actor.y+y, cz=actor.z+ca*z-sa*x;
    const heading=actor.heading+yaw, c=Math.cos(heading),s=Math.sin(heading);
    const cp=Math.cos(pitch),sp=Math.sin(pitch);
    const rotate=(a,b,k)=>{
      const depth=sp*b+cp*k;
      return [c*a+s*depth,cp*b-sp*k,c*depth-s*a];
    };
    const points=characterCorners.map(([a,b,k])=>{
      const [dx,dy,dz]=rotate(a*w/2,b*h/2,k*d/2);
      return [cx+dx,cy+dy,cz+dz];
    });
    for(const [indices,normal] of characterSides)surface(indices.map(index=>points[index]),color,rotate(...normal));
  };
}
const rightRest=[.30,.78,.03], rightHold=[.23,1.05,.39], leftRest=[-.30,.78,.03];
const blendPoint=(from,to,phase)=>from.map((value,index)=>lerp(value,to[index],phase));
const actionEase=value=>easeMotion(clamp(value,0,1));
function avatarSegment(part,start,end,width,color) {
  const [x,y,z]=blendPoint(start,end,.5);
  const dx=end[0]-start[0],dy=end[1]-start[1],dz=end[2]-start[2];
  part(x,y,z,width,Math.hypot(dx,dy,dz)+.04,width,color,
    -Math.atan2(Math.hypot(dx,dz),-dy),Math.atan2(dx,dz));
}
function drawAvatarArm(part,side,wrist,bob,style,torsoPoint) {
  const shoulder=torsoPoint([side*.279,1.24+bob,0]);
  const offset=Math.hypot(...wrist.map((value,index)=>value-shoulder[index]));
  const hand=offset>.79?blendPoint(shoulder,wrist,.79/offset):wrist;
  const elbow=blendPoint(shoulder,hand,.53);
  elbow[0]+=side*.07;
  elbow[1]-=.09;
  avatarSegment(part,shoulder,elbow,.122,style.sleeve);
  avatarSegment(part,elbow,hand,.105,style.sleeve);
  part(...hand,.11,.088,.11,style.thumb);
}
function drawUniformNameBadge(actor,torsoPoint,bob) {
  for(const side of [-1,1]) {
    const halfWidth=side===-1?.197:.136,centerY=(side===-1?1.21:1.14)+bob;
    const z=side*.152;
    const point=(x,y)=>playerWorldPoint(torsoPoint([x,y,z]),actor);
    const origin=playerWorldPoint(torsoPoint([0,0,0]),actor);
    const toward=playerWorldPoint(torsoPoint([0,0,side]),actor);
    const normal=toward.map((coordinate,index)=>coordinate-origin[index]);
    const left=halfWidth*side;
    surface([point(left,centerY+.035),point(-left,centerY+.035),
      point(-left,centerY-.035),point(left,centerY-.035)],"#25332a",normal,
      {label:actor.style.name,ink:"#f5efdb",emissive:true,bias:-.008});
  }
}
function drawWarehouseWorker(actor,part) {
  const {style,time,speed,leg,job,gait}=actor;
  const walkSwing=speed?Math.sin(time*11*speed)*.46:0;
  const crouch=actor.action?.crouch||0;
  const bob=gait?Math.abs(Math.cos(gait.phase))*lerp(.022,.058,gait.run)*gait.strength*(1-crouch):
    speed?Math.abs(Math.sin(time*11*speed))*.025:0;
  const lean=(gait?.run||0)*.24+(actor.action?.lean||0);
  const c=Math.cos(lean),s=Math.sin(lean);
  const torsoPoint=([x,y,z])=>[x,.72+(y-.72)*c-z*s-crouch*.38,(y-.72)*s+z*c];
  const upper=(x,y,z,w,h,d,color)=>part(...torsoPoint([x,y,z]),w,h,d,color,lean);
  const checking=!speed&&leg>=0&&!job;
  const nearby=Math.hypot(actor.x-player.x,actor.z-player.z)<2.8&&Math.abs(actor.y-player.y)<.7;
  const limb=(x,y,z,width,length,depth,angle,color)=>{
    part(x,y-Math.cos(angle)*length/2,z-Math.sin(angle)*length/2,width,length,depth,color,angle);
  };
  const uniform=style.sleeve||"#415960", boots="#252b2b", strip="#e6e2a7";
  upper(0,.66+bob,0,.39,.21,.26,uniform);
  upper(0,1.075+bob,0,.47,.54,.29,style.vest);
  upper(0,.986+bob,.147,.46,.043,.015,strip);
  upper(0,1.097+bob,-.147,.44,.045,.015,strip);
  upper(-.132,1.195+bob,.151,.037,.215,.02,strip);
  upper(.132,1.195+bob,.151,.037,.215,.02,strip);
  if(actor.wearsBadge)drawUniformNameBadge(actor,torsoPoint,bob);
  else upper(.055,1.135+bob,.157,.082,.058,.024,"#e9e4ce");
  upper(0,1.456+bob,0,.272,.267,.246,style.skin);
  if(currentMap==='mezzanine'&&!gait){
    upper(0,1.61+bob,.02,.35,.08,.32,'#fff4dc');
    upper(0,1.71+bob,.02,.28,.14,.26,'#c8363e');
    upper(.09,1.81+bob,0,.16,.08,.14,'#de3542');
    upper(.19,1.8+bob,0,.09,.09,.09,'#fff5da');
  } else upper(0,1.612+bob,.022,.34,.12,.31,style.vest);
  upper(0,1.556+bob,.16,.36,.043,.223,"#4b5548");
  for(const side of [-1,1]) {
    const swing=side*walkSwing;
    upper(side*.052,1.471+bob,.125,.033,.028,.014,boots);
    if(gait)drawAvatarLeg(part,side,gait,crouch,bob,uniform,boots);
    else {
      limb(side*.107,.755+bob,0,.153,.60,.17,swing,uniform);
      part(side*.107,Math.max(.064,.755+bob-.63*Math.cos(swing)),-.63*Math.sin(swing)+.045,.164,.118,.275,boots);
    }
    const wrist=side===1?actor.action?.right:actor.action?.left;
    if(wrist){drawAvatarArm(part,side,wrist,bob,style,torsoPoint);continue;}
    if(gait) {
      const {reach}=avatarFootPose(side,gait,crouch);
      const arm=torsoPoint([side*.30-gait.lateral*reach*.33,.78+gait.run*.30,-gait.forward*reach*.72+gait.run*.10]);
      drawAvatarArm(part,side,arm,bob,style,torsoPoint);continue;
    }
    const waving=(actor.previewWave||checking&&nearby)&&side===1;
    const arm=job==="pack"?-1.12+Math.sin(time*7+side)*.24:
      job?-1.15:waving?-2.25+Math.sin(time*13)*.28:checking?-1.05:-swing*.72;
    limb(side*.279,1.24+bob,0,.115,.40,.12,arm,style.sleeve||"#527078");
    part(side*.279,1.24+bob-.441*Math.cos(arm),-.441*Math.sin(arm),.104,.10,.108,style.thumb||style.skin,arm);
  }
  if(checking&&!nearby) {
    part(.03,1.083,.382,.25,.017,.31,"#37463c",-.42);
    part(.03,1.101,.374,.193,.005,.26,"#e1dfc9",-.42);
  }
  if(actor.action) {
    if(actor.action.prop)drawAvatarProp(part,actor.action.prop,actor);
  } else if(job==="pack"&&time<1.65) {
    part(.38,1.064,.68,.36,.05,.26,"#ba9862");
    for(const side of [-1,1]) {
      part(.38+side*.16,1.143,.68,.04,.13,.26,"#ba9862");
      part(.38,1.143,.68+side*.11,.36,.13,.04,"#ba9862");
    }
    part(.39,1.109,.70,.15,.055,.12,"#79a288");
  } else if(job==="carry"||job==="pack"||(job==="scan"&&time<.6)) {
    const packing=job==="pack", x=packing?.38:0, z=packing?.68:.40;
    const y=packing?1.14:1.075+bob;
    part(x,y,z,.38,.21,.28,"#ba9862");
    part(x,y+.107,z,.069,.008,.28,"#dbc087");
    part(x+.083,y+.112,z+.038,.09,.01,.075,"#eee6ce");
  }
}
function drawCharacterNameTag(actor,camera) {
  const {name,kind}=actor.style;
  if(!name||!camera)return;
  const x=actor.x,z=actor.z,y=actor.y+(kind==="dog"?.93:kind==="cat"?.83:1.87);
  const depth=projectFromCamera([x,y,z],camera)[2];
  if(depth<.4||depth>8.5)return;
  const halfHeight=clamp(depth*13/cameraFocalLength(camera),.023,.087);
  const halfWidth=halfHeight*(name.length*.57+1.45);
  const left=x-camera.cy*halfWidth,right=x+camera.cy*halfWidth;
  const near=z+camera.sy*halfWidth,far=z-camera.sy*halfWidth;
  surface([[left,y+halfHeight,near],[right,y+halfHeight,far],
    [right,y-halfHeight,far],[left,y-halfHeight,near]],"#202921",
    [-camera.sy,0,-camera.cy],{label:name,ink:"#f4ebd5",emissive:true,bias:-.08});
}

function drawWarehousePet(actor,part) {
  const {style,time,speed,leg,petted,fetching,returning}=actor;
  const dog=style.kind==="dog", playing=!speed&&leg===2, resting=!speed&&leg===0;
  const phase=time*(speed>1.5?18:12);
  const bouncing=speed?Math.abs(Math.sin(phase))*.033:
    playing?Math.max(0,Math.sin(time*9))*.065:0;
  const fur=dog?"#b88454":"#bd6e3f", lightFur=dog?"#e5c396":"#edc697";
  const darkFur=dog?"#6d4b37":"#8d482c", collar=currentMap==="mezzanine"?"#ec3444":dog?"#558c77":"#6f87af";
  if(currentMap==='mezzanine')for(const d of [-1,1])part(d*.065,(.51+bouncing-(playing?.12:0))*(dog?1:.73),dog?.47:.35,.10,.09,.05,dog?'#be222e':'#e53a4d',d*.45);
  const scale=dog?1:.73, width=dog?.31:.25;
  const bodyY=(.34+bouncing-(playing?.038:resting?.035:0))*scale;
  const noseY=(.54+bouncing-(playing?.12:0))*scale;
  part(0,bodyY,0,width,.30*scale,.62*scale,fur,playing?-.14:0);
  part(0,bodyY-.072*scale,.14*scale,width*.90,.173*scale,.27*scale,lightFur);
  part(0,noseY,.338*scale,.254*scale,.248*scale,.251*scale,fur);
  part(0,noseY-.027*scale,.388*scale,.27*scale,.061*scale,.245*scale,collar);
  part(0,noseY-.064*scale,.50*scale,.177*scale,.112*scale,(dog?.23:.11)*scale,lightFur);
  part(0,noseY-.036*scale,(dog?.615:.557)*scale,.081*scale,.058*scale,.048*scale,"#332b28");
  for(const side of [-1,1]) {
    const earWidth=dog?.084:.075, earHeight=dog?.185:.16;
    part(side*(dog?.133:.083)*scale,noseY+(dog?.001:.164)*scale,.315*scale,
      earWidth*scale,earHeight*scale,.103*scale,dog?darkFur:fur,dog?.30:0);
    if(!dog)part(side*.083*scale,noseY+.163*scale,.373*scale,.042*scale,.082*scale,.018*scale,"#e7a58b");
    part(side*.081*scale,noseY+.035*scale,.468*scale,.032*scale,.033*scale,.018*scale,"#302821");
    for(const end of [-1,1]) {
      const stride=speed?Math.sin(phase+side*end*Math.PI/2)*.54:playing&&end===1?-.30:0;
      const hip=(.245+bouncing-(resting?.044:0))*scale;
      const foot=side*width*.33;
      const z=end*.215*scale;
      part(foot,hip-.086*scale*Math.cos(stride),z-.086*scale*Math.sin(stride),.082*scale,.186*scale,.081*scale,darkFur,stride);
      part(foot,Math.max(.047*scale,hip-.191*scale*Math.cos(stride)),z-.191*scale*Math.sin(stride)+.021*scale,
        .091*scale,.081*scale,.110*scale,lightFur);
    }
  }
  const wag=leg<0?0:Math.sin(time*(dog?11:4))*(dog?.53:.21);
  part(Math.sin(wag)*.115*scale,bodyY+(dog?.095:.16)*scale,-.417*scale,
    (dog?.078:.059)*scale,.075*scale,(dog?.265:.32)*scale,darkFur,dog?.55:1.03,wag);
  if(fetching&&returning)drawFetchBall(playerWorldPoint([0,noseY-.08,.64],actor));
  if(playing&&!petted) {
    const toyX=Math.sin(time*6)*.13*scale, toyY=(.054+Math.abs(Math.sin(time*9))*.038)*scale;
    part(toyX,toyY,.64*scale,.108*scale,.108*scale,.108*scale,dog?"#d69055":"#6eaeb0",time*2);
  }
}
function drawFetchBall([x,y,z]) {
  const radius=.068;
  const ring=Array.from({length:8},(_,index)=>{
    const angle=index*Math.PI/4;
    return [x+Math.cos(angle)*radius,y,z+Math.sin(angle)*radius];
  });
  for(const side of [-1,1]) for(let i=0;i<ring.length;i++) {
    const a=ring[i],b=ring[(i+1)%ring.length],angle=(i+.5)*Math.PI/4;
    surface([a,b,[x,y+side*radius,z]],i%4===0?"#f2d896":"#df8653",
      [Math.cos(angle)*.65,side*.69,Math.sin(angle)*.65],{glow:true});
  }
}
function drawWarehouseCharacters(characters,camera) {
  for(const actor of characters) {
    const part=characterPart(actor);
    if(actor.style.kind==="worker")drawWarehouseWorker(actor,part);
    else drawWarehousePet(actor,part);

  }
  if(dogFetch&&!reducedMotion.matches) {
    const {pose,to,launch,start,windup,travel}=dogFetch;
    const elapsed=characterTime-start-windup;
    if(elapsed>=0&&elapsed<fetchFlightTime+travel) {
      const flight=clamp(elapsed/fetchFlightTime,0,1);
      const y=lerp(launch[1],pose.y+.07,flight)+Math.sin(flight*Math.PI)*.46;
      drawFetchBall([lerp(launch[0],to[0],flight),y,lerp(launch[2],to[1],flight)]);
    }
  }
}
function cameraFocalLength(camera) {
  const viewHeight=Math.min(height,width*.73/.94);
  return viewHeight*(camera?.zoom??1)/(2*Math.tan(fieldOfView*Math.PI/360));
}
function movingShadowSprite(box) {
  const key=box?"parcel-shadow":"actor-shadow";
  if(surfaceTextures.has(key))return surfaceTextures.get(key);
  const tile=textureCanvas(64,64);
  if(box) {
    tile.filter="blur(5px)";
    tile.fillStyle="#131a20a6";
    tile.beginPath();
    tile.roundRect(13,14,38,36,6);
    tile.fill();
  } else {
    const fade=tile.createRadialGradient(32,32,0,32,32,32);
    fade.addColorStop(0,"#11191fd6");
    fade.addColorStop(.36,"#11191fb4");
    fade.addColorStop(.67,"#11191f55");
    fade.addColorStop(1,"#11191f00");
    tile.fillStyle=fade;
    tile.fillRect(0,0,64,64);
  }
  surfaceTextures.set(key,tile.canvas);
  return tile.canvas;
}
function movingShadow(x,y,z,heading,wide,long,elevation,box=false) {
  let awayX=0,awayZ=0,weight=0;
  for(const [lx,lz] of fixtures) {
    const dx=x-lx,dz=z-lz;
    const influence=Math.max(0,1-(dx*dx+dz*dz)/18)**2;
    awayX+=dx*influence;awayZ+=dz*influence;weight+=influence;
  }
  const cy=Math.cos(heading),sy=Math.sin(heading);
  const drift=.22*elevation/Math.max(1,weight);
  x+=awayX*drift;z+=awayZ*drift;
  const spread=elevation*.13;
  const along=[cy*(wide+spread),-sy*(wide+spread)];
  const forward=[sy*(long+spread),cy*(long+spread)];
  const radiusX=Math.abs(along[0])+Math.abs(forward[0]);
  const radiusZ=Math.abs(along[1])+Math.abs(forward[1]);
  return {x,y,z,along,forward,radiusX,radiusZ,box,projections:new Map()};
}
function sceneMovingShadows(characters,playerPose,third,now) {
  const shadows=[];
  if(active||parcelHandoff) {
    const crouch=playerPose?.crouch??0;
    shadows.push(movingShadow(player.x,player.y,player.z,player.yaw,.27,.35,1.18-crouch*.45));
    if(playerPose?.prop?.id==="parcel") {
      const {point,size}=playerPose.prop;
      // The first-person parcel is held farther forward in the view than the avatar's grip.
      let reach=third?0:.43;
      if(!third&&playerPose.kind==="set-parcel") {
        reach*=1-actionEase((now-parcelHandoff.startedAt)/parcelSetTime);
      } else if(!third&&parcelLift) {
        const grip=parcelLift.drop?floorGripPhase:parcelLiftGrip;
        const lift=animationPhase(now,parcelLift.startedAt,parcelLiftTime);
        reach*=actionEase((lift-grip)/(1-grip));
      }
      const [x,y,z]=playerWorldPoint(reach?[point[0],point[1],point[2]+reach]:point);
      const [w,,d]=size||parcelDimensions;
      shadows.push(movingShadow(x,player.y,z,player.yaw,w*.66,d*.69,y-player.y,true));
    }
  }
  for(const actor of characters) {
    const {x,y,z,heading,style}=actor;
    const human=style.kind==="worker";
    shadows.push(movingShadow(x,y,z,heading,style.radius,style.radius*(human?1.15:1.58),human?1.12:style.height*.6));
    if(actor.job==="carry") {
      const [px,,pz]=playerWorldPoint([0,1.08,.40],actor);
      shadows.push(movingShadow(px,y,pz,heading,.28,.21,1.08,true));
    }
  }
  return shadows;
}
function shadowProjection(shadow,y,toCamera,focal,axes) {
  if(shadow.projections.has(y))return shadow.projections.get(y);
  const [x,v,z]=toCamera([shadow.x,y,shadow.z]);
  let transform=null;
  if(z>.23) {
    const scale=focal/z;
    const [u0,u1,u2]=axes[0], [v0,v1,v2]=axes[2];
    const dx=[(u0-x/z*u2)*scale,(v/z*u2-u1)*scale];
    const dz=[(v0-x/z*v2)*scale,(v/z*v2-v1)*scale];
    const [ax,az]=shadow.along,[bx,bz]=shadow.forward;
    const a=(dx[0]*ax+dz[0]*az)/32,b=(dx[1]*ax+dz[1]*az)/32;
    const c=(dx[0]*bx+dz[0]*bz)/32,d=(dx[1]*bx+dz[1]*bz)/32;
    const cx=width/2+x*scale,cy=height/2-v*scale;
    const radiusX=32*(Math.abs(a)+Math.abs(c)),radiusY=32*(Math.abs(b)+Math.abs(d));
    if(Math.abs(a*d-b*c)>.004&&cx+radiusX>=0&&cx-radiusX<=width&&cy+radiusY>=0&&cy-radiusY<=height) {
      transform=[a,b,c,d,cx-32*(a+c),cy-32*(b+d)];
    }
  }
  shadow.projections.set(y,transform);
  return transform;
}
function drawMovingShadows(face,shadows,toCamera,focal,axes,dark) {
  const [left,right,near,far]=face.shadowReceiver, y=face.center[1];
  let clipped=false;
  for(const shadow of shadows) {
    if(Math.abs(shadow.y-y)>(face.stairTread?.32:.12)||
      shadow.x+shadow.radiusX<left||shadow.x-shadow.radiusX>right||
      shadow.z+shadow.radiusZ<near||shadow.z-shadow.radiusZ>far)continue;
    const transform=shadowProjection(shadow,y,toCamera,focal,axes);
    if(!transform)continue;
    if(!clipped) {
      ctx.save();
      ctx.clip();
      ctx.globalAlpha=dark?.32:.77;
      clipped=true;
    }
    ctx.setTransform(...transform);
    ctx.drawImage(movingShadowSprite(shadow.box),0,0);
  }
  if(clipped)ctx.restore();
}
function drawMaterial(face,pos,focal,axes,floor,strength) {
  const [x,y,z]=pos;
  const normal=face.normal;
  const horizontal=Math.abs(normal[1])>.9;
  const u=Math.abs(normal[0])>.9?2:0, v=horizontal?2:1;
  const [ux,uy,uz]=axes[u], [vx,vy,vz]=axes[v];
  const scale=focal/z;
  const [spanU,spanV]=floor?[1/floorTextureScale,1/floorTextureScale]:face.textureSpan.map(span=>span/100);
  const a=(ux-x/z*uz)*scale*spanU, b=(y/z*uz-uy)*scale*spanU;
  const c=(vx-x/z*vz)*scale*spanV, d=(y/z*vz-vy)*scale*spanV;
  if(Math.abs(a*d-b*c)<.005)return;
  const texture=floor?getFloorTexture(face):null;
  const image=texture?.image??getSurfaceTexture(face.material);
  const offsetU=texture?(face.center[u]+9)*floorTextureScale-texture.left:image.width/2;
  const offsetV=texture?face.center[v]*floorTextureScale-texture.top:image.height/2;
  ctx.save();
  ctx.clip();
  ctx.setTransform(a,b,c,d,width/2+x*scale-a*offsetU-c*offsetV,height/2-y*scale-b*offsetU-d*offsetV);
  ctx.globalAlpha=strength;
  ctx.drawImage(image,0,0);
  ctx.restore();
}
function drawScene(now=performance.now(),characters=visibleCharacters(characterTime),camera=gameCamera()) {
  const focal=cameraFocalLength(camera);
  const toCamera=point=>projectFromCamera(point,camera);
  const quality=renderMode==='low'?2:renderMode==='performance'||autoScale<.88?1:0;
  const lightPose=light&&camera.third?buildCameraPose(player.x,eyeHeight(),player.z,player.yaw,player.pitch):null;
  const visible=[];
  ctx.fillStyle="#171f19";
  ctx.fillRect(0,0,width,height);
  faces.length=staticFaces;
  decorations.animate(currentMap,now/1000,settings);
  activity(now/1000);



  conveyorMesh(now);
  dispatchMesh(now);
  drawWarehouseCharacters(characters,camera);
  const playerPose=null;

  const shadows=sceneMovingShadows(characters,playerPose,camera.third,now);
  const annexOnline=annexRowsOnline(now), warehouseDark=outage&&currentMap!=="power-annex";
  const darkTint=[13,5,1], litTint=[4,8,10];
  const materialLighting=renderMode==="auto"&&autoScale>=.78&&width>=680;
  // A smaller texture range keeps browser fill work bounded at lower resolutions.
  const textureRange=renderMode==="low"?0:materialLighting?8:4.6;
  const detailedTextures=materialLighting&&autoScale>=.9;
  let floorBudget=detailedTextures?7:3, objectBudget=detailedTextures?15:5;
  let floorCutoff=textureRange, objectCutoff=textureRange;
  const {cy,sy,cp,sp}=camera;
  const textureAxes=[[cy,-sy*sp,sy*cp],[0,cp,sp],[-sy,-cy*sp,cy*cp]];
  const lampGrade=0;
  const beamWidth=[1.05,.76,.56][lampGrade], beamFalloff=[.103,.073,.046][lampGrade], beamOutput=[.78,1.01,1.22][lampGrade];
  geometry.collectVisible(visible,camera,width,height,focal,quality,toCamera,clipNear);
  visible.sort((a,b)=>b.depth-a.depth);
  // Reserve texture draws for the surfaces nearest the camera. Distant faces keep their lit base colors.
  for(let i=visible.length-1;i>=0&&(floorBudget>0||objectBudget>0);i--) {
    const item=visible[i];
    const {face,pos,full}=item;
    if(pos[2]<=.65||pos[2]>=textureRange)continue;
    if(floorBudget>0&&face.concrete&&face.normal[1]>.95) {
      item.texture="floor";
      if(--floorBudget===0)floorCutoff=Math.min(textureRange,pos[2]+.15);
    } else if(objectBudget>0&&face.material&&full&&face.radius*focal/pos[2]>26) {
      item.texture="object";
      if(--objectBudget===0)objectCutoff=Math.min(textureRange,pos[2]+.23);
    }
  }
  for(const {face,points,pos,full,texture} of visible) {
    const [nx,ny,nz]=face.normal;
    const annexDark=annexOnline<annexRowCount&&(face.annexRow??annexRowAt(face.center[0],face.center[2]))>=annexOnline;
    const dark=warehouseDark||annexDark;
    if(face.art){if(pos[2]>.09)face.art(pos,focal);continue}
    const tint=[[10,8,1],[6,10,17],[5,2,38],[20,6,1]][mode];
    const fixtureLight=face.fixtureLight??fixtureLevel(face.center);
    const [lx,ly,lz]=lightPose?projectFromCamera(face.center,lightPose):pos;
    const beam=light&&lz>0?Math.max(0,1-Math.hypot(lx/lz,ly/lz)*beamWidth)/(1+lz*beamFalloff):0;
    const ambient=[.68,.68,.28,.61][mode];
    const intensity=ambient+fixtureLight*(mode===2?.32:.63)+ny*.16+nx*.055-nz*.05+beam*beamOutput-(face.contactShade??0)*(dark?.4:1);
    const lum=face.playerAvatar?Math.min(1.12,intensity):intensity;
    const fog=clamp((Math.max(0,pos[2])-2)*(dark?.033:.021),0,.73);
    const lit=face.emissive||(face.glow&&(!dark||(!face.lamp&&!annexDark)));
    polygon(points);
    ctx.fillStyle=shade(face.color,fog,lit?Math.max(.96,lum):lum,tint);
    if(materialLighting&&!dark&&full&&face.lightRamp&&pos[2]<18) {
      const {start,end,range}=face.lightRamp;
      const a=points[start], b=points[end];
      if(Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1])>32) {
        const ramp=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
        const spread=range*.28;
        ramp.addColorStop(0,shade(face.color,fog,lum-spread,tint));
        ramp.addColorStop(1,shade(face.color,fog,lum+spread,tint));
        ctx.fillStyle=ramp;
      }
    }
    if(face.source&&lit&&pos[2]<(quality===0?9:5)) {
      ctx.shadowColor=mode===2?face.color:"#ffe8bd";ctx.shadowBlur=clamp(75/pos[2],2,12);
    }
    ctx.fill();
    if(face.source)ctx.shadowBlur=0;
    if(texture) {
      const floor=texture==="floor";
      const cutoff=floor?floorCutoff:objectCutoff;
      const fade=clamp((cutoff-pos[2])/(floor?.9:.72),0,1);
      if(fade>.04)drawMaterial(face,pos,focal,textureAxes,floor,fade*(dark?.39:floor?.85:1));
    }
    if(face.shadowReceiver&&shadows.length)drawMovingShadows(face,shadows,toCamera,focal,textureAxes,dark);
    if((face.edges||face.seam)&&pos[2]<(quality===0?7:quality===1?5:3.5)) {
      ctx.strokeStyle=shade(face.color,fog,lum*(face.seam?.89:.80),tint);
      ctx.lineWidth=face.seam?.58:.7;
      ctx.stroke();
    }
    if(face.label&&full) {
      const [a,b,,d]=points;
      const w=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const h=Math.hypot(d[0]-a[0],d[1]-a[1]);
      if(w<9||h<4||pos[2]>5&&h<7) continue;
      ctx.save();
      ctx.clip();
      ctx.transform((b[0]-a[0])/240,(b[1]-a[1])/240,(d[0]-a[0])/55,(d[1]-a[1])/55,a[0],a[1]);
      ctx.font="bold 37px Consolas, monospace";
      ctx.textAlign="center";
      ctx.textBaseline="middle";
      ctx.fillStyle=shade(face.ink,fog,lit?1.09:lum,tint);
      ctx.fillText(face.label,120,29,226);
      ctx.restore();
    }
  }
  if(light) {
    const halo=ctx.createRadialGradient(width*.5,height*.50,6,width*.5,height*.50,height*(.51+lampGrade*.12));
    halo.addColorStop(0,lampGrade?"#fff4cf21":"#ecffd019");halo.addColorStop(.55,"#d5e6a90b");halo.addColorStop(1,"#0000");
    ctx.fillStyle=halo;ctx.fillRect(0,0,width,height);
  }
}
function playerWorldPoint([x,y,z],actor=player){const h=actor.heading??actor.yaw,c=Math.cos(h),s=Math.sin(h);return [actor.x+c*x+s*z,actor.y+y,actor.z-s*x+c*z]}
let mode=0,settings={},hits=[],camera,scanUntil=0,petUntil=0;
const period=19+Math.random()*7;
function target(id,x,y,z,r){
  const [a,b,d]=projectFromCamera([x,y,z],camera),f=cameraFocalLength(camera);
  if(d>.1)hits.push({id,x:.5+a*f/d/width,y:.5-b*f/d/height,r:r*f/d,d});
}
function activity(t){
  const {x,near}=dockStation;
  const green=dispatchScan!==null;
  // A short staging bench beside the lane supports packing and tape work.
  const bench=x-(mode===3?1.08:1.6)+.38;
  box(bench,0,near-.44,.70,1.035,.47,'#49584e');
  box(bench,1.035,near-.44,.76,.03,.52,'#d5b57c');
  box(x+.91,1.26,near+.24,.13,.08,.11,green?'#69ffad':'#ffc565',false,{emissive:true,source:true});
  target('scan',x,.91,near+.25,.88);
  BMObjects(mode,t,dockStation,{plate,carton,surface,ctx},target);
  if(mode===1&&t%period<8){
    // Forklift travels along the east traffic lane and brakes at each end.
    const z=11-7*Math.cos(Math.PI*(t%period)/4),a=8.19;
    box(a,.19,z,.86,.59,1.18,'#e99427');box(a,.78,z,.79,.66,.78,'#30444b');box(a,1.46,z,.93,.09,.93,'#ffbd4e');
    for(const d of [-1,1]){box(a+d*.33,.2,z+.64,.08,1.64,.1,'#293135');box(a+d*.33,.21,z+1,.12,.06,.84,'#39433f');for(const j of [-1,1])box(a+d*.43,0,z+j*.37,.16,.36,.36,'#242827')}
    carton(a,.28,z+1,.69,.52,.66,'#b58550');box(a,1.55,z,.16,.11,.16,'#ffaf29',false,{source:true,emissive:true});
  }
}
active=true;
return {
  pick(x,y){return hits.filter(h=>Math.hypot((x-h.x)*width,(y-h.y)*height)<Math.max(16,h.r)).sort((a,b)=>a.r-b.r)[0]?.id},
  react(id,t){if(id==='pet')petUntil=t+1.5;else if(id==='scan')scanUntil=t+1.2},
  render(i,j,t,yaw,pitch,opts){
    mode=i;settings=opts;hits=[];width=canvas.width;height=canvas.height;
    fieldOfView=opts.hero&&width>height?63:56;
    renderMode=opts.low?'low':'auto';setWarehouse(dailyMaps[mode]);
    const [x,z,h,p]=BMViews[i][j];Object.assign(player,{x,z,yaw:h+yaw,pitch:clamp(p+pitch,-1.27,1.27)});
    camera=buildCameraPose(x,1.56,z,player.yaw,player.pitch);characterTime=t;
    const now=t*1000,elapsed=now-opts.sample*1000,sample=elapsed>=0&&elapsed<4500;
    conveyorParcels.length=0;
    const age=elapsed>=0?elapsed%4500:now%4500;
    conveyorParcels.push({startedAt:now-age,gift:i===3,sample},{startedAt:now-(age+2250)%4500,gift:i===3});
    const phase=age%2250;
    dispatchScan=phase<970||scanUntil>t?{startedAt:now-phase,endsAt:now+100,station:dockStation}:null;
    const crew=visibleCharacters(t).filter(a=>Math.hypot(a.x-x,a.z-z)>1.65&&(a.style.kind!=='worker'||a.y>0||a.z<17&&mode!==3));
    const cycle=(t+1.6)%11,dx=cycle<4?cycle-2:cycle<5?2:cycle<9?7-cycle:-2;
    const X=dockStation.x+dx*(i===3?.54:.8),Z=dockStation.near-1.12;
    if(Math.hypot(X-x,Z-z)>1.32)crew.push({x:X,y:0,z:Z,style:characterStyles[2],heading:cycle<4?Math.PI/2:cycle<5||cycle>=9?0:-Math.PI/2,time:cycle>=9?cycle-9:cycle>=4&&cycle<5?cycle-4:cycle,speed:cycle>=9||cycle>=4&&cycle<5?0:.85,leg:1,job:cycle<4?'carry':cycle<5?'scan':cycle>=9?'pack':null});
    if(mode===0&&t%38<12&&j===0){const dog={style:characterStyles[0],x:1.95*Math.cos(t*Math.PI/6),y:0,z:20.25,heading:t%38<6?-1.57:1.57,time:t,speed:.88,leg:1};crew.push(dog)}
    for(const a of crew)if(a.style.kind!=='worker'){target('pet',a.x,a.y+.4,a.z,.43);if(t<petUntil)Object.assign(a,{speed:0,leg:2,petted:true})}
    drawScene(now,crew,camera);
    return {scan:!!dispatchScan,age,workers:crew.filter(a=>a.style.kind==='worker').length};
  }
};
};
