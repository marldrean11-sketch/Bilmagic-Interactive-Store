(() => {
'use strict';
const canvas=document.createElement('canvas');
canvas.id='warehouse-live';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas);
const controls=document.getElementById('scene-controls'), reduce=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover:hover) and (pointer:fine)');
const prefs={},fields={animation:{on:'On',off:'Off'},motion:{full:'Full Motion',reduced:'Reduced Motion',static:'Static Background'},performance:{auto:'Auto',high:'High',balanced:'Balanced',low:'Low'},theme:{night:'Night Shift',auto:'Local time',afternoon:'Afternoon Shift',morning:'Morning Shift',sunset:'Sunset Shift',midnight:'Midnight Shift',rain:'Rainy Shift'}};
const labels={animation:'Animate background',motion:'Motion',performance:'Background quality',theme:'Shift lighting'};
const toggleOptions={on:'On',off:'Off'};
Object.assign(fields,{tour:toggleOptions,parallax:toggleOptions,particles:toggleOptions,intensity:{normal:'Normal',gentle:'Gentle'},event:{none:'Standard',halloween:'Halloween',newyear:'New Year',anniversary:'Anniversary',promo:'BILMAGIC showcase'}});
Object.assign(labels,{tour:'Idle camera tour',parallax:'Pointer parallax',particles:'Dust in light',intensity:'Activity',event:'Event • non-holiday maps'});
for(const [key,options] of Object.entries(fields)){
 const storage='bilmagic-landing:'+key;let value;
 try{value=localStorage.getItem(storage)}catch{}
 prefs[key]=Object.hasOwn(options,value)?value:Object.keys(options)[0];
 const label=document.createElement('label'); label.textContent=labels[key];
 const toggle=key==='animation'||options===toggleOptions,input=document.createElement(toggle?'input':'select');input.name='landing-'+key;
 if(toggle){input.type='checkbox';input.checked=prefs[key]==='on'}else{
  for(const [v,text] of Object.entries(options))input.add(new Option(text,v));input.value=prefs[key];
 }
 label.append(input);controls?.append(label);
 input.onchange=()=>{prefs[key]=toggle?(input.checked?'on':'off'):input.value;try{localStorage.setItem(storage,prefs[key])}catch{} configure()};
}
const note=document.createElement('small');controls?.append(note);
const $=id=>document.getElementById(id),maps=['warehouse','cross-dock','power-annex','mezzanine'],titles=['Warehouse 07','Cross-Dock East','Power Annex','Mezzanine Stockroom'];
if(!canvas.getContext("2d",{alpha:false}))return;
const engine=window.BMShowroom(canvas),video=document.querySelector('video');
function dialog(id,markup){const el=document.createElement('dialog');el.id=id;el.innerHTML=markup;document.body.append(el);return el}
const tour=dialog('bm-tour',`<div class="tour-caption"><b>BILMAGIC / FLOOR TOUR</b><span id="tour-title"></span><small>Drag to look · Tap objects to investigate</small></div>
<div class="tour-strip"><select aria-label="Change warehouse" id="tour-map">${titles.map((t,i)=>`<option value="${i}">${t}</option>`).join('')}</select>
<button id="tour-prev" aria-label="Previous view">←</button><button id="tour-next">Next view →</button><button id="tour-pause">Pause</button><button id="tour-hide">Hide interface</button><button id="tour-album">Album</button><button id="tour-return">Return</button></div>
<button id="tour-show" hidden>Show interface</button><div id="tour-notice" role="status"></div>`);
tour.setAttribute('aria-label','Explore Warehouse');
const album=dialog('bm-album',`<form method="dialog"><button>Close</button></form><small>BILMAGIC / DISCOVERIES</small><h2>Discovery Album</h2><p id="progress"></p><div id="stickers"></div><p>In Explore, tap a special object to stamp it here. No credits or unlocks needed.</p>`);
album.setAttribute('aria-label','Discovery Album');
const badges=[['★','Championship ball','Among the trophies at headquarters.'],['▧','International crate','A sealed cue shipment from East Dock.'],['❽','Neon eight','A blue glint on the control wall.'],['✧','Golden ornament','A little gold among the branches.'],['▤','Golden parcel','Sometimes appears beside the scanner.']];
const storage='bilmagic-3d:discoveries:v1';let found=new Set();
try{const data=JSON.parse(localStorage.getItem(storage));if(Array.isArray(data))found=new Set(data.filter(n=>Number.isInteger(n)&&badges[n]))}catch{}
function openAlbum(){
 $('progress').textContent=`${found.size} / ${badges.length} stamps collected`;
 $('stickers').innerHTML=badges.map(([icon,name,description],n)=>`<div class="${found.has(n)?'collected':''}"><strong>${icon}</strong><span>${found.has(n)?name:'Undiscovered'}<small>${found.has(n)?description:titles[n]||'Any dispatch station'}</small></span></div>`).join('');album.showModal();
}
$('open-album')?.addEventListener('click',openAlbum);$('tour-album').onclick=openAlbum;
let gradeTheme;
let mapIndex=0,view=0,t=1,last=0,frame=0,frames=0,quality,motion,paused=false,heading=0,pitch=0,dx=0,dy=0,driftX=0,driftY=0,drag=null,sample=-100,deadline=0,tourStep=0,prevScan=false,scans=0,packed=0,prevAge=0,slow=0,environment='',messageTimer;
const gameActive=()=>document.body.dataset.playing==='true',film=()=>video&&!video.paused&&!video.ended;
const options={lights:true,globe:false,train:true};
function sound(detail){dispatchEvent(new CustomEvent('bm-sound',{detail}))}
window.BMAtmosphere=(map,dark)=>{
 const hour=new Date().getHours(),theme=prefs.theme!=='auto'?prefs.theme:hour<5?'midnight':hour<12?'morning':hour<17?'afternoon':hour<19?'sunset':'night';
 gradeTheme=theme;const id=map+theme+dark;
 if(environment!==id){environment=id;dispatchEvent(new CustomEvent('bm-environment',{detail:{map,dark,theme}}))}
 return {theme,event:map==='mezzanine'?'none':prefs.event,lights:true,train:!reduce.matches,globe:false};
};
window.BMGrade=(c,map,dark)=>{
 if(dark)return;
 const tone={morning:'#ffe8ad1a',sunset:'#ff742624',afternoon:'#ffdf7510',midnight:'#07104930',rain:'#41669329'};
 c.fillStyle=tone[gradeTheme]||'#00000000';c.fillRect(0,0,c.canvas.width,c.canvas.height);
};
function resetIdle(){deadline=performance.now()+30000}
function select(i,j){
 if(i!==mapIndex)Object.assign(options,{lights:true,train:true,globe:false});
 if(i!==mapIndex)sample=-100;mapIndex=i;view=(j+3)%3;heading=pitch=driftX=driftY=dx=dy=0;
 $('tour-map').value=i;$('tour-title').textContent=BMViewNames[i][view];canvas.dataset.map=maps[i];canvas.dataset.view=view;
 if(motion==='full'&&!gameActive())canvas.animate([{opacity:.4},{opacity:1}],{duration:360});
 restart();
}
function showUI(hide){tour.classList.toggle('bare',hide);$('tour-show').hidden=!hide;$(hide?'tour-show':'tour-hide').focus()}
function explore(i=0){if(gameActive())return;canvas.tabIndex=0;canvas.removeAttribute("aria-hidden");canvas.setAttribute("aria-label","Warehouse view. Use arrows to look and Enter to interact at center.");tour.prepend(canvas);tour.showModal();document.body.classList.add('exploring');select(i,0);resetIdle()}
$('explore-warehouse')?.addEventListener('click',()=>explore(mapIndex));
$('tour-map').onchange=e=>select(+e.target.value,0);$('tour-prev').onclick=()=>select(mapIndex,view-1);$('tour-next').onclick=()=>select(mapIndex,view+1);
$('tour-hide').onclick=()=>showUI(true);$('tour-show').onclick=()=>showUI(false);
$('tour-pause').onclick=()=>{paused=!paused;$('tour-pause').textContent=paused?'Resume':'Pause';restart()};
$('tour-return').onclick=()=>tour.close();tour.onclose=()=>{canvas.removeAttribute("tabindex");canvas.setAttribute("aria-hidden","true");document.body.prepend(canvas);document.body.classList.remove('exploring');paused=false;$('tour-pause').textContent='Pause';showUI(false);resetIdle();select(0,0)};
function notify(text){clearTimeout(messageTimer);$('tour-notice').textContent=text;messageTimer=setTimeout(()=>$('tour-notice').textContent='',2600)}
window.BMCollect=n=>{
 if(!badges[n])return '';
 if(!found.has(n)){found.add(n);try{localStorage.setItem(storage,JSON.stringify([...found]))}catch{}sound('discover')}
 return '✦  ✓  '+badges[n][1]+' · '+found.size+'/5';
};
function interact(id){
 if(!id)return;
 if(id.startsWith('find')){notify(BMCollect(+id.slice(4)));if(motion==='full')$('tour-notice').animate([{transform:'scale(.84)'},{transform:'scale(1)'}],220);return}
 if(id in options){options[id]=!options[id];notify(({globe:'Snow globe',lights:'Lights',train:'Toy train'})[id]+(options[id]?' on':' off'))}
 else {engine.react(id,t);notify(id==='scan'?'✓ Scan confirmed':'♥ A new friend')}
 sound(id==='lights'?'restore':id==='train'?'globe':id);restart();
}
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,heading,pitch];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!drag)return;heading=drag[2]+(drag[0]-e.clientX)*2.4/innerWidth;pitch=Math.max(-1,Math.min(1,drag[3]+(e.clientY-drag[1])*1.45/innerHeight));if(paused||motion==='static')paint()};
canvas.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7)interact(engine.pick(e.clientX/innerWidth,e.clientY/innerHeight));drag=null};canvas.onlostpointercapture=()=>drag=null;
tour.onkeydown=e=>{if(e.target.tagName==='SELECT'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.key))return;if(e.key==='Enter'){if(e.target===canvas)interact(engine.pick(.5,.5));return}e.preventDefault();heading+=e.key==='ArrowLeft'?-.12:e.key==='ArrowRight'?.12:0;pitch+=e.key==='ArrowUp'?.09:e.key==='ArrowDown'?-.09:0;paint()};
function paint(){
 const map=maps[mapIndex],desktop=innerWidth/innerHeight>1.12,hero=!tour.open;
 const full=motion==='full'&&!paused;
 const yaw=heading+driftX+(hero&&desktop?-.28:0)+(full?.016*Math.sin(t*.46):0);
 const tilt=pitch+driftY+(hero&&!desktop?.36:0);
 const status=engine.render(mapIndex,view,t,yaw,tilt,{...BMAtmosphere(map,false),...options,sample,hero,low:quality==='low'});
 const c=canvas.getContext('2d');BMGrade(c,map,false);
 if(full&&quality!=='low'&&prefs.particles==='on'){c.fillStyle='#fff2bd55';for(let i=0;i<22;i++)c.fillRect((i*.618+t*.004)%1*canvas.width,(i*.31+t*.012)%1*canvas.height,1.6,1.6)}
 if(status.scan&&!prevScan)canvas.dataset.scans=++scans;
 if(status.age<prevAge)canvas.dataset.packed=++packed;
 prevAge=status.age;prevScan=status.scan;canvas.dataset.frames=++frames;canvas.dataset.workers=status.workers;
 if(sample>0&&!canvas.dataset.confirmed&&(motion==='static'||t-sample>=2.25)){sound('scan');canvas.dataset.confirmed='BM-001'}
}
function tick(now){
 if(gameActive()||document.hidden||!canvas.isConnected)return;
 const delta=now-last,interval=film()?240:motion==='reduced'?120:quality==='low'?65:quality==='balanced'?40:32;
 if(!last||delta>=interval){
  if(last&&!paused&&motion!=='static')t+=Math.min(delta,260)*.001*(motion==='reduced'?.24:prefs.intensity==='gentle'?.65:1);
  if(last&&motion==='full'&&!film()&&prefs.performance==='auto'&&quality!=='low'){
   slow=Math.max(0,slow+(delta>64?2:-1));if(slow>28){quality='low';resize()}
  }
  last=now;driftX+=(dx-driftX)*.1;driftY+=(dy-driftY)*.1;
  if(!tour.open&&motion==='full'&&prefs.tour==='on'&&now>deadline&&!film()&&!document.querySelector('dialog[open]')&&scrollY<innerHeight*.35){
   deadline=now+12500;tourStep=(tourStep+1)%12;select(Math.floor(tourStep/3),tourStep%3);return;
  }
  paint();
 }
 if(!paused&&motion!=='static')frame=requestAnimationFrame(tick);
}
function restart(){cancelAnimationFrame(frame);last=0;tick(performance.now())}
function resize(){const scale=Math.min(1.25,devicePixelRatio,Math.sqrt(({high:1550000,balanced:910000,low:390000})[quality]/(innerWidth*innerHeight)));canvas.width=Math.round(innerWidth*scale);canvas.height=Math.round(innerHeight*scale);canvas.dataset.quality=quality}
function configure(){
 motion=reduce.matches||prefs.animation==='off'?'static':prefs.motion;quality=prefs.performance==='auto'?(innerWidth<760?'balanced':'high'):prefs.performance;
 canvas.dataset.motion=document.documentElement.dataset.motion=motion;note.textContent=reduce.matches?'System reduced motion: still background.':'Background settings do not change your gameplay FPS cap.';
 $('tour-pause').disabled=motion==='static';dx=dy=driftX=driftY=slow=0;resetIdle();resize();restart();
}
for(const name of ['pointerdown','keydown','scroll','pointermove','focusin'])addEventListener(name,resetIdle,{passive:true});
addEventListener('pointermove',e=>{if(!tour.open&&motion==='full'&&fine.matches&&prefs.parallax==='on'){dx=(e.clientX/innerWidth-.5)*.07;dy=(.5-e.clientY/innerHeight)*.045}},{passive:true});
for(const name of ['playing','pause','ended'])video?.addEventListener(name,()=>{canvas.dataset.film=!!film();resetIdle()});
addEventListener('bm-dispatch',()=>{select(0,0);sample=t;delete canvas.dataset.confirmed;restart()});
reduce.addEventListener('change',configure);addEventListener('resize',configure);document.addEventListener('visibilitychange',()=>{resetIdle();restart()});addEventListener('pageshow',restart);
new MutationObserver(()=>{resetIdle();restart()}).observe(document.body,{attributes:true,attributeFilter:['data-playing']});
for(const [i,input] of [...document.querySelectorAll('[name=warehouse-map]')].entries()){
 const label=input.closest('label'),image=new Image();image.alt=BMViewNames[i][0];image.src=`bilmagic-media/map-${i}.webp`;label.querySelector('span').prepend(image);
 const button=document.createElement('button');button.type='button';button.textContent='Preview • '+BMViewNames[i][0];button.className='bm-preview';button.onclick=e=>{e.preventDefault();explore(i)};label.after(button);const card=document.createElement('div');label.before(card);card.append(label,button);
 for(const name of ['pointerenter','focusin'])card.addEventListener(name,()=>{if(!gameActive()&&motion==='full'&&quality!=='low'&&i!==mapIndex)select(i,0)});
}
configure();select(0,0);
})();
