const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const html=read('bilmagic-pack-and-ship.html');
test('game hooks, dialog access and valid inline code',()=>{
  new vm.Script(html.split('<script>').pop().split('</script>')[0]);
  for(const id of ['mute-all','motion-settings-dialog','mix-controls','scene-controls'])
    assert.equal(html.split('id="'+id+'"').length,2,id);
  assert.equal(html.split('data-open-dialog="motion-settings-dialog"').length,3);
  assert.ok(/warehouse.css[\s\S]*defer src="bilmagic-media\/mixer.js"[\s\S]*defer src="bilmagic-media\/warehouse.js"/.test(html));
  for(const hook of ['dataset.playing','window.bmGameAudio','playEffect("paper")','playEffect("credits")','New personal best','shiftMusic.countdown'])assert.ok(html.includes(hook),hook);
});
const key='bill-magic-audio-v1';
function setup(saved={},game=null){
  const events=()=>({listeners:{},addEventListener(k,f){(this.listeners[k]??=[]).push(f)},emit(k,target=this,detail){for(const fn of this.listeners[k]||[])fn({target,key,isTrusted:true,detail})},setAttribute(k,v){this[k]=v},closest(){return null}});
  const panel=events(),mute=events(),video=events(),win=events(),doc=events();
  const nodes={"music-track":{},"shift-name":{},"recap-best-title":{},'mix-controls':panel,'mute-all':mute,'gameplay-trailer':video};
  doc.getElementById=id=>nodes[id];doc.querySelectorAll=()=>[];
  video.paused=true;
  const gains=[],notes=[],contexts=[],timers=new Set();
  const param=()=>({setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},exponentialRampToValueAtTime(){}});
  const sources=[]; const node=()=>({connect(n){this.to=n;return n},disconnect(){this.to=null},start(t=0){this.at=t;sources.push(this)},stop(t=0){this.end=t},frequency:param(),gain:param()});
  class AudioContext {
    constructor(){this.destination={};contexts.push(this);this.state='running';this.currentTime=0;this.sampleRate=100}
    createGain(){const n=node();gains.push(n.gain);return n}
    createOscillator(){const n=node();notes.push(n);return n}
    createBuffer(){return {getChannelData:()=>new Float32Array(200)}}
    createBiquadFilter(){return node()}
    createBufferSource(){return node()}
    async suspend(){this.state='suspended'}
    async resume(){this.state='running'}
  }
  Object.assign(win,{AudioContext,bmGameAudio:game});
  vm.runInNewContext(read('bilmagic-media/mixer.js'),{window:win,document:doc,performance,console,
    localStorage:{getItem:k=>k===key?JSON.stringify(saved):null,setItem(k,v){assert.equal(k,key);Object.assign(saved,JSON.parse(v))}},
    setInterval:f=>{timers.add(f);return f},clearInterval:f=>timers.delete(f),setTimeout:f=>f()});
  return {win,doc,mute,video,contexts,gains,notes,timers,panel,saved,nodes,sources};
}
test('gesture, single clock, trailer duck, mute, visibility and demo',()=>{
  const {win,doc,mute,video,contexts,gains,notes,timers,panel,saved}=setup({petVolume:35,musicVolume:45});
  assert.equal(contexts.length,0);
  for(const field of ['masterVolume','musicVolume','soundVolume','ambienceVolume','ui','muted'])assert.ok(panel.innerHTML.includes(field));
  doc.emit('pointerup');doc.emit('keydown');
  assert.equal(contexts.length,1);assert.equal(timers.size,1);
  const [master,music]=gains,level=music.value;
  assert.ok(level>0 && notes.length>2);
  video.paused=false;video.emit('play');assert.equal(music.value,0);
  video.paused=true;video.emit('pause');assert.equal(music.value,level);
  const before=notes.length;win.emit('bm-dispatch');assert.ok(notes.length>before);
  mute.emit('click');assert.equal(master.value,0);assert.equal(saved.muted,true);assert.equal(saved.petVolume,35);
  mute.emit('click');assert.ok(master.value>0);
  doc.hidden=true;doc.emit('visibilitychange');assert.equal(contexts[0].state,'suspended');
  doc.hidden=false;doc.emit('visibilitychange');assert.equal(contexts[0].state,'running');
  panel.emit('input',{dataset:{mix:'masterVolume'},value:'25'});assert.equal(saved.masterVolume,25);
  assert.ok(Math.abs(master.value-.77*.25)<.001);
});
test('game uses its frame clock, legacy mute and shared effects',()=>{
  const game={settings:{},refresh(){},state:()=>({score:{bpm:90,chords:[[45,55,60,64,71]],motif:[1,2]}})};
  const {doc,timers,contexts,gains,win,notes}=setup({music:false,soundVolume:50},game);
  doc.emit('pointerup');assert.equal(timers.size,0);assert.equal(contexts.length,1);
  assert.equal(gains[1].value,0);assert.equal(game.settings.soundVolume,50);
  const count=notes.length;win.bmMixer.effect('scan');assert.ok(notes.length>count);
  game.settings.music=true;win.bmMixer.save();assert.ok(gains[1].value>0);
});
test('menu presentation, manual selection and reduced motion',()=>{
  for(const hook of ['#warehouse-live','prefers-reduced-motion:reduce','@keyframes creditLift','function chooseSlot','button:focus-visible','mix-range'])assert.ok((html+read('bilmagic-media/mixer.js')).includes(hook),hook);
  assert.ok(!html.split('function selectItem(')[1].split('}')[0].includes('playEffect'));
});
test('adapter chooses scores based on the real clock and suppresses music in Cue Lab',()=>{
  const state={window:{},audioSettings:{},active:false,training:false,dogFetch:null,outage:false,
    player:{x:0,z:0,yaw:0},dockStation:{x:3,z:4},contract:null,
    currentMap:'warehouse',remaining:31,careerRun:()=>true,menuOpen:()=>false,poolDialog:{open:false},updateAudioButtons(){}};
  vm.runInNewContext('const shiftMusic='+html.split('const shiftMusic=')[1].split('};')[0]+'};window.bmGameAudio='+html.split('window.bmGameAudio=')[1].split('\n};')[0]+'\n};',state);
  const mood=()=>state.window.bmGameAudio.state().score?.name;
  assert.equal(state.window.bmGameAudio.state().dockPan,.6);
  assert.equal(state.window.bmGameAudio.state().distance,5);
  assert.equal(mood(),'After Hours');state.active=true;assert.equal(mood(),'Night Dispatch');
  state.remaining=30;assert.equal(mood(),'Last Call');state.training=true;assert.equal(mood(),'First Parcel');
  state.poolDialog.open=true;assert.equal(mood(),undefined);
});
test('mixer style, UI off and saved muted startup',()=>{
  const {doc,panel,mute,gains,notes}=setup({muted:true,ui:false});
  assert.ok(panel.innerHTML.includes('accent-color'));
  doc.emit('pointerup');assert.equal(gains[0].value,0);
  mute.emit('click');const before=notes.length;
  doc.emit('click',{closest:()=>({matches:()=>false})});assert.equal(notes.length,before);
});
test('final scan publishes the actual reward and plays a single completion cue',()=>{
  const effects=[],nodes={};
  const api={dispatchScan:{message:'Parcel shipped',finalParcel:true,pay:63,notice:''},
    byId:id=>nodes[id]??={append(child){this.reward=child.textContent}},stamp(){},
    document:{createElement:()=>({})},playEffect:name=>effects.push(name)};
  vm.runInNewContext('function publishDispatchScan()'+html.split('function publishDispatchScan()')[1].split('function shortTime')[0]+'publishDispatchScan()',api);
  assert.equal(api.dispatchScan.shown,true);
  assert.equal(nodes['result-scan'].reward,' +63 cr');
  assert.deepEqual(effects,['ship','credits','victory']);
});
test('completion jingle has room before menu playback resumes',()=>{
  const {win,doc,contexts,gains}=setup();
  doc.emit('pointerup');
  const scoreBus=gains.find(gain=>gain.value===1 && gain!==gains[4]);
  win.bmMixer.effect('victory');
  win.bmMixer.sync();

  assert.equal(scoreBus.value,0);
  contexts[0].currentTime=3;
  win.bmMixer.sync();
  assert.ok(scoreBus.value>0);
});


