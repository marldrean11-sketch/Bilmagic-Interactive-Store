import * as T from './vendor/three.module.min.js';
import {workshop,furnish} from './workshop.js';
import {crew,companion} from './friends.js';
const clamp=T.MathUtils.clamp, ease=T.MathUtils.smoothstep,V=T.Vector3;
// Only the non-MSAA, contact-shadow presets have a fully static room. Keep its
// depth as well as its colour, so moving characters still pass behind props.
function roomPass(renderer,scene,camera,actors,enabled){
 const set=scene.getObjectByName('corner-set'),canvas=renderer.domElement;
 const view=new T.Matrix4(),projection=new T.Matrix4(),background=scene.background;
 const clear=background.clone().convertLinearToSRGB(),fog=scene.fog.clone();
 fog.color.convertLinearToSRGB();
 let target,screen,stable=0,w=0,h=0;
 function draw(){
  if(!enabled){renderer.render(scene,camera);return}
  camera.updateMatrixWorld();
  if(!view.equals(camera.matrixWorld)||!projection.equals(camera.projectionMatrix)||w!==canvas.width||h!==canvas.height){
   view.copy(camera.matrixWorld);projection.copy(camera.projectionMatrix);w=canvas.width;h=canvas.height;stable=0;
  }
  if(++stable<3){renderer.render(scene,camera);return}
  if(!target){
   target=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h),minFilter:T.NearestFilter,magFilter:T.NearestFilter});
   const material=new T.ShaderMaterial({depthFunc:T.AlwaysDepth,uniforms:{image:{value:target.texture},depth:{value:target.depthTexture}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D image,depth;
     void main(){ivec2 p=ivec2(gl_FragCoord.xy);gl_FragColor=texelFetch(image,p,0);gl_FragDepth=texelFetch(depth,p,0).r;
     }`});
   screen=new T.Mesh(new T.PlaneGeometry(2,2),material);screen.frustumCulled=false;
  }
  if(stable===3){
   target.setSize(w,h);renderer.setRenderTarget(target);actors.visible=false;
   const originalFog=scene.fog;
   scene.background=clear;scene.fog=fog;
   renderer.render(scene,camera);actors.visible=true;renderer.setRenderTarget(null);
   scene.fog=originalFog;
  }
  // The full-screen copy replaces every colour and depth sample, even the far plane.
  renderer.autoClear=false;renderer.render(screen,camera);
  scene.background=null;set.visible=false;
  renderer.render(scene,camera);
  renderer.autoClear=true;set.visible=true;scene.background=background;
 }
 return {draw,dispose(){target?.dispose();screen?.geometry.dispose();screen?.material.dispose()}};
}
// One visit owns its animation clock, inputs and GPU resources. Never mutate the shift camera.
export function mount(host,{id,look,breed,name,badge,reduced,preset,hit,exit,unlocked=true,friendship}){
 const fine=['high','ultra'].includes(preset),canvas=document.createElement('canvas');
 const renderer=new T.WebGLRenderer({canvas,antialias:fine||preset==='medium'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.05,24),k=workshop(scene,fine);
 renderer.shadowMap.enabled=fine;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const sun=furnish(scene,k,fine),actors=k.group(scene);
 const actor=crew(actors,k,id,look),pet=companion(actors,k,breed,name,badge),syncParts=k.batchActors(actors);
 const room=roomPass(renderer,scene,camera,actors,!fine&&preset!=='medium');
 const target=new V(.029,.738,.195),spot=new V(.78,.021,.18),origin=new V(),heartPoint=new V();
 actor.root.position.set(1.06,.021,.28);actor.root.rotation.y=-.9;
 pet.root.position.set(breed==='pip'?-.48:-.61,0,.05);pet.root.rotation.y=.83;
 if(breed==='pip')target.y=.646;
 if(!fine){
  // syncParts updates both moving rigs. The rest of the set never moves.
  scene.updateMatrixWorld(true);scene.matrixWorldAutoUpdate=false;
 }
 host.innerHTML=`<style>
 .bm-visit{position:relative;width:100%;height:100%;overflow:hidden;background:#18332b;color:#fff8dc;font:700 15px system-ui;user-select:none;touch-action:none}
 .bm-visit canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
 .bm-visit header,.bm-visit footer{position:absolute;left:0;right:0;display:flex;align-items:center;gap:12px;padding:10px 2%;z-index:2;pointer-events:none}
 .bm-visit header{top:0;background:#09251ff2;letter-spacing:.08em;font-size:13px}.bm-visit footer{bottom:0;background:linear-gradient(transparent,#06282191)}
 .bm-visit b,.bm-visit kbd{display:inline-block;color:#103222;background:#d4f44f;font:900 16px system-ui;padding:4px 8px;border-radius:5px}.bm-visit span{color:#ffda84}.bm-visit small{font-size:12px;letter-spacing:.02em;text-shadow:0 1px 4px #000}
 .bm-visit button{pointer-events:auto;border:1px solid #dcf486;border-radius:11px;background:#0b2b24ef;color:#fff9db;padding:7px 13px;font:750 15px system-ui;min-height:41px;cursor:pointer;touch-action:manipulation}.bm-visit button:hover{background:#23503c}.bm-visit button:focus-visible{outline:3px solid gold}.bm-visit header button{margin-left:auto}.bm-visit footer button:first-child{border:2px solid #ddf758;margin-right:auto}.bm-visit button:disabled{opacity:1;cursor:default}.bm-visit output{position:absolute;font:900 30px system-ui;transform:translate(-50%,-100%);color:#ff6265;text-shadow:0 0 6px #fff5ba;pointer-events:none;white-space:nowrap}
 @media(max-width:700px),(max-height:460px){.bm-visit small,.bm-visit header strong{display:none}.bm-visit header,.bm-visit footer{padding:5px;gap:5px}.bm-visit button{font-size:13px;padding:4px 9px}.bm-visit header{font-size:11px}}
 .bm-visit header span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
 .bm-visit .bond{color:#ffb59e;white-space:nowrap;letter-spacing:0;font-variant-numeric:tabular-nums}
 .bm-visit footer button{min-width:44px;min-height:44px}
 .bm-visit #bm-cancel{color:#ffe0bf;border-color:#ffb690}
 .bm-visit [hidden]{display:none!important}
 </style><div class="bm-visit"><header><b>BM</b><strong>BILMAGIC</strong><span></span><div class="bond" role="status"></div><button type="button">Return ↗</button></header><output aria-hidden="true">♥　♥</output><footer><button id="bm-five" type="button"></button><small>WASD to move · Drag to orbit · Scroll to zoom</small><button aria-label="Walk toward pet">←</button><button aria-label="Step away">→</button><button id="bm-cancel" type="button" hidden>Cancel</button></footer></div>`;
 const ui=host.querySelector('.bm-visit'),hearts=ui.querySelector('output'),[back,five,left,right,cancel]=ui.querySelectorAll('button');
 ui.prepend(canvas);ui.dataset.breed=breed;ui.dataset.actor=id;hearts.hidden=true;
 ui.querySelector('header span').textContent=name;
 const bond=ui.querySelector('.bond');
 let score=friendship?.score;
 function showBond(gain){
  if(!friendship)return;
  score+=gain;
  bond.textContent='♥ '+score+'/'+friendship.max+(gain?'  +'+gain:'');
  bond.setAttribute('aria-label',name+' friendship '+score+' of '+friendship.max+(gain?', gained '+gain:''));
 }
 showBond(0);
 const life=new AbortController(),on=(node,key,fn)=>node.addEventListener(key,fn,{signal:life.signal});
 let zoom=1,pan=0,tilt=0,drag=null,elapsed=-1,sent=false,turn=0,stride=0,step=0,frame,last=0,disposed=false,clock=0;
 function resize(){const w=ui.clientWidth,h=ui.clientHeight;if(!w||!h)return;
  const cap={low:800,medium:1080,high:1600,ultra:2048}[preset]||1280,scale=Math.min(devicePixelRatio,cap/Math.max(w,h));
  renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 const observer=new ResizeObserver(resize);observer.observe(ui);resize();
 const keys=new Set(),pos=actor.root.position,near=()=>pos.distanceTo(pet.root.position)<1.97;
 let tap=0;
 function start(){if(!unlocked||elapsed>=0||!near())return;elapsed=0;sent=false;tap=0;origin.copy(pos);turn=actor.root.rotation.y;keys.clear();back.focus({preventScroll:true})}
 function cancelGreeting(){
  if(elapsed<0||sent)return;
  elapsed=-1;pos.copy(origin);actor.root.rotation.y=turn;step=0;keys.clear();
  five.disabled=false;five.focus({preventScroll:true});
 }
 on(cancel,'click',cancelGreeting);
 on(back,'click',exit);on(five,'click',start);
 // A disabled proximity button can lose focus between keydown and keyup.
 const capture={signal:life.signal,capture:true};
 window.addEventListener('keydown',e=>{
  if(e.code==='Escape'){e.stopPropagation();e.preventDefault();exit();return}
  if(!['KeyA','KeyS','KeyD','KeyW','KeyE','KeyX'].includes(e.code))return;
  e.stopPropagation();
  if(e.code==='KeyE'){if(!e.repeat)start();return}
  if(e.code==='KeyX'){if(!e.repeat)cancelGreeting();return}
  if(elapsed<0)keys.add(e.code);
 },capture);
 window.addEventListener('keyup',e=>keys.delete(e.code),capture);on(window,'blur',()=>keys.clear());
 for(const [button,code] of [[left,'KeyA'],[right,'KeyD']]){
  let pressed=0;
  on(button,'pointerdown',e=>{
   if(elapsed>=0)return;
   pressed=performance.now();button.setPointerCapture(e.pointerId);keys.add(code);
  });
  on(button,'lostpointercapture',()=>keys.delete(code));
  on(button,'click',e=>{
   if(elapsed<0&&(!e.detail||performance.now()-pressed<200))tap=code==='KeyA'?-.28:.28;
  });
 }
 on(canvas,'pointerdown',e=>{drag=[e.clientX,e.clientY,pan,tilt];canvas.setPointerCapture(e.pointerId)});
 on(canvas,'pointermove',e=>{if(drag){pan=clamp(drag[2]-(e.clientX-drag[0])*.005,-.93,.93);tilt=clamp(drag[3]+(e.clientY-drag[1])*.004,-.33,1.5)}});
 on(canvas,'lostpointercapture',()=>drag=null);on(canvas,'wheel',e=>{e.preventDefault();zoom=clamp(zoom+e.deltaY*.001,.72,1.34)});
 function draw(now){
  const dt=last?Math.min(.24,(now-last)/1000):0;last=now;clock+=dt;
  let u=0,happy=0,walk=0;const t=reduced?1:clock;
  if(elapsed>=0){
   elapsed+=dt;const a=ease(elapsed,0,.55);
   pos.lerpVectors(origin,spot,a);actor.root.rotation.y=T.MathUtils.lerp(turn,-1.2,a);
   walk=reduced?0:Math.sin(Math.PI*a)*Math.min(1,origin.distanceTo(spot)*2.5);
   u=ease(elapsed,.43,1.3)*(1-ease(elapsed,2.75,3.65));happy=ease(elapsed,1.08,1.42)*(1-ease(elapsed,2.84,3.74));
   if(elapsed>=3.8)elapsed=-1;
  }else{
   if(tap){pos.x=clamp(pos.x+tap,.23,1.78);tap=0}
   const x=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));
   if(x||z){const speed=dt*1.33/Math.hypot(x,z),px=pos.x,pz=pos.z;pos.x=clamp(px+x*speed,.23,1.78);pos.z=clamp(pz+z*speed,-.46,1.05);walk=+(px!==pos.x||pz!==pos.z)}
   const angle=walk?Math.atan2(x,z):-.94,d=angle-actor.root.rotation.y;actor.root.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-10*dt));
  }
  stride+=dt*walk*7;step=reduced?0:step+(walk-step)*(1-Math.exp(-14*dt));
  actor.pose(t,u,target,step,stride,happy);pet.pose(t,u,target,happy);syncParts();
  const contact=u===1;
  if(contact&&!sent){sent=true;ui.dataset.gap=actor.palm.localToWorld(new V(0,.018,.054)).distanceTo(pet.paw.localToWorld(new V(0,0,.063))).toFixed(6);showBond(hit()??0)}
  const state=!unlocked?'locked':contact?'contact':elapsed>=0?'moving':near()?'ready':'away';
  if(ui.dataset.state!==state){
   if(state!=='ready'&&document.activeElement===five)back.focus({preventScroll:true});
   ui.dataset.state=state;five.disabled=state!=='ready';
   const greeting=breed==='pip'?'Paw greeting':breed==='eighty'?'Glove bump':'High five';
   cancel.hidden=elapsed<0||sent;
   left.hidden=right.hidden=elapsed>=0;
   ui.querySelector('small').textContent=!cancel.hidden?'X to cancel · Esc to leave':'WASD to move · Drag to orbit · Scroll to zoom';
   if(state==='ready')showBond(0);
   five.innerHTML={ready:'<kbd>E</kbd> '+greeting,contact:'♥ '+greeting+'!',away:'← Move closer',moving:sent?'Returning…':'Reaching…',locked:'High five · Earn 3 friendship in Pet Center'}[state];five.title=name;
   if(document.activeElement===document.body)back.focus({preventScroll:true});
  }
  const blend=reduced?0:u,distance=(4.56-.48*blend)*zoom*Math.max(1,1.1/camera.aspect),cx=.4*(pos.x-.78),cz=.36*(pos.z-.18);
  camera.position.set(cx+Math.sin(pan)*distance,1.37-.34*blend+tilt,cz+Math.cos(pan)*distance);camera.lookAt(cx,1-.144*blend,cz);
  room.draw();hearts.hidden=!contact;
  if(contact){const q=heartPoint.copy(target);q.y+=.19+(reduced?0:.09*(elapsed-1.3));q.project(camera);hearts.style.left=(q.x+1)*50+'%';hearts.style.top=(1-q.y)*50+'%'}
  if(!ui.dataset.calls){ui.dataset.calls=renderer.info.render.calls;ui.dataset.triangles=renderer.info.render.triangles;ui.dataset.textures=renderer.info.memory.textures;ui.dataset.textureBytes=k.textureBytes()}
  frame=requestAnimationFrame(draw);
 }
 on(canvas,'webglcontextlost',()=>{if(!disposed)exit()});five.focus();frame=requestAnimationFrame(draw);
 return ()=>{disposed=true;life.abort();observer.disconnect();cancelAnimationFrame(frame);room.dispose();sun.shadow.dispose();k.dispose();renderer.dispose();renderer.forceContextLoss();host.replaceChildren()};
}
