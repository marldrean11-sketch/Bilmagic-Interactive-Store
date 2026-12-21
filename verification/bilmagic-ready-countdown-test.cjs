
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
await c("Page.navigate",{url:after+"/seed"});await ready('document.title==="Storage fixture"');
await r('localStorage.setItem('+JSON.stringify(career)+','+JSON.stringify(JSON.stringify(saved))+');localStorage.setItem("bill-magic-map-v1","warehouse");localStorage.setItem("bill-magic-fps-limit-v1","30");');

await c("Page.navigate",{url:after+play});
await ready('typeof readingFirstOrder==="function"&&!active');
const checkSaved=async()=>assert.deepEqual(await r('JSON.parse(localStorage.getItem(careerKey))'),saved);
await checkSaved();
await click("#start");await click("#clock-in");
await ready('active&&careerRun()&&target?.type==="terminal"');
assert.deepEqual(await r("shiftGear"),saved.gear);
const initial=await r("remaining");
assert.equal(await r('byId("time-label").textContent'),"Starts after ticket");
await wait(420);assert.equal(await r("remaining"),initial);
await press("KeyE","e");
await ready('printedReceipt&&receiptReady()');
assert.equal(await r("remaining"),initial);
await press("KeyE","e");
await ready('typeof shiftReady==="number"&&!takingReceipt');
assert.equal(await r('byId("time").textContent'),"Ready · 5");
assert.equal(await r('byId("time-label").textContent'),"Read your ticket");
assert.ok(await r('byId("items").children.length>0'));
const beforeMotion=await r("({...player})");
await key("keyDown","KeyW","w");await wait(330);await key("keyUp","KeyW","w");
assert.deepEqual(await r("({...player})"),beforeMotion);
const bin=await r("ticket.items[0]");
const stockAim="(()=>{const index="+JSON.stringify(bin)+";const s=stations.find(entry=>entry.type==='stock'&&entry.id===index);const side=Math.sign(s.x-s.rackX);Object.assign(player,{x:s.x+side*1.1,z:s.z,y:s.floor||0,yaw:-side*Math.PI/2,pitch:0});return findTarget()?.id;})()";
assert.equal(await r(stockAim),bin);
await press("KeyE","e");assert.equal(await r("cargo.length"),0);
await click("#pause");
const paused=await r("shiftReady");
await wait(560);
assert.equal(await r("shiftReady"),paused);
assert.equal(await r("remaining"),initial);
assert.equal(await r('Object.values(recapTimes).reduce((a,b)=>a+b,0)'),0);
await click("#pause-dialog [data-close]");
await ready('shiftReady===null&&remaining<'+initial);
assert.equal(await r('byId("time-label").textContent'),"Time left");
assert.equal(await r('byId("screen-time").textContent'),await r('byId("time").textContent'));
assert.equal(await r(stockAim),bin);
await press("KeyE","e");assert.equal(await r("cargo[0].id"),bin);
await checkSaved();
await c("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
await c("Emulation.setTouchEmulationEnabled",{enabled:true,maxTouchPoints:2});
await c("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
await c("Page.reload");
await ready('typeof readingFirstOrder==="function"&&innerWidth===390&&!active');
await click("#start");await click("#clock-in");
await ready('target?.type==="terminal"');
const touch=async selector=>{
 const [x,y]=await r('(()=>{const el=document.querySelector('+JSON.stringify(selector)+');const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];})()');
 await c("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
 await c("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
};
await touch("#touch-use");await ready('printedReceipt&&receiptReady()');
await touch("#touch-use");await ready('typeof shiftReady==="number"&&openReference==="ticket"');
assert.equal(await r('byId("screen-time").textContent'),"Ready · 5");
assert.equal(await r('byId("items").children.length>0&&getComputedStyle(byId("ticket-panel")).display!=="none"'),true);
assert.equal(await r('document.documentElement.scrollWidth'),390);
await ready('shiftReady===null');
assert.equal(await r('openReference'),"ticket","Players can keep the ticket open after the shift starts");
await checkSaved();
assert.deepEqual(await r("shiftGear"),saved.gear);
await c("Page.navigate",{url:after+classic});
await ready('location.pathname==="/bilmagic-classic.html"&&Boolean(document.querySelector("#save-data-dialog"))');
assert.deepEqual(JSON.parse(await r('localStorage.getItem('+JSON.stringify(career)+')')),saved);
assert.deepEqual(errors,[]);
console.log("Clock held through printing, receipt animation and Ready, pause freezes Ready, no movement or picks during Ready, mobile reduced motion, drawer and existing save verified.");
ws.close();

})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{browser.kill();process.exit(process.exitCode||0);});
