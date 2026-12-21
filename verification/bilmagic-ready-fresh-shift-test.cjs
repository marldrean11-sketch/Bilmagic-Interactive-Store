
const {spawn}=require("node:child_process"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),{pathToFileURL}=require("node:url"),assert=require("node:assert/strict");
const browser=spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",["--headless=new","--disable-gpu","--disable-software-rasterizer","--in-process-gpu","--no-first-run","--remote-debugging-port=0","--user-data-dir="+fs.mkdtempSync(path.join(os.tmpdir(),"bill-magic-")),"about:blank"],{windowsHide:true});
browser.stderr.on("data",d=>{if(String(d).includes("FATAL"))console.error(String(d));});
setTimeout(()=>{browser.kill();console.error("Browser test timed out");process.exit(1);},105000).unref();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const port=await new Promise((ok,fail)=>{
  browser.stderr.on("data",d=>{const m=String(d).match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/);if(m)ok(m[1]);});
  browser.on("exit",code=>fail(Error("Chrome exited "+code)));
  setTimeout(()=>fail(Error("No debug port")),8000).unref();
});
console.log("Browser ready");
const [tab]=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
const ws=new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail;});
let id=0;const calls=new Map(), errors=[];
let intercept;
ws.onmessage=({data})=>{const p=JSON.parse(data);if(p.method==='Fetch.requestPaused'){void intercept(p.params).catch(error=>{if(error.code!==-32602)console.error(error);});return;}if(p.method==="Runtime.exceptionThrown")errors.push(p.params);if(!calls.has(p.id))return;const [ok,fail]=calls.get(p.id);calls.delete(p.id);p.error?fail(p.error):ok(p.result);};
const c=(method,params={})=>new Promise((ok,fail)=>{calls.set(++id,[ok,fail]);ws.send(JSON.stringify({id,method,params}));});
const r=async expression=>{const v=await c("Runtime.evaluate",{expression,returnByValue:true,userGesture:true});if(v.exceptionDetails)throw Error(v.exceptionDetails.exception?.description||v.exceptionDetails.text);return v.result.value;};
const key=(type,code,key=code)=>c("Input.dispatchKeyEvent",{type,code,key});
const press=async (code,k)=>{await key("keyDown",code,k);await key("keyUp",code,k);};
const shot=async name=>{const p=await c("Page.captureScreenshot",{format:"png"});fs.writeFileSync(path.join(os.tmpdir(),name),Buffer.from(p.data,"base64"));};
console.log("DevTools connected");

const before="https://bill-magic-pack-and-ship.vercel.app";
const after="https://bilmagic-pack-and-ship.vercel.app";
const career="bill-magic-career-v1";
const marker="bill-magic-domain-transfer-v1";
const classic="/bilmagic-classic.html";