test('landing mute retains its supplied speaker icon and exposes pressed state',()=>{
  const {win,mute}=setup();
  mute.querySelector=selector=>selector==='svg'?{}:null;
  mute.textContent='';
  win.emit('storage');
  mute.emit('click');
  assert.equal(mute.textContent,'');
  assert.equal(mute['aria-pressed'],'true');
  assert.equal(mute.title,'Unmute');
});

function environment(h,map,dark=false,theme="christmas"){
  h.win.emit("bm-environment",h.win,{map,dark,theme});
}
function sound(h,name){h.win.emit("bm-sound",h.win,name)}
function route(node){
  const path=[];
  while(node){path.push(node);node=node.to}
  return path;
}
function rig(settings={}){
  const state={playing:true,score:{name:"Night Dispatch",voice:"triangle",bpm:99,chords:[[45,55,60,64,71]],motif:[1,3,2,0]}};
  const game={settings:{},refresh(){},state:()=>state};
  return {...setup(settings,game),state,game};
}
test("map owns festive score, room and dispatch even across suspended or muted transitions",()=>{
  for(const hidden of [true,false]){
    const h=rig();
    environment(h,"mezzanine",false,"day");
    sound(h,"scan");
    assert.equal(h.contexts.length,0);
    h.doc.emit("pointerup");
    const track=h.nodes["music-track"];
    assert.match(track.textContent,/Frost/);
    const n=h.sources.length;
    environment(h,"mezzanine",false,"day");
    assert.equal(h.sources.length,n);
    h.win.bmMixer.effect("ship");
    assert.ok(h.sources.length>n+3);
    const seasonal=h.sources.filter(s=>route(s).some(x=>[h.gains[1],h.gains[3]].includes(x.gain))&&!s.loop&&s.end!==undefined)
      .concat(h.sources.slice(n+3));
    assert.ok(seasonal.length>12);
    if(hidden){h.doc.hidden=true;h.doc.emit("visibilitychange")}else h.mute.emit("click");
    environment(h,"warehouse");
    for(const s of seasonal)assert.ok(!route(s).includes(h.contexts[0].destination)||s.end===0);
    if(hidden){h.doc.hidden=false;h.doc.emit("visibilitychange")}else h.mute.emit("click");
    assert.doesNotMatch(track.textContent,/Frost/);
    const start=h.notes.length;
    h.win.bmMixer.effect("ship");
    assert.equal(h.notes.length-start,3);
  }
});
test("custom effects are scoped, pet gain and UI preferences are respected",()=>{
  const h=rig({ui:false,petVolume:0,music:false,ambienceVolume:0});
  h.doc.emit("pointerup");
  const count=h.sources.length;
  for(const key of ["pet","unknown","ship",{}])sound(h,key);
  h.win.bmMixer.effect("select");
  assert.equal(h.sources.length,count);
  h.game.settings.petVolume=27;h.win.bmMixer.save();
  for(const key of ["pet","scan","restore","forklift","discover","globe"]){
    const before=h.sources.length;sound(h,key);
    assert.ok(h.sources.length>=before+2,key);
    for(const s of h.sources.slice(before)){
      const path=route(s);
      assert.ok(path.some(x=>x.gain===h.gains[2]));
      assert.equal(path.some(x=>x.gain===h.gains[4]),key==="pet");
    }
  }
  h.game.settings.sound=false;h.win.bmMixer.save();
  const end=h.sources.length;sound(h,"scan");assert.equal(h.sources.length,end);
});
test("independent map arrangements, power attenuation, mode changes and Cue Lab silence",()=>{
  const h=rig();h.doc.emit("pointerup");
  const signatures=new Set();
  for(const map of ["cross-dock","power-annex","mezzanine","warehouse"]){
    const n=h.notes.length;environment(h,map);
    const notes=h.notes.slice(n);
    assert.ok(notes.length>=8,map);
    signatures.add(notes.map(x=>x.frequency.value).join());
    const level=h.gains[3].value;
    environment(h,map,true);assert.ok(h.gains[3].value<level);
    environment(h,map,false);assert.equal(h.gains[3].value,level);
  }
  assert.equal(signatures.size,4);
  const modes=new Set();
  for(const mode of ["Timed shift 1","Daily Manifest","Free Play"]){
    h.nodes["shift-name"].textContent="Warehouse / "+mode;
    h.win.bmMixer.sync();modes.add(h.nodes["music-track"].textContent);
  }
  assert.equal(modes.size,3);
  h.state.score=null;environment(h,"mezzanine");assert.equal(h.gains[1].value,0);
});
test("personal record extends the existing single victory phrase",()=>{
  const h=rig();h.doc.emit("pointerup");
  
  const n=h.notes.length;h.win.bmMixer.effect("victory");
  h.nodes["recap-best-title"].classList={contains:k=>k==="record"};h.win.bmMixer.sync();
  assert.ok(h.notes.length>n+4);
});

