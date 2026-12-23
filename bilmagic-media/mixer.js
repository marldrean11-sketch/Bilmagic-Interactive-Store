// Shared Web Audio graph. The game supplies its existing frame clock and map scores.
(()=>{
"use strict";
const game=window.bmGameAudio;
const audioKey="bill-magic-audio-v1";
const defaults={sound:true,music:true,soundVolume:100,musicVolume:100,petVolume:100,
  muted:false,masterVolume:100,ambienceVolume:55,ui:true};
const audioSettings=game?.settings||{};
const panel=document.getElementById("mix-controls"),mute=document.getElementById("mute-all");
const video=document.getElementById("gameplay-trailer");
const petEffects=new Set(["pet-dog","pet-cat","pet-eighty","fetch-throw","fetch-land","fetch-return"]);
const landing={name:"Loading Bay",bpm:88,voice:"sine",beat:true,
  chords:[[41,53,57,60,64],[43,55,59,62,69],[40,55,59,62,67],[45,55,60,64,71]],
  motif:[2,1,3,1]};
let audio,clock,nextRoom=0,roomStep=0,activated=false,victoryUntil=0;
const maps=["warehouse","cross-dock","power-annex","mezzanine"];
const mapNames=["Night Dispatch","Outbound Lanes","Breaker Bay","Upper Deck"];
const winter={name:"Frost on the Rafters",bpm:90,voice:"triangle",
  chords:[[41,53,57,60,64],[38,53,57,62,65],[34,53,58,62,69],[36,52,55,60,62]],
  motif:[1,3,2,0]};
let environment,activeMap,recordAt,arrangement,videoLevel,lastVideoLevel;
const localSources=new Set();
// Retire future notes as well as ringing tails, even while the context is suspended.
function changeMap(map){
  if(activeMap===map)return;
  activeMap=map;
  for(const source of localSources){source.disconnect();source.stop()}
  localSources.clear();
  nextRoom=roomStep=0;
  if(!audio)return;
  if(audio.scoreBus){
    if(audio.score.festive||document.hidden||audioSettings.muted)audio.scoreBus.disconnect();
    else fadeScore(audio.scoreBus,audio.context.currentTime);
  }
  audio.scoreBus=audio.score=null;
  const display=document.getElementById("music-track");
  if(display){display.textContent="";display.hidden=true}
}
window.addEventListener("bm-environment",({detail})=>{
  if(!maps.includes(detail?.map))return;
  environment={map:detail.map,dark:!!detail.dark,theme:detail.theme};
  changeMap(environment.map);
  syncAudio();
});
const external=new Set(["scan","discover","pet","restore","forklift","globe"]);
window.addEventListener("bm-sound",({detail})=>{
  if(external.has(detail))playEffect(detail);
});
function trackLocal(source,bus){
  if(bus!==audio.room&&bus!==audio.chime&&!(bus===audio.scoreBus&&audio.score.festive))return;
  localSources.add(source);
  source.onended=()=>localSources.delete(source);
}
function load(){
  let saved;
  try{saved=JSON.parse(localStorage.getItem(audioKey))}catch{}
  for(const [key,fallback] of Object.entries(defaults)){
    const value=saved?.[key];
    audioSettings[key]=typeof fallback==="boolean"?
      (typeof value==="boolean"?value:fallback):
      (Number.isFinite(value)?Math.max(0,Math.min(100,value)):fallback);
  }
  refresh();
}
function refresh(){
  game?.refresh();
  if(video&&typeof video.muted==="boolean"){
    if(Number.isFinite(video.volume)){
      if(video.volume!==lastVideoLevel)videoLevel=video.volume;
      video.volume=videoLevel*audioSettings.masterVolume/100;
      lastVideoLevel=video.volume;
    }
    if(audioSettings.muted&&!video.muted){video.dataset.mixerMuted="true";video.muted=true}
    else if(!audioSettings.muted&&video.dataset.mixerMuted){delete video.dataset.mixerMuted;video.muted=false}
  }
  if(mute){
    mute.title=audioSettings.muted?"Unmute":"Mute";
    if(!mute.querySelector?.("svg"))mute.textContent=mute.title;
    mute.setAttribute("aria-pressed",String(audioSettings.muted));
    mute.setAttribute("aria-label","Mute all audio");
  }
  for(const input of document.querySelectorAll("#mix-controls [data-mix]")){
    const value=audioSettings[input.dataset.mix];
    if(input.type==="checkbox")input.checked=value;
    else {
      input.value=value;
      input.parentElement.querySelector("output").textContent=value+"%";
    }
  }
  syncAudio();
}
function save(){
  try{localStorage.setItem(audioKey,JSON.stringify(audioSettings))}catch{}
  refresh();
}
const fields={muted:"Master mute",masterVolume:"Master volume",musicVolume:"Background music",
  soundVolume:"Sound effects",ambienceVolume:"Warehouse ambience",ui:"UI sounds",music:"Music enabled",sound:"Effects enabled"};
if(!document.getElementById("pet-volume"))fields.petVolume="Pet sounds";
if(panel){
  panel.innerHTML=`<style>
    #mute-all[aria-pressed=true] svg{background:linear-gradient(45deg,transparent 45%,currentColor 46% 54%,transparent 55%)}
    #mix-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px;font:600 14px/1.3 system-ui;color:#f5f1dc}
    #mix-controls label{display:flex;align-items:center;min-height:40px;gap:7px;cursor:pointer}
    #mix-controls input{accent-color:#d6f679;cursor:pointer;margin:0}
    #mix-controls .mix-switch input{width:19px;height:19px;flex:none}
    #mix-controls .mix-range{display:grid;grid-template-columns:1fr auto;gap:0;grid-column:1/-1}
    #mix-controls output{color:#d6f679;font:700 13px monospace}
    #mix-controls input[type=range]{grid-column:1/-1;width:100%;height:26px}
    #mix-controls .mix-switch:first-of-type{grid-column:1/-1;border-bottom:1px dashed #6a8065}
    @media(max-width:385px){#mix-controls{font-size:13px;column-gap:6px}}
  </style>`+Object.entries(fields).map(([key,label])=>
    typeof defaults[key]==="boolean"?
    '<label class="mix-switch"><input type="checkbox" data-mix="'+key+'"> '+label+'</label>':
    '<label class="mix-range">'+label+' <output></output><input type="range" min="0" max="100" data-mix="'+key+'"></label>'
  ).join("");
  panel.addEventListener("input",({target})=>{
    const key=target.dataset.mix;
    if(!Object.hasOwn(defaults,key))return;
    audioSettings[key]=typeof defaults[key]==="boolean"?target.checked:Number(target.value);
    save();
    if(target.type==="checkbox"&&audioSettings.ui)playEffect("switch");
  });
}
mute?.addEventListener("click",()=>{audioSettings.muted=!audioSettings.muted;save()});
window.addEventListener("storage",event=>{if(event.key===audioKey)load()});
function activate(event){
  if(!event.isTrusted||event.repeat||document.hidden)return;
  activated=true;
  enableAudio();
}
for(const name of ["pointerup","keydown","click"])document.addEventListener(name,activate,true);
function visibility(){
  if(document.hidden){
    clearInterval(clock);clock=undefined;
    audio?.context.suspend().catch(()=>{});
  }else if(activated)enableAudio();
}
document.addEventListener("visibilitychange",visibility);
for(const name of ["play","pause","ended","emptied"])video?.addEventListener(name,()=>syncAudio());
window.addEventListener("bm-dispatch",()=>{playEffect("conveyor");playEffect("ship")});
let lastHover=-Infinity;
const control="button,a[href],summary,select,input[type=radio],input[type=checkbox],[role=button]";
function uiTarget(event){
  if(!audioSettings.ui||!audio)return;
  const el=event.target.closest?.(control);
  if(el&&!el.matches(":disabled,[aria-disabled=true]"))return el;
}
function tick(event){
  const el=uiTarget(event),now=performance.now();
  if(!el||event.pointerType==="touch"||el.contains(event.relatedTarget)||now-lastHover<135)return;
  lastHover=now;playEffect("hover");
}
document.addEventListener("pointerover",tick);
document.addEventListener("focusin",tick);
document.addEventListener("click",event=>{
  const el=uiTarget(event);
  if(!el||el.matches("[data-mix],[data-audio],#use,#touch-use,#lamp,.belt button,[data-move],.buy,[data-close]"))return;
  playEffect(el.matches("[data-open-dialog],[aria-haspopup=dialog]")?"open":
    el.matches("[aria-pressed],input[type=checkbox]")?"switch":el.matches("input[type=radio],.picker-card")?"select":"click");
},true);
document.addEventListener("close",event=>{
  if(audioSettings.ui&&event.target.tagName==="DIALOG"&&!document.querySelector("dialog[open]"))playEffect("close");
},true);
function bells(bus,time,level){
  for(const ratio of [1,1.49,2.07])tone(bus,time,1318*ratio,1315*ratio,.23,level/ratio);
  noiseSound(bus,time,.09,level*2,4200,"highpass");
}
function roomSounds(time,dark){
  if(time<nextRoom)return;
  nextRoom=time+4+Math.random()*5;
  const bus=audio.room;
  const step=roomStep++%6;
  if(activeMap==="mezzanine"&&step%2===0){
    bells(bus,time,.042);bells(bus,time+.31,.027);return;
  }
  if(dark){noiseSound(bus,time,.8,.14,620);return}
  // Rain against the roof and transformer hum.
  if(activeMap==="power-annex"||environment?.theme==="rain"){
    noiseSound(bus,time,3.8,.11,1650,"bandpass");
  }
  if(activeMap==="power-annex"){
    tone(bus,time,120,120,3.7,.085,"triangle",.35);
  }
  if(activeMap==="cross-dock"&&step%2===0){
    // Rolling door, then freight settling.
    noiseSound(bus,time,2,.28,560);
    tone(bus,time,86,155,1.7,.095,"triangle");
    noiseSound(bus,time+1.72,.23,.32,260);return;
  }
  switch(step){
    case 0: noiseSound(bus,time,.54,.22,850,"bandpass");break;
    case 1: tone(bus,time,930,970,.13,.06);break;
    case 3: tone(bus,time,73,120,1.8,.13,"triangle");tone(bus,time+1.4,120,68,1.3,.11);break;
    default: for(let i=0;i<4;i++)noiseSound(bus,time+i*.39,.13,.24,430);
  }
}
function tone(bus,when,hz,endHz,length,level,type="sine",attack=.014) {
  const ac=audio.context;
  const wave=ac.createOscillator(), gain=ac.createGain();
  wave.type=type;
  wave.frequency.setValueAtTime(hz,when);
  wave.frequency.exponentialRampToValueAtTime(endHz,when+length);
  gain.gain.setValueAtTime(.0001,when);
  gain.gain.exponentialRampToValueAtTime(level,when+Math.min(attack,length*.45));
  gain.gain.exponentialRampToValueAtTime(.0001,when+length);
  wave.connect(gain).connect(bus);
  trackLocal(wave,bus);
  wave.start(when);wave.stop(when+length+.02);
}
function noiseSound(bus,when,length,level,hz,type="lowpass") {
  const ac=audio.context;
  const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  source.buffer=audio.noise;
  filter.type=type;filter.frequency.value=hz;
  gain.gain.setValueAtTime(.0001,when);
  gain.gain.exponentialRampToValueAtTime(level,when+Math.min(.028,length*.35));
  gain.gain.exponentialRampToValueAtTime(.0001,when+length);
  source.connect(filter).connect(gain).connect(bus);
  trackLocal(source,bus);
  source.loop=true;source.start(when,Math.random());source.stop(when+length+.02);
}
function enableAudio() {
  if(!activated||document.hidden)return;
  try {
    if(!audio) {
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      const context=new Context(),master=context.createGain(),music=context.createGain(),
        effects=context.createGain(),room=context.createGain(),pets=context.createGain();
      const musicFilter=context.createBiquadFilter();
      musicFilter.type="lowpass";musicFilter.frequency.value=3600;
      const noise=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      master.gain.value=music.gain.value=effects.gain.value=room.gain.value=0;
      pets.gain.value=audioSettings.petVolume/100;
      pets.connect(effects);
      music.connect(master);effects.connect(master);room.connect(master);master.connect(context.destination);
      const air=context.createBufferSource(),filter=context.createBiquadFilter();
      air.buffer=noise;air.loop=true;filter.type="lowpass";filter.frequency.value=190;air.connect(filter).connect(room);air.start();
      const pan=game&&context.createStereoPanner?.(),drive=pan?context.createGain():null;
      if(pan)drive.connect(pan).connect(room);
      for(const hz of [53,81]){
        const motor=context.createOscillator(),level=context.createGain();
        motor.frequency.value=hz;level.gain.value=.058;
        motor.connect(level).connect(drive||room);motor.start();
      }
      musicFilter.connect(music);
      const chime=context.createGain();chime.connect(effects);
      audio={chime,context,master,music,effects,room,pets,musicFilter,noise,mix:"",score:null,scoreBus:null,bar:0,nextBar:0,pan,drive,nextPan:0};
    }
    if(audio.context.state==="suspended")audio.context.resume().then(()=>syncAudio()).catch(()=>{});
    if(!game&&clock===undefined)clock=setInterval(syncAudio,140);
    syncAudio();
  } catch {}
}
const interfaceOnly=new Set(["click","hover","open","close","select"]);
function playEffect(name) {
  if(!audioSettings.ui&&interfaceOnly.has(name))return;
  if(!audio||document.hidden||audioSettings.muted||!audioSettings.masterVolume||audio.context.state!=="running")return;
  if(name==="victory"){
    if(!audioSettings.music||!audioSettings.musicVolume)return;
    recordAt=audio.context.currentTime+1.12;
    victoryUntil=audio.context.currentTime+1.8;
    audio.scoreBus?.gain.setTargetAtTime(0,audio.context.currentTime,.08);
    [523.25,659.25,784,1046.5].forEach((hz,i)=>
      tone(audio.music,audio.context.currentTime+.54+i*.135,hz,hz,i===3?.84:.32,.085,"triangle"));
    return;
  }
  const pet=name==="pet"||petEffects.has(name);
  if(!audioSettings.sound||!audioSettings.soundVolume||(pet&&!audioSettings.petVolume)||!audio||audio.context.state!=="running")return;
  const bus=pet?audio.pets:audio.effects, time=audio.context.currentTime+.006;
  switch(name) {
    case "pet":
      tone(bus,time,330,445,.13,.056);tone(bus,time+.11,440,392,.19,.046);break;
    case "forklift":
      tone(bus,time,68,125,.68,.073,"triangle");noiseSound(bus,time+.5,.19,.16,480);break;
    case "restore":
      noiseSound(bus,time,.16,.12,610);tone(bus,time,65,196,.57,.077,"triangle");
      tone(bus,time+.27,392,784,.42,.039);break;
    case "globe":
      noiseSound(bus,time,.54,.074,2100,"bandpass");tone(bus,time+.08,590,885,.46,.033);break;
    case "achievement":
    case "discover":
      [392,494,740,988].forEach((hz,i)=>tone(bus,time+i*.088,hz,hz,.39,.047));break;
    case "hover": tone(bus,time,940,740,.042,.015);break;
    case "click": noiseSound(bus,time,.045,.074,1700);tone(bus,time,260,112,.054,.048);break;
    case "open": tone(bus,time,294,494,.16,.048);break;
    case "close": tone(bus,time,494,294,.14,.042);break;
    case "select": tone(bus,time,493,659,.105,.042);break;
    case "scan": tone(bus,time,880,880,.078,.052);tone(bus,time+.087,1175,1175,.105,.047);break;
    case "paper": noiseSound(bus,time,.22,.126,2400,"bandpass");noiseSound(bus,time+.13,.12,.083,1250);break;
    case "fold": noiseSound(bus,time,.31,.22,720);tone(bus,time+.18,167,77,.14,.073,"triangle");break;
    case "conveyor": noiseSound(bus,time,.51,.18,410);tone(bus,time,74,121,.46,.065);break;
    case "credits": [988,1319].forEach((hz,i)=>tone(bus,time+.29+i*.067,hz,hz,.18,.037));break;
    case 'foot-metal':
      noiseSound(bus,time,.08,.12,1150);tone(bus,time,238,161,.12,.034,'triangle');break;
    case "foot":
      noiseSound(bus,time,.105,.17,460);tone(bus,time,111,55,.09,.044);break;
    case "drop":
      noiseSound(bus,time+.09,.16,.21,390);tone(bus,time+.09,96,41,.14,.075);break;
    case "pickup":
    case "pack":
      noiseSound(bus,time,.135,.12,name==="pack"?530:850);tone(bus,time,185,89,.085,.052,"triangle");
      if(name==="pack")noiseSound(bus,time+.07,.075,.058,360);break;
    case "wrap":
      for(const offset of [0,.082,.23])tone(bus,time+offset,610,180,.048,.048);
      noiseSound(bus,time,.34,.11,1680,"bandpass");tone(bus,time+.12,370,175,.06,.06);break;
    case "tape":
      noiseSound(bus,time,.31,.20,1170,"bandpass");tone(bus,time+.265,235,95,.09,.063,"triangle");
      noiseSound(bus,time+.306,.04,.10,2700,"highpass");break;
    case "label":
      noiseSound(bus,time,.23,.16,1780,"highpass");tone(bus,time+.145,420,180,.06,.040);
      noiseSound(bus,time+.27,.05,.085,690);break;
    case "print":
      tone(bus,time,245,202,.60,.035,"triangle");
      noiseSound(bus,time+.045,.58,.085,1350,"bandpass");
      noiseSound(bus,time+.68,.095,.14,1910,"highpass");break;
    case "outage":
      tone(bus,time,69,34,.52,.14,"triangle");noiseSound(bus,time,.22,.16,310);break;
    case "switch":
      noiseSound(bus,time,.065,.15,1450,"highpass");tone(bus,time,300,200,.056,.036);break;
    case "pet-dog":
    case "fetch-return":
      for(const offset of name==="fetch-return"?[0,.19]:[0]) {
        tone(bus,time+offset,250,132,.15,.12,"triangle",.018);
        noiseSound(bus,time+offset,.14,.14,820,"bandpass");
      }
      break;
    case "pet-eighty":
      tone(bus,time,523,659,.12,.055,"sine");
      tone(bus,time+.09,784,1046,.19,.045,"sine");break;
    case "pet-cat":
      for(const offset of [0,.095,.19,.285,.38]) {
        tone(bus,time+offset,59,52,.115,.08,"triangle",.022);
        noiseSound(bus,time+offset,.12,.11,350);
      }
      break;
    case "fetch-throw":
      noiseSound(bus,time,.16,.16,1450,"bandpass");tone(bus,time+.06,294,435,.085,.06);break;
    case "fetch-land":
      tone(bus,time,170,79,.10,.09,"triangle");noiseSound(bus,time,.095,.12,720);break;
    case "error":
      tone(bus,time,162,121,.12,.071,"triangle");break;
    case "ship":
    case "purchase": {
      const notes=name==="ship"?[440,554.37,659.25]:[392,523.25,587.33];
      notes.forEach((hz,i)=>tone(bus,time+i*.087,hz,hz,name==='ship'&&i===0?.095:.28,.052,"triangle"));
      if(name==="ship"&&activeMap==="mezzanine"){
        bells(audio.chime,time+.26,.036);
        tone(audio.chime,time+.39,1108.73,1108.73,.55,.035);
      }
      break;
    }
    default:
      tone(bus,time,560,760,.14,.055,"triangle");
  }
}
function fadeScore(previous,time){
  previous.gain.setTargetAtTime(0,time,.12);
  setTimeout(()=>previous.disconnect(),750);
}
function startMusicCue(score,time) {
  if(audio.scoreBus)fadeScore(audio.scoreBus,time);
  const bus=audio.context.createGain();
  bus.gain.setValueAtTime(0,time);
  bus.gain.setTargetAtTime(1,time,.09);
  bus.connect(audio.musicFilter);
  audio.score=score;audio.scoreBus=bus;audio.bar=0;audio.nextBar=time+.045;
  const display=document.getElementById("music-track");
  if(!display)return;
  display.textContent="Now playing · "+score.name;
  display.hidden=false;
}
function scheduleMusicBar(score,bus,start,bar) {
  const beat=60/score.bpm;
  const chord=score.chords[bar%score.chords.length];
  const phrase=bar%8;
  const note=(pitch,offset,duration,volume,voice="sine",attack=.05)=>{
    const hz=440*2**((pitch-69)/12);
    tone(bus,start+offset*beat,hz,hz,duration*beat,volume,voice,attack);
  };
  note(chord[0]-12,0,3.9,.087,"sine",.19);
  chord.slice(1).forEach((pitch,index)=>note(pitch,index*.12,4.24,.040,"sine",.77));
  const melody=phrase>=4?[...score.motif].reverse():score.motif;
  melody.forEach((degree,index)=>note(chord[degree+1]+12,[.5,1.5,2.25,3.25][index],1.05,.043,score.voice));
  if(phrase%2===1)note(chord[2],2.75,.85,.040,"triangle");
  if(score.festive){
    // Alternating broken piano voicings with a short hammer overtone.
    [0,.75,1,2,2.5,3.5].forEach((offset,i)=>{
      const pitch=chord[1+[0,2,1,3,2,1][i]];
      note(pitch,offset,.94,.059,"sine",.008);
      note(pitch+12,offset,.24,.019,"triangle",.005);
    });
    for(const offset of [.5,1.5,2.5,3.5])bells(bus,start+offset*beat,.012);
    noiseSound(bus,start+beat,.14,.051,720);
    noiseSound(bus,start+3*beat,.14,.051,720);
  }else if(score.map==="cross-dock"){
    for(const offset of [0,.75,1.5,2,3.25]){
      noiseSound(bus,start+beat*offset,.09,.085,1360,"bandpass");
      note(chord[0],offset,.22,.054,"triangle");
    }
  }else if(score.map==="power-annex"){
    for(let i=0;i<8;i++)note(chord[1+i%4]+12,i/2,.66,.027,"sine",.09);
  }
  if(score.daily)for(const offset of [.25,1.75,3])note(chord[2]+12,offset,.3,.038,"triangle");
  if(score.urgent)for(const offset of [.5,1.5,2.5,3.5])note(chord[0],offset,.33,.068,"triangle");
  if(score.beat) {
    tone(bus,start,65,40,.19,.088,"sine",.015);
    if(phrase%2===0)tone(bus,start+2.5*beat,62,40,.15,.057);
    for(const offset of [1,2.5,3])noiseSound(bus,start+offset*beat,.085,.058,3100,"highpass");
  }
}
function selectScore(base,mode){
  if(!base)return null;
  if(arrangement?.base===base&&arrangement.map===activeMap&&arrangement.mode===mode)return arrangement;
  const special=["After Hours","First Parcel","Fetch Break"].includes(base.name);
  const festive=activeMap==="mezzanine"&&!special;
  const source=festive?winter:base;
  const daily=!special&&mode==="daily",free=!special&&mode==="free";
  const suffix=base.urgent&&festive?" · Last Call":daily?" · Daily Manifest":free?" · Free Play":"";
  arrangement={...source,base,mode,map:activeMap,festive,daily,name:source.name+suffix,
    urgent:base.urgent,beat:!free&&source.beat,
    bpm:base.urgent?105:daily?Math.min(105,source.bpm+5):free?Math.max(85,source.bpm-9):source.bpm};
  return arrangement;
}
function syncAudio() {
  if(!audio||document.hidden)return;
  const state=game?.state()||{};
  const {playing=false,score:base=landing}=state;
  changeMap(environment?.map??maps[mapNames.indexOf(base?.name)]??"warehouse");
  const outage=!!(state.outage||environment?.dark);
  const label=document.getElementById("shift-name")?.textContent||"";
  const mode=state.mode??(label.endsWith("Free Play")?"free":label.endsWith("Daily Manifest")?"daily":"timed");
  const score=selectScore(base,mode);
  const {masterVolume,muted,ambienceVolume}=audioSettings;
  const trailer=video&&!video.paused&&!video.ended;
  const {context,master,music,effects,room,pets}=audio;
  const visible=!muted&&masterVolume>0;
  const time=context.currentTime;
  if(audio.pan&&time>=audio.nextPan){
    audio.nextPan=time+.09;
    audio.pan.pan.setTargetAtTime(playing?(state.dockPan||0)*.78:0,time,.09);
    audio.drive.gain.setTargetAtTime(playing?1/(1+(state.distance||0)*.07):.5,time,.16);
  }
  const soundLevel=audioSettings.sound?audioSettings.soundVolume/100:0;
  const musicLevel=audioSettings.music&&!trailer&&score?audioSettings.musicVolume/100:0;
  const petLevel=audioSettings.petVolume/100;
  const mix=[visible,masterVolume,ambienceVolume,audioSettings.sound,trailer,playing,soundLevel,musicLevel,petLevel,outage].join("|");
  if(audio.mix!==mix) {
    audio.mix=mix;
    master.gain.setTargetAtTime(visible?.77*masterVolume/100:0,time,.025);
    effects.gain.setTargetAtTime(.56*soundLevel,time,.055);
    pets.gain.setTargetAtTime(petLevel,time,.055);
    room.gain.setTargetAtTime(audioSettings.sound&&!trailer?(outage?.045:.13)*ambienceVolume/100:0,time,.40);
    music.gain.setTargetAtTime((playing?.49:.38)*musicLevel,time,musicLevel?.30:.08);
    audio.musicFilter.frequency.setTargetAtTime(outage&&playing?720:3600,time,.45);
  }
  if(!visible||context.state!=="running")return;
  if(ambienceVolume&&audioSettings.sound&&!trailer)roomSounds(time,outage);
  if(recordAt!==undefined){
    // Reduced motion publishes dispatch before finishShift writes the recap.
    if(musicLevel&&time<recordAt&&document.getElementById("recap-best-title")?.classList?.contains("record")){
      [1318.51,1567.98,2093].forEach((hz,i)=>tone(music,recordAt+i*.125,hz,hz,.48,.055));
      victoryUntil=recordAt+.8;
    }
    recordAt=undefined;
  }
  if(!musicLevel||time<victoryUntil)return;
  if(victoryUntil){
    if(audio.score===score)audio.scoreBus.gain.setTargetAtTime(1,time,.15);
    victoryUntil=0;
  }
  if(audio.score!==score)startMusicCue(score,time);
  if(audio.nextBar-time>.28)return;
  const start=Math.max(time+.045,audio.nextBar);
  scheduleMusicBar(score,audio.scoreBus,start,audio.bar);
  audio.bar++;
  audio.nextBar=start+240/score.bpm;
}


window.bmMixer={effect:playEffect,save,sync:syncAudio,enable:enableAudio};
load();
})();