const saveFiles={"/":"bilmagic-landing.html","/bilmagic-pack-and-ship.html":"bilmagic-pack-and-ship.html",[classic]:"bilmagic-classic.html","/bilmagic-save-transfer.js":"bilmagic-save-transfer.js","/bilmagic-media/warehouse.webp":"bilmagic-media/warehouse.webp","/bilmagic-media/trailer-poster.webp":"bilmagic-media/trailer-poster.webp","/bilmagic-media/warehouse-trailer.mp4":"bilmagic-media/warehouse-trailer.mp4"};
for(const asset of ['warehouse.js','showroom.js','decor.js','warehouse.css','mixer.js','bilmagic-icon.svg'])saveFiles['/bilmagic-media/'+asset]='bilmagic-media/'+asset;
intercept=async event=>{
  const pathName=new URL(event.request.url).pathname;
  const fixture=pathName==="/seed";
  const known=Boolean(saveFiles[pathName]);
  let body=Buffer.from(fixture?"<!doctype html><title>Storage fixture</title>":known?fs.readFileSync(saveFiles[pathName]):"Not found"),status=known||fixture?200:404;
  const mime=pathName.endsWith(".css")?"text/css":pathName.endsWith(".svg")?"image/svg+xml":pathName.endsWith(".js")?"text/javascript; charset=utf-8":pathName.endsWith(".webp")?"image/webp":pathName.endsWith(".mp4")?"video/mp4":"text/html; charset=utf-8";
  const headers=[{name:"Content-Type",value:mime},{name:"Accept-Ranges",value:"bytes"}];
  const range=Object.entries(event.request.headers).find(([key])=>key.toLowerCase()==="range")?.[1];
  const match=range?.match(/^bytes=(\d+)-(\d*)$/);
  if(match){
    const start=Number(match[1]),end=match[2]?Math.min(Number(match[2]),body.length-1):body.length-1;
    if(start<=end){headers.push({name:"Content-Range",value:"bytes "+start+"-"+end+"/"+body.length});body=body.subarray(start,end+1);status=206;}
  }
  headers.push({name:"Content-Length",value:String(body.length)});
  await c("Fetch.fulfillRequest",{requestId:event.requestId,responseCode:status,responseHeaders:headers,body:body.toString("base64")});
};
await c("Runtime.enable");await c("Page.enable");await c("Fetch.enable",{patterns:[{urlPattern:"https://*pack-and-ship.vercel.app/*"}]});
await c("Emulation.setDeviceMetricsOverride",{width:1360,height:900,deviceScaleFactor:1,mobile:false});
const ready=async condition=>{
 for(let i=0;i<70;i++) {try{if(await r(condition))return;}catch(error){if(!String(error).includes("context"))throw error;}await wait(70);}
 throw Error("Waiting for "+condition+" at "+await r("location.href"));
};








const play="/bilmagic-pack-and-ship.html";
const saved={credits:224,cleared:6,gear:{scanner:2,flashlight:1,tools:2}};
const click=selector=>r("document.querySelector("+JSON.stringify(selector)+").click()");
await c("Network.enable");await c("Network.setCacheDisabled",{cacheDisabled:true});

await c("Page.navigate",{url:after+"/"});
await ready('Boolean(document.querySelector("#start-training-link"))');
assert.equal(await r('localStorage.getItem('+JSON.stringify(career)+')'),null);
await click("#start-training-link");
await ready('typeof parcelStability==="function" && active && training');
await c("Emulation.setDeviceMetricsOverride",{width:390,height:812,deviceScaleFactor:1,mobile:true});
await ready('innerWidth===390');
assert.equal(await r('getComputedStyle(byId("coach")).visibility'),"visible");
await shot("bilmagic-playtest-training-start.png");
await c("Emulation.setDeviceMetricsOverride",{width:1360,height:900,deviceScaleFactor:1,mobile:false});
const aim=async(type,id="")=>{
 const located=await r('(()=>{const s=stations.find(s=>s.type==='+JSON.stringify(type)+'&&(!'+JSON.stringify(id)+'||s.id==='+JSON.stringify(id)+'));const side=s.type==="stock"?Math.sign(s.x-s.rackX):0;Object.assign(player,{x:s.x+side*1.1,y:s.floor||0,z:s.z-(side?0:1.14),yaw:side?-side*Math.PI/2:0,pitch:s.type==="supply"?Math.atan2(s.y-eyeHeight(),1.14):0});return {type:findTarget()?.id||findTarget()?.type,accessible:!walkBlocked(player.x,player.z)};})()');
 assert.equal(located.type,id||type);assert.equal(located.accessible,true,"Legal approach to "+(id||type));
};
const visit=async(type,id="")=>{await aim(type,id);await press("KeyE","e");};
const select=async id=>{
 const slot=await r('inventorySlots().findIndex(item=>'+(id?'item?.id==='+JSON.stringify(id):'item===null')+')');
 assert.ok(slot>=0,"Visible inventory slot for "+id);
 await click("#belt button:nth-child("+(slot+1)+")");
};
const takeTicket=async()=>{
 await visit("terminal");await ready("printedReceipt&&receiptReady()");
 await visit("terminal");await ready("ticket&&!takingReceipt");
};
const place=async(id)=>{
 await select(id);
 if(!await r("Boolean(toolPlacement(held))"))await press("KeyR","r");
 await visit("bench");
};
const wrap=async n=>{for(let i=0;i<n;i++){await select("wrap");await visit("bench");}};
const test=async expect=>{
 await click("#run-parcel-test");await ready("pack.testResult&&!parcelInspection.running");assert.equal(await r("pack.testResult.passed"),expect);
};
await takeTicket();
await visit("stock","chalk");await visit("stock","set");
for(const id of ["carton","wrap","sticker"])await visit("supply",id);
await select("carton");await visit("bench");
await place("chalk");await place("set");
await select(null);await visit("bench");
const premature=await r('({stock:pack.parts.map(p=>p.id),held:held?.id,guide:byId("coach-title").textContent,feedback:byId("notice").textContent,errors:accuracyErrors})');
console.log("Training if the player tries sealing too soon",premature);