test("hover debounce and trailer master control preserve the user's quieter video level",()=>{
  const h=setup();
  Object.assign(h.video,{volume:.6,muted:false,dataset:{}});
  h.doc.emit("pointerup");
  const button={closest(){return this},matches:()=>false,contains:()=>false};
  const n=h.notes.length;
  h.doc.emit("pointerover",button);h.doc.emit("focusin",button);
  assert.equal(h.notes.length,n+1);
  h.panel.emit("input",{dataset:{mix:"masterVolume"},value:"50"});
  assert.equal(h.video.volume,.3);
  h.mute.emit("click");assert.equal(h.video.muted,true);
  h.mute.emit("click");assert.equal(h.video.muted,false);
  assert.equal(h.video.volume,.3);
});
test("a theme alone cannot activate seasonal music or shipment chimes",()=>{
  const h=rig();
  h.state.score.name="Upper Deck";
  environment(h,"power-annex",false,"christmas");h.doc.emit("pointerup");
  assert.doesNotMatch(h.nodes["music-track"].textContent,/Frost/);
  const n=h.sources.length;
  for(let i=0;i<30;i++)environment(h,"power-annex",false,"christmas");
  assert.equal(h.sources.length,n);
  h.win.bmMixer.effect("ship");assert.equal(h.sources.length,n+3);
  environment(h,"mezzanine");
  h.state.score={...h.state.score,urgent:true,name:"Last Call"};
  h.win.bmMixer.sync();
  assert.match(h.nodes["music-track"].textContent,/Frost.*Last Call/);
  const queued=h.sources.slice(n+3);
  environment(h,"cross-dock");
  for(const s of queued)assert.ok(!route(s).includes(h.contexts[0].destination)||s.end===0);
});
