// Original procedural set, in metres. +Z faces the aisle. Resources are scoped to one visit.
import * as T from './vendor/three.module.min.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {daylight} from './daylight.js';
export function workshop(scene,fine){
 const mats=new Map(),geo=new Map(),maps=[],labels=new Map();
 const group=(p,x=0,y=0,z=0)=>{const n=new T.Group();p.add(n);n.position.set(x,y,z);return n};
 function texture(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=fine?4:1;maps.push(t);return t}
 function mat(color,extra){if(color.isMaterial)return color;const key=color+JSON.stringify(extra);if(!mats.has(key))mats.set(key,fine?new T.MeshStandardMaterial({color,roughness:.81,...extra}):daylight(color,extra));return mats.get(key)}
 function mesh(p,key,build,x,y,z,m){if(!geo.has(key))geo.set(key,build());const n=new T.Mesh(geo.get(key),mat(m));p.add(n);n.position.set(x,y,z);n.receiveShadow=true;n.castShadow=!n.material.transparent;return n}
 function box(p,x,y,z,w,h,d,m,r=.012){r=Math.min(w/3,h/3,d/3,r);const soft=r>.004&&(fine||r>.026);const n=mesh(p,soft?[w,h,d,r].join('/'):'box',()=>soft?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(),x,y,z,m);if(!soft)n.scale.set(w,h,d);return n}
 function orb(p,x,y,z,r,m){const detail=r>.09?(fine?20:14):(fine?10:8);const n=mesh(p,'orb'+detail,()=>new T.SphereGeometry(1,detail,detail*.5),x,y,z,m);n.scale.setScalar(r);return n}
 function disk(p,x,y,z,r,h,m,ratio=1){const n=mesh(p,'disk'+ratio,()=>new T.CylinderGeometry(ratio,1,1,32),x,y,z,m);n.scale.set(r,h,r);return n}
 const up=new T.Vector3(0,1,0),direction=new T.Vector3();
 function link(n,a,b){n.position.lerpVectors(a,b,.5);n.scale.y=a.distanceTo(b);n.quaternion.setFromUnitVectors(up,direction.subVectors(b,a).normalize());}
 function paint(map,opts={}){const m=fine?new T.MeshStandardMaterial({map,roughness:.88,...opts}):daylight('#fff',{map,...opts});mats.set(m.uuid,m);return m}
 function label(p,x,y,z,w,h,str,bg='#123e31',fg='#fff7d6'){
  const width=Math.max(128,Math.round(w/h*112)),key=JSON.stringify([width,str,bg,fg]);
  if(!labels.has(key)){
   const t=texture(width,112,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.font='900 77px Arial';c.fillText(str,W/2,59,W*.93)});
   labels.set(key,paint(t));
  }
  return box(p,x,y,z,w,h,.008,labels.get(key),0);
 }
 const ao=paint(texture(128,128,c=>{const a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#1b0d09ef');a.addColorStop(.45,'#2e1c15a0');a.addColorStop(1,'#23100800');c.fillStyle=a;c.fillRect(0,0,128,128)}),{transparent:true,depthWrite:false});
 function shadow(p,x,z,w,d,y=.041){const n=mesh(p,'plane',()=>new T.PlaneGeometry(),x,y,z,ao);n.rotation.x=-Math.PI/2;n.scale.set(w,d,1);return n}
 // Static opaque props share a draw call per geometry/material pair. Keep soft decals independent.
 function batch(set){const groups=new Map();set.updateMatrixWorld(true);set.traverse(n=>{if(!n.isMesh||n.material.transparent)return;const k=n.geometry.uuid+n.material.uuid;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n)});
  for(const a of groups.values()){if(a.length<3)continue;const b=new T.InstancedMesh(a[0].geometry,a[0].material,a.length);a.forEach((o,i)=>{b.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});b.castShadow=b.receiveShadow=true;set.add(b)}
 }
 // On the vertex-lit path the rigid unit boxes differ only in transform and colour.
 // Keep their hierarchy for posing, including the blink/smile visibility switches.
 function batchActors(actors){
  if(fine)return ()=>{};
  const parts=[];
  actors.traverse(n=>{
   if(n.isMesh&&n.geometry===geo.get('box')&&!n.material.map&&!n.material.transparent&&n.material.customProgramCacheKey()==='daylight-lit'){
    n.layers.disable(0);parts.push(n);
   }
  });
  if(!parts.length)return ()=>{};
  const instances=new T.InstancedMesh(geo.get('box'),mat('#ffffff'),parts.length),palette=[];
  instances.frustumCulled=false;instances.instanceMatrix.setUsage(T.DynamicDrawUsage);
  instances.setColorAt(0,instances.material.color);instances.instanceColor.setUsage(T.DynamicDrawUsage);
  actors.add(instances);
  return ()=>{
   // The actors container is identity, directly under the scene. Only rigs move.
   actors.updateMatrixWorld(true);
   let count=0,changed=false;
   for(const part of parts){
    let n=part;
    while(n!==actors&&n.visible)n=n.parent;
    if(n!==actors)continue;
    // A visit's wardrobe is immutable. Only expression swaps can reorder colours.
    if(palette[count]!==part.material){
     palette[count]=part.material;instances.setColorAt(count,part.material.color);changed=true;
    }
    instances.setMatrixAt(count++,part.matrixWorld);
   }
   instances.count=count;instances.instanceMatrix.needsUpdate=true;
   if(changed)instances.instanceColor.needsUpdate=true;
  };
 }
 function dispose(){scene.traverse(n=>{if(n.isInstancedMesh)n.dispose()});for(const n of [...mats.values(),...geo.values(),...maps])n.dispose()}
 // RGBA8 base level only; excludes mipmaps, shadow targets and driver overhead.
 const textureBytes=()=>maps.reduce((n,t)=>n+t.image.width*t.image.height*4,0);
 return {group,box,disk,orb,link,mat,paint,texture,label,shadow,batch,batchActors,dispose,textureBytes};
}
export function furnish(scene,k,fine){
 const {group,box,disk,orb,mat,texture,paint,label,shadow,batch}=k;
 const s=group(scene),pine='#10483c',brass='#fbb74c',dark='#173631',wood='#aa6138',cream='#fff3c2';
 s.name='corner-set';
 const steel=mat('#385d55',{metalness:.35,roughness:.46}),lit=mat('#fff2b7',{emissive:'#ffe2a0',emissiveIntensity:1.55});
 let seed=59;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 // Blend the same seeded, subpixel flecks into each opaque surface in one pass.
 // Preserve the four random draws per fleck: subsequent carton poses share the seed.
 function grain(c,W,H,count){
  const image=c.getImageData(0,0,W,H),pixels=image.data;
  for(let i=0;i<count;i++){
   const x=rand()*W,y=rand()*H,right=Math.min(W,x+1+rand()*2),bottom=Math.min(H,y+1+rand()*2),tone=i%2?0:255;
   for(let v=Math.floor(y);v<bottom;v++){
    const weight=(Math.min(v+1,bottom)-Math.max(v,y))*32/255;
    for(let u=Math.floor(x);u<right;u++){
     const alpha=weight*(Math.min(u+1,right)-Math.max(u,x)),p=(v*W+u)*4;
     for(let j=p;j<p+3;j++)pixels[j]+=(tone-pixels[j])*alpha;
    }
   }
  }
  c.putImageData(image,0,0);
 }
 const floor=texture(512,512,(c,W,H)=>{c.fillStyle='#aea699';c.fillRect(0,0,W,H);grain(c,W,H,41000);c.strokeStyle='#928578';c.lineWidth=2;c.strokeRect(0,0,W,H);c.fillStyle='#ffffff45';c.fillRect(2,0,2,H)});
 floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(14,14);box(s,0,-.06,0,24,.12,24,paint(floor,{roughness:.59}),0);
 for(const x of [-2.82,2.65])box(s,x,.003,0,.083,.005,10,brass,0);
 box(s,0,2,-3,9,4,.2,'#365350');for(let i=-10;i<11;i++)box(s,i*.41,1.4,-2.87,.39,2.8,.06,pine);
 for(let i=-5;i<=5;i++){box(s,i*.8,3.22,-2.84,.72,.58,.08,mat('#9dcdc7',{emissive:'#86adb6',emissiveIntensity:.8}));box(s,i*.8,3.22,-2.77,.03,.6,.04,dark)}
 for(const x of [-3.1,-.04,2.65])box(s,x,1.94,-2.68,.15,4,.18,steel);
 for(const y of [.12,2.8,3.62])box(s,0,y,-2.67,8.8,.12,.2,dark);
 // Cutaway side walls stop at the aisle. The orbit camera can pass outside the set.
 for(const x of [-3.4,3.4])box(s,x,1.75,-2,.2,3.6,2,'#356253');
 box(s,0,3.9,-2,9,.14,3,dark);for(const y of [3.05,3.38])box(s,0,y,-2.48,8.5,.048,.05,steel);
 for(const x of [-2.1,.35,2.3]){box(s,x,2.94,-1.83,.038,1.35,.038,dark);box(s,x,2.34,-1.83,.24,.13,.24,brass);box(s,x,2.24,-1.83,.21,.106,.21,lit)}
 box(s,-.86,1.91,-2.43,2.16,.64,.15,brass,.045);box(s,-.86,1.91,-2.34,2.11,.58,.08,dark,.04);
 label(s,-.76,1.985,-2.29,1.62,.30,'PET CORNER',dark,cream);label(s,-.85,1.76,-2.29,1.03,.105,'B I L M A G I C',dark,brass);
 for(const [x,y,r] of [[0,0,.079],[-.086,.087,.033],[0,.128,.035],[.086,.087,.033]])orb(s,-1.72+x,1.93+y,-2.28,r,brass);
 const rug=texture(768,768,(c,w,h)=>{c.fillStyle='#24522f';c.fillRect(0,0,w,h);c.strokeStyle='#c3d667';c.lineWidth=21;c.beginPath();c.arc(384,384,333,0,7);c.stroke();c.fillStyle='#efdc99';for(const [x,y,r] of [[0,0,53],[-64,-39,21],[-26,-78,23],[26,-78,23],[64,-39,21]]){c.beginPath();c.arc(446+x,575+y,r,0,7);c.fill()}grain(c,w,h,135000)});
 const matTop=disk(s,-.27,.017,.03,1.36,.034,paint(rug));matTop.rotation.y=Math.PI;
 const brown=texture(256,256,c=>{c.fillStyle='#c08a57';c.fillRect(0,0,256,256);grain(c,256,256,11500);c.fillStyle='#4d22051c';for(let x=0;x<256;x+=4)c.fillRect(x,0,1,256)}),card=paint(brown);
 for(const x of [1.35,2.77])for(const z of [-2.41,-1.42]){box(s,x,1.41,z,.103,2.82,.103,steel);for(let j=0;j<7;j++)orb(s,x,.14+j*.38,z+.055,.023,'#b4bba4')}
 for(let i=0;i<3;i++){const y=.16+i*.93;box(s,2.08,y,-1.91,1.61,.095,1.1,brass);for(let j=0;j<2;j++){
  const x=1.73+j*.69,h=.54+.14*rand();const g=group(s,x,y+.055,-1.89);g.rotation.y=(rand()-.5)*.14;
  box(g,0,h/2,0,.64,h,.8,card);box(g,0,h,.0,.115,.012,.809,'#ebc28a');box(g,0,h-.057,.403,.112,.12,.007,'#e2b57b');label(g,0,.22,.405,.645,.129,' BILMAGIC ',dark);label(g,.2,.41,.405,.12,.105,'↑↑','#f4dbb0','#462e1b');shadow(s,x,-1.76,.92,1.11,y+.05);
 }}
 for(const y of [.89,1.38]){box(s,-2.36,y,-2.26,1.43,.063,.55,wood);box(s,-2.36,y-.04,-2,1.3,.018,.02,lit)}
 for(const [x,y,color,no] of [[-2.3,1.55,brass,9],[-2.02,1.055,'#a73326',11],[-2.5,1.055,'#bfd234','•'],[-1.58,.16,'#c0d544','•']]){orb(s,x,y,-2.12,.131,color);label(s,x,y,-1.99,.105,.099,String(no),cream,dark)}
 for(const x of [-2.76,-2.09]){const bone=group(s,x,.98,-2.01);box(bone,0,0,0,.28,.058,.06,cream);for(const sign of [-1,1])for(const y of [-.032,.032])orb(bone,.117*sign,y,0,.043,cream)}
 for(const x of [-1.04,-2.13]){shadow(s,x,-1.57,1.49,1.24,.009);const bed=group(s,x,0,-1.57);bed.scale.z=.8;disk(bed,0,.132,0,.49,.204,x<-2?'#66845e':pine);disk(bed,0,.225,0,.47,.075,'#f2b968');disk(bed,0,.265,0,.41,.02,'#c6864c');label(bed,0,.14,.493,.38,.095,x<-2?'PIP':'BM',dark)}
 for(const x of [-1.19,-.76]){disk(s,x,.078,-.91,.154,.14,brass,.84);disk(s,x,.15,-.91,.115,.012,x<-1?'#5b3020':'#7dc2db');if(x<-1)for(let i=0;i<10;i++)orb(s,x+rand()*.14-.07,.163,-.99+rand()*.14,.028,wood)}
 for(const [x,y,z,sc] of [[-2.34,0,-.56,1],[-2.79,1.42,-2.14,.6],[.6,0,-2.31,.85]]){const p=group(s,x,y,z);p.scale.setScalar(sc);disk(p,0,.19,0,.16,.38,'#c77543',1.23);for(let i=0;i<12;i++){const a=i*2.4,n=box(p,Math.cos(a)*.135,.48+i*.026,Math.sin(a)*.135,.142,.33,.094,['#729530','#457f31','#adc841'][i%3],.029);n.rotation.order='YXZ';n.rotation.y=Math.PI/2-a;n.rotation.x=.35+rand()*.96}}
 batch(s);
 scene.background=new T.Color('#607066');scene.fog=new T.FogExp2('#ffd7a4',.037);
 scene.add(new T.HemisphereLight('#fff6e7','#e0ab93',1.53));
 const sun=new T.DirectionalLight('#ffebcf',2.32);sun.position.set(-3,5,3);scene.add(sun);sun.castShadow=fine;
 Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.3,far:13});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.012;sun.shadow.bias=-.0002;
 const rim=new T.DirectionalLight('#adf7ff',1.18);rim.position.set(2,3,-4);scene.add(rim);
 const lamp=new T.PointLight('#ffb644',6.8,5);lamp.position.set(-1.48,1.95,-1.27);scene.add(lamp);
 return sun;
}