assert.deepEqual(premature.stock,["chalk","set"]);
assert.equal(premature.held,undefined);
assert.match(premature.feedback,/bubble wrap.*before taping/i);
assert.equal(premature.errors,0);
await r(`(()=>{
 const product=pack.parts.find(item=>item.id==="set");
 const [x,,z]=cartonItemPoint(product);
 const dx=x-player.x,dz=z-player.z;
 player.yaw=Math.atan2(dx,dz);player.pitch=Math.atan2(tray.y+.08-eyeHeight(),Math.hypot(dx,dz));
})()`);
assert.equal(await r('aimedCartonItem()?.id'),"set");
assert.match(await r('targetAction(findTarget())'),/Take out.*ball set/i);
await press("KeyE","e");
assert.equal(await r('held?.id'),"set");
assert.equal(await r('pack.parts.length'),1);
await place("set");

await wrap(1);await select(null);await visit("bench");
await select("sticker");await visit("bench");await visit("bench");await visit("dock");
await test(false);await click("#return-test-parcel");await ready("!parcelInspection");
await visit("bench");await select(null);await visit("bench");assert.equal(await r("pack.sealed"),false);assert.match(await r('byId("notice").textContent'),/Add a divider or another sheet/);await visit("supply","divider");await place("divider");await select(null);await visit("bench");await visit("bench");await visit("dock");
await test(true);await click("#ship-tested-parcel");await ready('byId("result").open');assert.match(await r('byId("result-title").textContent'),/First parcel shipped/);
assert.equal(await r('career.cleared'),0);

assert.equal(await r('document.activeElement.id'),"start-timed-shift");
assert.equal(await r('byId("start-timed-shift").textContent'),"Start Timed Shift");
assert.equal(await r('byId("again").textContent'),"Shift loadout");
assert.match(await r('byId("report").textContent'),/print.*Order Terminal/);
assert.equal(await r('localStorage.getItem(careerKey)'),null);
await c("Input.dispatchKeyEvent",{type:"keyDown",code:"Enter",key:"Enter",windowsVirtualKeyCode:13,text:"\r"});
await c("Input.dispatchKeyEvent",{type:"keyUp",code:"Enter",key:"Enter",windowsVirtualKeyCode:13});
await ready('active&&!training&&!byId("result").open&&!byId("shop").open');

assert.equal(await r("shiftNumber"),1);
assert.deepEqual(await r("shiftGear"),{scanner:0,flashlight:0,tools:0});
assert.equal(await r("orders.length"),5);

assert.equal(await r('firstShiftWaypoint?.label'),"TERMINAL");
assert.match(await r('byId("first-shift-step").textContent'),/order terminal/i);

