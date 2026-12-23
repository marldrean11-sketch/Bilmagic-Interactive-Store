// Pet Center lives above the warehouse menu, so opening and closing it never resumes a shift.
(() => {
  'use strict';
  const roster = {
    dog: {name:'Mochi', title:'Warehouse pup', color:'#ffcb85', actions:['Pet','Treat','Spin','High five'],
      replies:['leans into your hand.','catches a biscuit!','chases that tail!','gives you a high five.'],
      tip:'On shift, look down to pet. Try Play fetch in an open aisle.'},
    cat: {name:'Pip', title:'Aisle tabby', color:'#ffa779', actions:['Pet','Treat','Spin','Pounce'],
      replies:['purrs under your hand.','nibbles a fish treat.','twirls on tiptoe.','pounces on a ball of yarn!'],
      tip:'On shift, look down and pet your tabby to earn friendship.'},
    eighty: {name:'Eighty', title:'Floating 8-ball', color:'#7ae4cf', actions:['Polish','Charge','Spin','Orbit'],
      replies:['shines like new.','lights up!','spins on the spot.','circles the practice floor!'],
      tip:'The arrow points to your next task. Up means ahead. Bin guidance needs Training, Free Play or a level 2 scanner.'}
  };
  const kinds = Object.keys(roster);
  for (const kind of kinds) roster[kind].kind = kind;
  const key = 'bilmagic-companions-v2';
  const max = 12, trickAt = 3, badgeAt = 6;
  const validName = name => typeof name === 'string' && name.length <= 14 && /^[\p{L}\p{N}][\p{L}\p{N}\p{M} '’-]*$/u.test(name) && name === name.trim();
  const fresh = () => ({version:2,equipped:false,assist:true,pets:Object.fromEntries(kinds.map(kind =>
    [kind,{name:roster[kind].name,friendship:0,last:'',badge:false}]))});
  // One active dog keeps the same navigation and fetch slot. Inactive records
  // travel inside the existing transfer envelope, never in the credit wallet.
  const dogs={mochi:['Mochi','Warehouse pup',0],biscuit:['Biscuit','Courier corgi',4],luna:['Luna','Polar husky',9]};
  function valid(save) {
    if(save?.kennel!==undefined){
      const k=save.kennel;
      if(!k||typeof k.active!=='string'||!Object.hasOwn(dogs,k.active)||!k.rest||typeof k.rest!=='object'||Array.isArray(k.rest)||
        Object.hasOwn(k.rest,k.active)||k.active!=='mochi'&&!k.rest.mochi)return false;
      for(const [id,pet] of Object.entries(k.rest)){
        if(!Object.hasOwn(dogs,id)||!valid({version:2,equipped:false,assist:true,pets:{...save.pets,dog:pet}}))return false;
      }
    }
    return save?.version === 2 && typeof save.equipped === 'boolean' && typeof save.assist === 'boolean' && kinds.every(kind => {
      const pet = save.pets?.[kind];
      return pet && validName(pet.name) && Number.isInteger(pet.friendship) && pet.friendship >= 0 && pet.friendship <= max &&
        typeof pet.badge === 'boolean' && (!pet.badge || pet.friendship >= badgeAt) &&
          (pet.last === '' || roster[kind].actions.includes(pet.last) || (kind === 'dog' && pet.last === 'Fetch') ||
           (kind === 'cat' && pet.last === 'Paw greeting') || (kind === 'eighty' && pet.last === 'Glove bump'));
    });
  }
  let state = fresh(), stored = null, warning = '';
  function load() {
    try {
      stored = localStorage.getItem(key);
      const data = stored === null ? fresh() : JSON.parse(stored);
      if (!valid(data)) throw new Error();
      state = data;
      warning = '';
    } catch {
      warning = 'Session only. Storage is unavailable or your companion save is incompatible. It will not be overwritten.';
    }
  }
  load();
  function persist() {
    previousPaint = ''; // Redraw tags and equipment even when motion is reduced.
    if (warning) return;
    try {
      if (localStorage.getItem(key) !== stored) throw new Error();
      const data = JSON.stringify(state);
      localStorage.setItem(key,data);
      stored = data;
    } catch {
      warning = 'Session only. Storage changed or is unavailable. Reload to check your save.';
    }
  }
  function bond(kind,action) {
    const pet = state.pets[kind];
    const old = pet.friendship;
    pet.friendship = Math.min(max,old + (pet.last && pet.last !== action ? 2 : 1));
    pet.last = action;
    persist();
    return pet.friendship - old;
  }
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'button';
  launcher.id = 'pet-center-open';
  launcher.setAttribute('aria-haspopup','dialog');
  launcher.innerHTML = 'Pet Center<small>Care, tricks &amp; helpers</small>';
  document.querySelector('#game-menu [data-open-dialog="character-dialog"]').after(launcher);

  const css = document.createElement('style');
  css.textContent = `
    #pet-center{--pad:clamp(12px,3vw,22px);padding:0;max-width:min(670px,100vw - 20px);overscroll-behavior:contain;border-top-color:var(--pet)}
    #pet-center header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px var(--pad);position:sticky;top:0;background:#1e312b;z-index:1}
    #pet-center h2{margin:0;font-size:28px}
    #pet-center .button{min-height:44px;white-space:normal;padding:7px 10px;font-size:14px}
    #pet-center .pc-body{padding:4px var(--pad) var(--pad)}
    #pet-center .pc-roster{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
    #pet-center .pc-roster button{overflow-wrap:anywhere}
    #pet-center [aria-pressed=true]{color:var(--pet);border-color:var(--pet);background:#10211d}
    #pet-center .pc-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.13fr);gap:18px;margin-top:16px}
    #pet-center .pc-portrait{position:relative;overflow:hidden;border:1px solid #4e655a;border-radius:8px;background:radial-gradient(ellipse at 50% 65%,#3c5c4e,#152720 80%)}
    #pet-center canvas{display:block;width:100%;height:196px;object-fit:contain}
    #pet-center .pc-title{display:block;text-align:center;color:var(--pet);padding:0 6px 12px}
    #pet-center form{display:flex;gap:6px;margin-top:10px}
    #pet-center input[type=text]{background:#101f1b;font:inherit;font-size:16px;min-width:0;flex:1;border-radius:4px;border:1px solid #617769;padding:7px;color:inherit}
    #pet-center input:focus-visible{outline:2px solid var(--lime)}
    #pet-center .pc-score{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:700}
    #pet-center .pc-total{font: bold 14px var(--mono);color:var(--pet)}
    #pet-center .pc-meter{display:flex;gap:3px;margin:9px 0}
    #pet-center .pc-meter i{flex:1;height:8px;border-radius:2px;background:#3c544b}
    #pet-center .pc-meter .filled{background:var(--pet)}
    #pet-center p{font-size:13px;margin:0;line-height:1.45}
    #pet-center .pc-actions{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:12px 0 7px}
    #pet-center .pc-gear{width:100%;margin-bottom:7px}
    #pet-center #pc-visit:not([hidden]){display:block;width:100%;margin:8px 0 12px;background:#dcf486;color:#10372a;white-space:normal;overflow-wrap:anywhere}
    #pet-center .pc-walk:not([hidden]){display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px}
    #pet-center .pc-walk button{flex:1;font-size:13px;padding:5px}
    #pet-center .pc-walk small{flex-basis:100%;color:#c9dace}
    #pet-center .pc-toggle{display:flex;align-items:center;gap:7px;min-height:44px;font-size:14px;cursor:pointer}
    #pet-center .pc-toggle input{accent-color:var(--lime);width:18px;height:18px}
    #pet-center .pc-status{margin-top:14px;padding-top:12px;border-top:1px dashed #50685c;color:var(--pet);font-size:14px;overflow-wrap:anywhere}
    #pet-center .pc-warning{margin-top:8px;color:var(--amber)}
    @media(max-width:570px){
      #pet-center .pc-main{grid-template-columns:minmax(0,1fr);gap:12px;margin-top:10px}
      #pet-center canvas{height:clamp(104px,20dvh,158px)}
      #pet-center .pc-title{padding-bottom:6px;font-size:10px}
      #pet-center .pc-roster .button{padding-inline:4px}
    }
  `;
  document.head.append(css);
  const dialog = document.createElement('dialog');
  dialog.id = 'pet-center';
  dialog.setAttribute('aria-labelledby','pc-title');
  dialog.innerHTML = `
    <header><h2 id="pc-title">Pet Center</h2><button type="button" class="button" aria-label="Close Pet Center" autofocus>Close</button></header>
    <div class="pc-body">
      <div class="pc-roster" role="group" aria-label="Choose a companion">${kinds.map(kind => `<button type="button" class="button" data-kind="${kind}">${roster[kind].name}</button>`).join('')}</div>
      <div class="pc-main">
        <div>
          <div class="pc-portrait"><canvas width="560" height="392" aria-hidden="true"></canvas><strong class="pc-title mono"></strong></div>
          <form><input type="text" autocomplete="off" aria-label="Companion name" maxlength="14"><button class="button" type="submit">Rename</button></form>
        </div>
        <div>
          <div class="pc-score"><span>Friendship</span><span class="pc-total"></span></div>
          <div class="pc-meter" aria-hidden="true">${'<i></i>'.repeat(max)}</div>
          <p class="pc-next"></p>
          <div class="pc-actions" role="group" aria-label="Care and commands">${'<button class="button" type="button"></button>'.repeat(4)}</div>
          <button class="button pc-gear" type="button"></button>
          <label class="pc-partner">Dog partner <select id="pc-dog" style="max-width:100%;min-height:40px"></select></label>
          <button type="button" class="button" id="pc-visit" hidden></button>
          <div class="pc-walk" role="group" aria-label="On-shift commands">
            <button class="button" type="button" data-command="follow">Follow</button>
            <button class="button" type="button" data-command="stay">Stay</button>
            <button class="button" type="button" data-command="come">Come here</button>
            <button class="button" type="button" data-command="rest">Rest</button>
            <small></small>
          </div>
          <div class="pc-helper">
            <button class="button primary pc-gear" type="button"></button>
            <label class="pc-toggle"><input type="checkbox">Task compass</label>
          </div>
          <p class="pc-tip"></p>
        </div>
      </div>
      <p class="pc-status" role="status"></p><p class="pc-warning" role="alert" hidden></p>
    </div>`;
  document.body.append(dialog);
  const $ = selector => dialog.querySelector(selector);
  let selected = 'dog';
  const input = $('form input'), actions = [...dialog.querySelectorAll('.pc-actions button')];
  const status = $('.pc-status');
  const preview = $('canvas').getContext('2d');
  let raf = 0, action = '', actionStart = 0, lastDraw = 0;
  const tau = Math.PI * 2;
  function oval(c,x,y,w,h,color) {
    c.fillStyle = color;
    c.beginPath(); c.ellipse(x,y,w,h,0,0,tau); c.fill();
  }
  function sparkle(c,x,y,r,color) {
    c.fillStyle = color;
    c.beginPath();
    for (let i=0;i<8;i++) {
      const length = i%2 ? r*.25 : r;
      c.lineTo(x+Math.cos(i*tau/8)*length,y+Math.sin(i*tau/8)*length);
    }
    c.closePath(); c.fill();
  }
  // One vector sprite for the large portrait and the small in-world compass.
  let cheerUntil=-1;
  function eight(c,x,y,r,t,rotation=0,charge=0,heading=null) {
    c.save(); c.translate(x,y); c.scale(r/100,r/100); c.rotate(rotation);
    const mint = '#7fffe6', pearl = '#fff8db', navy = '#090f1c';
    const shell = c.createRadialGradient(-37,-66,4,0,0,100);
    shell.addColorStop(0,'#82919e'); shell.addColorStop(.53,'#162132');
    shell.addColorStop(.89,navy); shell.addColorStop(1,'#203f4d');
    oval(c,0,0,100,100,mint); oval(c,0,0,96,96,shell);
    c.strokeStyle = mint; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.arc(0,0,84,.3,1.37); c.stroke();
    c.save();c.rotate(-.56);oval(c,-52,-55,8,22,'#ffffff44');oval(c,-53,-60,4,13,'#ffffffaf');c.restore();
    oval(c,-64,-55,5,5,pearl);
    oval(c,0,-36,38,38,pearl);
    for (const y of [-48,-24]) {
      oval(c,0,y, y === -48 ? 17 : 20,16,navy); oval(c,0,y,8,7,pearl);
    }
    for (const side of [-1,1]) {
      const blink=t%3.6>3.44;
      oval(c,side*35,23,11,blink ? 3 : 16,mint);
      if(!blink&&r>38){oval(c,side*35,24,7,11,navy);oval(c,side*35-2,18,4,4,pearl)}
      oval(c,side*55,39,8,4,'#ffad85');
    }
    c.beginPath(); c.arc(0,34,13,.2,Math.PI-.2); c.stroke();
    // Keep the compass needle outside the brim, even in the smaller HUD sprite.
    const cheer=!reducedMotion.matches && t<cheerUntil && t>=cheerUntil-1.1 && r<100 ? Math.sin((cheerUntil-t)*Math.PI/1.1) : 0;
    c.save();c.translate(-16,-87);c.rotate(-.15);
    oval(c,0,0,55,30,'#084b3d');oval(c,-2,-4,51,27,'#159966');
    oval(c,-2,-31,7,4,'#edff96');oval(c,-12,10,65,9,'#075140');
    oval(c,-12,7,63,6,'#b4ea58');
    if(r>38){c.fillStyle=pearl;c.textAlign='center';c.font='900 23px Arial';c.fillText('BM',0,0)}
    c.restore();
    for(const side of [-1,1]){
      const point=heading!==null&&side*Math.sin(heading)>.36&&cheer===0;
      const hand=side*108,level=point?16-34*Math.cos(heading):36+Math.sin(t*3+side)*6-72*cheer;
      oval(c,hand,level+14,15,8,'#119465');oval(c,hand,level,19,19,'#b7d7cf');
      oval(c,hand,level-3,17,16,pearl);oval(c,hand-side*14,level,8,10,pearl);
      if(point){c.save();c.translate(hand,level);c.rotate(heading);oval(c,0,-17,7,16,pearl);c.restore()}
      if(r>38)for(let i=-1;i<=1;i++)oval(c,hand+i*10,level-14,6,9,pearl);
      if(cheer>0)sparkle(c,hand,level-28,12*cheer,'#fbe981');
    }
    if (state.pets.eighty.badge) {
      oval(c,65,-62,26,26,'#c77b27'); sparkle(c,65,-62,26,'#fff68e');
    }
    if (charge) {
      c.globalAlpha *= charge;
      c.lineWidth = 6; c.beginPath(); c.arc(0,0,105+charge*18,0,tau); c.stroke();
    }
    c.restore();
  }
  function petModel(c,t,spin,peak) {
    const dog = selected === 'dog';
    const scale = dog ? 406 : 506;
    const actor = {style:roster[selected], x:0,y:0,z:0, speed:0, time:t, preview:true,
      heading:.57 + .08*Math.sin(t*1.66) + spin, petted:action === 'Pet',
      leg:action === 'Pounce' ? 2 : 1, highFive:action === 'High five' ? peak : 0};
    // Use the live pet mesh without leaving preview geometry in the game's face buffer.
    const start = faces.length;
    let model;
    try {
      drawWarehousePet(actor,characterPart(actor));
      model = faces.slice(start);
    } finally { faces.length = start; }
    const depth = f => f.center[2]+.22*f.center[1]-(f.bias || 0);
    model.sort((a,b)=>depth(a)-depth(b));
    const jump = action === 'Treat' ? peak*40 : action === 'Pounce' ? peak*28 : 0;
    const k = scale*(1-.19*Math.abs(Math.sin(spin/2)));
    for (const face of model) {
      const [nx,ny,nz] = face.normal;
      if (nz+.22*ny<=0) continue;
      c.beginPath();
      for (const [x,y,z] of face.points) c.lineTo(260+x*k,324-jump-(y-z*.22)*k);
      c.closePath();
      c.strokeStyle = c.fillStyle = shade(face.color,0,.87+nz*.16+ny*.21+nx*.10,[0,0,0]);
      c.lineWidth = .9; c.stroke(); c.fill();
    }
    if (action === 'Treat') oval(c,467-85*peak,94+40*peak,17,12,'#ffd47a');
  }
  function draw(now) {
    lastDraw = now;
    const c = preview, t = reducedMotion.matches ? 0 : now*.001;
    const progress = Math.min(1,(now-actionStart)/1150);
    if (progress>=1 || reducedMotion.matches) action = '';
    const peak = Math.sin(progress*Math.PI), spin = action === 'Spin' ? tau*progress : 0;
    c.clearRect(0,0,560,392);
    oval(c,280,320,213,62,'#142920'); oval(c,280,313,212,60,'#5e826c');
    oval(c,280,313,206,55,'#365545'); oval(c,280,313,172,43,'#253f35');
    oval(c,280,322,selected === 'eighty' ? 94 : 120,23,'#081913a8');
    if (selected === 'eighty') {
      const orbit = action === 'Orbit' ? Math.sin(progress*tau) : 0;
      eight(c,280+orbit*124,164+Math.sin(t*2.8)*12+orbit*26,112,t,spin,action === 'Charge' ? peak : 0);
    } else petModel(c,t,spin,peak);
    for (let i=0;i<5;i++) sparkle(c,[80,131,427,490,460][i],[121,78,88,155,249][i],
      (i%2 ? 10 : 5)*(1+.25*Math.sin(t*3+i))*(action ? 1+peak : 1),roster[selected].color);
    if (action === 'Pet' || action === 'Polish') {
      c.font = 'bold 50px Segoe UI'; c.fillStyle = '#ff9190'; c.fillText('♥',357,105-peak*57);
    }
  }
  function tick(now) {
    if (!dialog.open || reducedMotion.matches) return;
    if (now-lastDraw >= 33) draw(now);
    raf = requestAnimationFrame(tick);
  }
  function startPreview() {
    cancelAnimationFrame(raf);
    action = '';
    if (!dialog.open) return;
    draw(performance.now());
    if (!reducedMotion.matches) raf = requestAnimationFrame(tick);
  }
  reducedMotion.addEventListener('change',startPreview);
  dialog.addEventListener('close',()=>cancelAnimationFrame(raf));
  function render(message) {
    const def = roster[selected], pet = state.pets[selected], score = pet.friendship;
    dialog.style.setProperty('--pet',def.color);
    for (const kind of kinds) {
      const tab = $(`[data-kind="${kind}"]`);
      tab.setAttribute('aria-pressed',kind === selected);
      tab.textContent = state.pets[kind].name;
    }
    input.value = pet.name;
    $('.pc-partner').hidden=selected!=='dog';
    const activeDog=state.kennel?.active||'mochi';
    $('.pc-title').textContent = selected==='dog'?dogs[activeDog][1]:def.title;
    if(selected==='dog'){
      const original=state.kennel?.rest.mochi||pet;
      const select=$('#pc-dog');
      select.replaceChildren(...Object.entries(dogs).map(([id,[name,title,need]])=>{
        const record=id===activeDog?pet:state.kennel?.rest[id];
        const locked=!record&&original.friendship<need;
        const option=new Option(`${record?.name||name} · ${locked?original.name+' bond '+need:title}`,id);
        option.disabled=locked;return option;
      }));
      select.value=activeDog;select.disabled=!!dogFetch||!!warehouseCharacters.find(a=>a.style.kind==='dog')?.petting;
    }
    $('.pc-total').textContent = `${score} / ${max}`;
    dialog.querySelectorAll('.pc-meter i').forEach((segment,i)=>segment.classList.toggle('filled',i < score));
    $('.pc-next').textContent = score < trickAt ? `${def.actions[3]} at ${trickAt} · Sun badge at ${badgeAt}` : score < badgeAt ?
      `New trick learned! Sun badge at ${badgeAt}.` : score < max ? `Sun badge unlocked · Best friends at ${max}` : 'Best friends · All tricks and gear unlocked';
    actions.forEach((el,i) => { el.textContent = def.actions[i]; el.disabled = i === 3 && score < trickAt; });
    $('.pc-gear').disabled = score < badgeAt;
    $('.pc-gear').textContent = pet.badge ? 'Remove sun badge' : 'Equip sun badge';
    $('.pc-helper').hidden = selected !== 'eighty';
    const visit=$('#pc-visit');
    visit.hidden=active&&currentMap!=='warehouse';
    visit.textContent='Visit '+pet.name+' in Pet Corner ↗';
    $('.pc-walk').hidden = selected === 'eighty';
    const animal = warehouseCharacters.find(a=>a.style.kind===selected);
    const reason = score<2 ? 'Unlock commands at 2 friendship.' : !active || ended ? 'Start a shift to give commands.' :
      reducedMotion.matches ? 'Walking commands require full motion.' : dogFetch?.dog===animal ? 'Wait for the ball to return.' : '';
    $('.pc-walk small').textContent = reason || 'This shift only. Stay nearby on the same floor. Pets wait at stairs and blocked aisles.';
    for(const button of dialog.querySelectorAll('[data-command]')){
      button.disabled=!!reason||!animal;
      button.setAttribute('aria-pressed',animal?.command?.mode===button.dataset.command);
    }
    $('.pc-helper button').textContent = `${state.equipped ? 'Unequip' : 'Equip'} ${pet.name}`;
    $('.pc-toggle input').checked = state.assist;
    $('.pc-tip').textContent = def.tip;
    status.textContent = message || 'Try different actions in a row for +2 friendship instead of +1.';
    $('.pc-warning').textContent = warning;
    $('.pc-warning').hidden = !warning;
    if (dialog.open) draw(performance.now());
  }
  const taken=name=>kinds.some(kind=>kind!==selected&&state.pets[kind].name.toLowerCase()===name.toLowerCase())||
    Object.values(state.kennel?.rest||{}).some(p=>p.name.toLowerCase()===name.toLowerCase());
  $('#pc-dog').onchange=event=>{
    const select=event.target,id=select.value;
    if(select.disabled||selected!=='dog'||!Object.hasOwn(dogs,id)||select.selectedOptions[0].disabled)return;
    const k=state.kennel??={active:'mochi',rest:{}};
    if(id===k.active)return;
    k.rest[k.active]=state.pets.dog;
    let name=dogs[id][0],suffix=2;
    while(taken(name))name=dogs[id][0]+' '+suffix++;
    state.pets.dog=k.rest[id]||{name,friendship:0,last:'',badge:false};
    delete k.rest[id];k.active=id;action='';
    const job=warehouseCharacters.find(a=>a.style.kind==='dog')?.command;
    if(job){job.mode='stay';job.path=[];job.pose.speed=0}
    persist();render(state.pets.dog.name+' is on duty. Each dog keeps its own friendship.');
  };
  $('form').onsubmit = event => {
    event.preventDefault();
    const name = input.value.trim().replace(/ +/g,' ');
    if (!validName(name)) { status.textContent = 'Use 1–14 letters or numbers. Spaces, hyphens and apostrophes are fine.'; input.focus(); return; }
    if (taken(name)) {
      status.textContent = 'Another companion already has this name.'; return;
    }
    state.pets[selected].name = name;
    persist(); render(`New name: ${name}.`);
  };
  actions.forEach((el,i) => el.onclick = () => {
    const def = roster[selected], pet = state.pets[selected];
    action = def.actions[i]; actionStart = performance.now();
    const change = bond(selected,action);
    playEffect(selected === 'eighty' ? 'switch' : `pet-${selected}`);
    render(`${pet.name} ${def.replies[i]} ${change ? `+${change} friendship` : 'Best friends!'}`);
  });
  $('.pc-gear').onclick = () => {
    const pet = state.pets[selected];
    pet.badge = !pet.badge;
    persist(); render(pet.badge ? 'Sun badge equipped.' : 'Sun badge removed.');
  };
  $('.pc-helper button').onclick = () => {
    state.equipped = !state.equipped;
    persist(); render(`${state.pets.eighty.name} ${state.equipped ? 'will join you on shift.' : 'will stay here.'}`);
  };
  $('.pc-toggle input').onchange = event => {
    state.assist = event.target.checked;
    persist(); render(state.assist ? 'Compass on when equipped.' : 'Compass off. Your helper can still join you.');
  };
  launcher.onclick = () => { render(); dialog.showModal(); dialog.scrollTop = 0; startPreview(); };
  $('#pc-visit').onclick = () => {
    cancelAnimationFrame(raf);
    visitCorner(selected,()=>{render();startPreview()});
  };
  $('header button').onclick = () => dialog.close();
  $('.pc-roster').onclick = event => {
    const kind = event.target.closest('button')?.dataset.kind;
    if (kind) { selected = kind; action = ''; render(); }
  };
  // Paths live on this shift's actor, never in the player save. Avoid rebuilding a graph every frame.
  function command(kind,mode){
    const animal=warehouseCharacters.find(a=>a.style.kind===kind);
    if(!animal||!active||ended||reducedMotion.matches||dogFetch?.dog===animal||state.pets[kind].friendship<2)return;
    const pose=characterPose(animal,characterTime);
    animal.command={mode,pose:{...pose,petted:false,speed:0,leg:-1},last:characterTime,next:0,path:[]};
    previousPaint='';
  }
  $('.pc-walk').onclick=e=>{
    if(!e.target.dataset.command)return;
    command(selected,e.target.dataset.command);
    render(state.pets[selected].name+' · '+e.target.textContent+' on resume.');
  };
  function route(pose,goal){
    const start=[pose.x,pose.z];
    const clear=(a,b)=>characterRouteClear(a,b,pose.y,pose.style);
    if(clear(start,goal))return [goal];
    // Bounded local detour search, with exact segment checks against the warehouse solids.
    const queue=[{point:start,parent:null,i:0,j:0}],seen=new Set([0]);
    for(let k=0;k<queue.length&&k<350;k++){
      const node=queue[k];
      if(Math.hypot(node.point[0]-goal[0],node.point[1]-goal[1])<1.4&&clear(node.point,goal)){
        const path=[goal];
        for(let step=node;step.parent;step=step.parent)path.push(step.point);
        return path.reverse();
      }
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const i=node.i+dx,j=node.j+dz,id=i*1024+j;
        if(seen.has(id))continue;
        const point=[pose.x+i*.55,pose.z+j*.55];
        if(!clear(node.point,point))continue;
        seen.add(id);queue.push({point,parent:node,i,j});
      }
    }
    return [];
  }
  function walk(animal){
    const job=animal.command,p=job.pose,dt=Math.min(.1,Math.max(0,characterTime-job.last));
    job.last=characterTime;p.speed=0;p.time=characterTime;p.leg=job.mode==='rest'?0:-1;
    if(!dt||animal.petting||dogFetch?.dog===animal||job.mode==='stay'||job.mode==='rest')return;
    const distance=Math.hypot(player.x-p.x,player.z-p.z);
    if(player.y!==p.y||distance>12||distance<1.25){
      job.path=[];job.next=0;
      if(distance<1.25&&player.y===p.y&&job.mode==='come')job.mode='stay';
      return;
    }
    if(characterTime>=job.next){
      job.path=route(p,[player.x,player.z]);job.next=characterTime+.8;
    }
    const point=job.path[0];if(!point)return;
    const dx=point[0]-p.x,dz=point[1]-p.z,length=Math.hypot(dx,dz);
    if(length<.001){job.path.shift();return}
    const step=Math.min(length,dt*(distance>3?2.65:1.5));
    const turn=Math.atan2(dx,dz)-p.heading;
    p.heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*16));
    p.x+=dx*step/length;p.z+=dz*step/length;p.speed=step/dt;
    if(step===length)job.path.shift();
  }
  function destination() {
    if (!state.assist || readingFirstOrder() || dispatchScan) return null;
    let goal = coaching?.target || firstTimedDestination()?.station;
    if (!goal && ((freePlay && !contract) || shiftGear.scanner === 2)) {
      const id = missing()[0];
      goal = stations.find(s=>s.type === 'stock' && s.id === id);
    }
    if (goal && currentMap === 'mezzanine' && upperFloor() !== ((goal.floor || 0) >= mezzanine.floor/2)) {
      return {x:(mezzanine.left+mezzanine.right)/2,z:upperFloor() ? mezzanine.landing : mezzanine.foot};
    }
    return goal;
  }
  // Cache layout between HUD resizes. Never cover a control on a short touch display.
  const hud = [...document.querySelectorAll('#view > :not(canvas,.grain,.waypoint)')];
  const waypoint = document.getElementById('waypoint');
  let layout;
  const resize = new ResizeObserver(()=>{
    layout = null;
    if (state.equipped && active) previousPaint = '';
  });
  for (const node of [canvas,...hud]) resize.observe(node);
  function helperSlot() {
    if (!layout) {
      const screen = canvas.getBoundingClientRect();
      const radius = Math.min(screen.height*.039,screen.width*.05);
      const blocks = hud.map(node=>node.getBoundingClientRect()).filter(box=>box.width && box.height);
      const slots = [];
      for (const scale of [1,.78]) for (const y of [.51,.45,.58,.39,.63,.33,.69,.76,.92]) for (const x of [.2,.12,.81,.88]) {
        const clearance = radius*scale*1.9+screen.height*.008+1;
        const px = screen.left+screen.width*x, py = screen.top+screen.height*y;
        if (px-clearance<screen.left || px+clearance>screen.right || py+clearance>screen.bottom) continue;
        const hits = box => box.left < px+clearance && box.right > px-clearance && box.top < py+clearance && box.bottom > py-clearance;
        if (!blocks.some(hits)) slots.push({x,y,hits,scale});
      }
      layout = slots;
    }
    if (waypoint.hidden) return layout[0];
    const marker = waypoint.getBoundingClientRect();
    return layout.find(slot=>!slot.hits(marker));
  }
  function drawHelper(camera) {
    if (!state.equipped || !active || ended || !camera || openReference || readingFirstOrder()) return;
    const slot = helperSlot();
    if (!slot) return;
    // A camera-relative art surface uses the same clipping and paint cadence as warehouse decor.
    // It is not a station, actor, collision object, input target or second animation loop.
    const {cy,sy,cp,sp} = camera;
    const t = reducedMotion.matches ? 0 : characterTime;
    const goal = destination();
    const compass = goal ? Math.atan2(goal.x-player.x,goal.z-player.z)-player.yaw : null;
    const depth = .32, unit = depth / cameraFocalLength(camera);
    const lateral = width*(slot.x-.5)*unit, lift = height*(.5-slot.y+.008*Math.sin(t*2.7))*unit;
    const radius = Math.min(height*.039,width*.05)*slot.scale, r = radius*unit;
    const forward = depth*cp-lift*sp;
    const x = camera.x+sy*forward+cy*lateral, y = camera.y+sp*depth+cp*lift, z = camera.z+cy*forward-sy*lateral;
    surface([[x-r,y-r,z],[x+r,y-r,z],[x+r,y+r,z],[x-r,y+r,z]],'#182434',[-sy*cp,-sp,-cy*cp],{
      companion:'eighty',compass,
      art:([u,v,w],focal)=>{
        const px = width/2+u*focal/w, py = height/2-v*focal/w;
        eight(ctx,px,py,radius,t,0,0,compass);
        if (compass === null) return;
        ctx.save(); ctx.translate(px,py); ctx.rotate(compass); ctx.scale(radius,radius);
        ctx.beginPath(); ctx.moveTo(0,-1.83); ctx.lineTo(.48,-1.14); ctx.lineTo(0,-1.26); ctx.lineTo(-.48,-1.14); ctx.closePath();
        ctx.lineWidth = .14; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0c1918'; ctx.stroke();
        ctx.fillStyle = '#d7f479'; ctx.fill(); ctx.restore();
      }
    });
  }
  window.BMCompanions = Object.freeze({
    badge:kind=>state.pets[kind]?.badge, name:kind=>state.pets[kind]?.name,
    dog:()=>state.kennel?.active||'mochi',
    highFiveReady:()=>state.pets.dog.friendship>=trickAt,
    friendship:kind=>({score:state.pets[kind].friendship,max}),
    celebrate(){if(state.equipped&&!reducedMotion.matches)cheerUntil=characterTime+1.1},
    drawHelper,bond,command,walk
  });
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  };
})();