assert.equal(await r('byId("aim-stage").textContent'),"Print your first ticket");
assert.match(await r('byId("objective").textContent'),/Order Terminal.*press E/);
await ready('target?.type==="terminal"&&!byId("use").hidden');
await press("KeyE","e");
await ready('printedReceipt&&receiptReady()');
assert.equal(await r('byId("aim-stage").textContent'),"Take your first ticket");
await press("KeyE","e");
await ready("ticket&&!takingReceipt");
assert.equal(await r('ticket===orders[0]&&orderIndex===0'),true);
await ready('shiftReady===null&&byId("aim-stage").textContent==="Next bin"');

await r('Object.assign(player,{x:0,y:0,z:5.4,yaw:0,pitch:0})');

const beforeMove=await r("player.z");
await key("keyDown","KeyW","w");await wait(500);await key("keyUp","KeyW","w");
assert.ok(await r("player.z")>beforeMove+.34,"Keyboard movement carries the player through the aisle");

const special=process.env.BILMAGIC_PLAYTEST_SPECIAL;if(special){await r('(()=>{for(let i=0;i<10&&orders[2].special!=='+JSON.stringify(special)+';i++)orders=makeTimedOrders(1);})()');assert.equal(await r("orders[2].special"),special);}const stats=[];
for(let n=0;n<5;n++){
 if(n>0){await takeTicket();assert.equal(await r("shiftReady"),null,"Subsequent orders have no Ready countdown");}
 const entry=await r('({id:ticket.id,stock:ticket.items,special:ticket.special,cartons:cartonQuantity()})');
 console.log("Shift 1 order",n+1,entry);
 for(const id of entry.stock)await visit("stock",id);
 const neededWrap=await r("wrapNeeded()");
 for(let i=0;i<neededWrap;i++)await visit("supply","wrap");
 const label=await r("labelSupply()");
 for(let i=0;i<entry.cartons;i++){
   await visit("supply","carton");
   await visit("supply",label);
 }
 if(entry.special==="fragile")await visit("supply","divider");
 if(entry.special==="gift")await visit("supply","gift-note");
 for(let i=0;i<entry.cartons;i++){
   const recipe=await r("cartonRecipe()");
   await select("carton");await visit("bench");
   for(const id of recipe)await place(id);
   if(entry.special==="gift"){await select("gift-note");await visit("bench");}
   await wrap(await r('pack.parts.filter(p=>products[p.id]?.fragile&&!p.wrapped).length'));
   await select(null);await visit("bench");
   assert.equal(await r('pack.sealed'),true);
   await select(label);await visit("bench");await visit("bench");
 }
 for(let i=0;i<entry.cartons;i++){
   await select("parcel");await visit("dock");
   if(await r('byId("parcel-test-dialog").open'))await click("#ship-tested-parcel");
   await ready('!parcelHandoff || performance.now()>=parcelHandoff.startedAt+parcelHandoffTime');
 }
 assert.equal(await r('orderIndex'),n+1);
 stats.push(await r('({time:Math.round(remaining),credits:career.credits,errors:accuracyErrors})'));
}
await ready('byId("result").open');assert.equal(await r('byId("result-title").textContent'),"Quota met");
assert.equal(await r("career.cleared"),1);
console.log("Completed shift",stats);

assert.equal(await r('byId("training-next").hidden'),true);
await click("#again");await ready('byId("shop").open');
const available=await r("career.credits");
await click('#shop-items button[data-gear="scanner"]');
await ready('career.gear.scanner===1');
assert.equal(await r("career.credits"),available-55);
await c("Page.reload");
await ready('typeof career==="object" && career.cleared===1 && career.gear.scanner===1');
assert.equal(await r("career.credits"),available-55);
await c("Page.navigate",{url:after+classic});
await ready('location.pathname==="/bilmagic-classic.html" && Boolean(document.querySelector("#save-data-dialog"))');
const progressed=JSON.parse(await r('localStorage.getItem('+JSON.stringify(career)+')'));
assert.deepEqual(progressed,{credits:available-55,cleared:1,gear:{scanner:1,flashlight:0,tools:0}});

assert.deepEqual(errors,[]);
ws.close();

})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{browser.kill();process.exit(process.exitCode||0);});
