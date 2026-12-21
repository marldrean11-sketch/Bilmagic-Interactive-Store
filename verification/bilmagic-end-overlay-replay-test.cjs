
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
await ready('typeof drawWarehouseCharacters==="function" && Boolean(document.querySelector("#save-data-dialog"))');


await c("Page.navigate",{url:after+"/"});
await ready('document.querySelector("#warehouse-live")?.width>0 && Boolean(document.querySelector("#start-training-link"))');
assert.match(await r('document.querySelector(".hero .lede").textContent'),/billiards gear/);
assert.ok(await r('document.querySelector(".hero .lede").getBoundingClientRect().bottom < document.querySelector("#start-training-link").getBoundingClientRect().top'));
assert.ok(await r('document.querySelector("#warehouse-live").getBoundingClientRect().width===document.documentElement.clientWidth'));
assert.equal(await r('document.querySelector("#jump-to-trailer").getAttribute("href")'),"#gameplay-trailer");
assert.equal(await r('document.querySelector("video").paused'),true);
assert.equal(await r('document.querySelector("#trailer-end").hidden'),true);
await r('document.querySelector("#jump-to-trailer").focus()');
await c("Input.dispatchKeyEvent",{type:"keyDown",code:"Enter",key:"Enter",windowsVirtualKeyCode:13,text:"\r"});
await c("Input.dispatchKeyEvent",{type:"keyUp",code:"Enter",key:"Enter",windowsVirtualKeyCode:13});
await ready('location.hash==="#gameplay-trailer"&&document.querySelector("#gameplay-trailer").getBoundingClientRect().top>=0&&document.querySelector("#gameplay-trailer").getBoundingClientRect().top<40');
await ready('document.querySelector("video").currentTime>.4');
assert.equal(await r('document.querySelector("#trailer-end").hidden'),true);
await r('(()=>{const video=document.querySelector("video");video.currentTime=video.duration-.6;})()');
await ready('document.querySelector("video").ended&&!document.querySelector("#trailer-end").hidden');
assert.equal(await r('document.querySelector("#trailer-end-training-link").getAttribute("href")'),"bilmagic-pack-and-ship.html?mode=training");
assert.ok(await r('(()=>{const video=document.querySelector("video").getBoundingClientRect(),cta=document.querySelector("#trailer-end-training-link").getBoundingClientRect();return cta.top>video.top&&cta.bottom<video.bottom&&cta.left>video.left&&cta.right<video.right;})()'));
assert.equal(await r('document.querySelector("#trailer-end-training-link").nextElementSibling.id'),"replay-trailer");
await r('document.querySelector("#replay-trailer").focus()');
await c("Input.dispatchKeyEvent",{type:"keyDown",code:"Enter",key:"Enter",windowsVirtualKeyCode:13,text:"\r"});
await c("Input.dispatchKeyEvent",{type:"keyUp",code:"Enter",key:"Enter",windowsVirtualKeyCode:13});
await ready('!document.querySelector("video").paused&&document.querySelector("video").currentTime<3&&document.querySelector("video").currentTime>.05&&document.querySelector("#trailer-end").hidden');

const metadata=await r('(()=>{const v=document.querySelector("video");return {duration:v.duration,w:v.videoWidth,h:v.videoHeight,decodedAudio:v.webkitAudioDecodedByteCount};})()');
assert.ok(metadata.duration>19&&metadata.duration<20.3);
assert.deepEqual([metadata.w,metadata.h],[1024,576]);
assert.ok(metadata.decodedAudio>0);
assert.ok(await r('document.querySelector("#warehouse-live").height>0'));
const seek=async (time,label)=>{
 await r('(()=>{const video=document.querySelector("video");video.pause();video.currentTime='+time+';})()');
 await ready('(()=>{const video=document.querySelector("video");return !video.seeking&&Math.abs(video.currentTime-'+time+')<.05;})()');
 const frame=await r('(()=>{const video=document.querySelector("video");const still=document.createElement("canvas");still.width=video.videoWidth;still.height=video.videoHeight;still.getContext("2d").drawImage(video,0,0);return still.toDataURL("image/webp",.90);})()');
 fs.writeFileSync(path.join(os.tmpdir(),"bilmagic-new-preview-"+label+".webp"),Buffer.from(frame.split(",")[1],"base64"));
};
await seek(1.9,"aisle");
await seek(5.55,"pick");
await seek(8.56,"wrap");
await seek(10.10,"tape");
await seek(11.24,"label");
await seek(15.2,"carry");
await seek(17.18,"dispatch");
console.log(JSON.stringify(metadata));

await r('document.querySelector("video").pause()');
await r('document.querySelector("video").play=()=>Promise.reject(new DOMException("Test decode failure","NotSupportedError"))');
await click("#watch-trailer");
await ready('!document.querySelector("#trailer-status").hidden');
assert.match(await r('document.querySelector("#trailer-status").textContent'),/couldn’t play/);
assert.equal(await r('document.querySelector("#trailer-link-label").textContent'),"Open trailer file");
assert.match(await r('document.querySelector("#watch-trailer").getAttribute("href")'),/warehouse-trailer\.mp4\?v=third-person$/);
await r('document.querySelector("video").dispatchEvent(new Event("playing"))');
assert.equal(await r('document.querySelector("#trailer-status").hidden'),true);
await r('document.querySelector("video source").dispatchEvent(new Event("error"))');
assert.equal(await r('document.querySelector("#trailer-status").hidden'),false);
await c("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
await ready('innerWidth===390');
assert.equal(await r('document.documentElement.scrollWidth'),390);
assert.ok(await r('document.querySelector("#start-training-link").getBoundingClientRect().bottom < innerHeight'));
await c("Emulation.setDeviceMetricsOverride",{width:320,height:740,deviceScaleFactor:1,mobile:true});
await ready('innerWidth===320');
assert.equal(await r('document.documentElement.scrollWidth'),320);
assert.ok(await r('document.querySelector("#jump-to-trailer").getBoundingClientRect().bottom<innerHeight'));
await r('history.replaceState(null,"",location.pathname+location.search);scrollTo({top:0,behavior:"instant"})');
await c("Emulation.setTouchEmulationEnabled",{enabled:true,maxTouchPoints:2});
await r('delete document.querySelector("video").play;document.querySelector("video").load()');
const [x,y]=await r('(()=>{const b=document.querySelector("#jump-to-trailer").getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];})()');
await c("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
await c("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
await ready('location.hash==="#gameplay-trailer"&&document.querySelector("#gameplay-trailer").getBoundingClientRect().top>=0&&document.querySelector("#gameplay-trailer").getBoundingClientRect().top<40');
await ready('document.querySelector("video").currentTime>.4&&!document.querySelector("video").paused');
await r('(()=>{const video=document.querySelector("video");video.currentTime=video.duration-.6;})()');
await ready('document.querySelector("video").ended&&!document.querySelector("#trailer-end").hidden');
assert.equal(await r('document.querySelector("#trailer-end-training-link").getAttribute("href")'),"bilmagic-pack-and-ship.html?mode=training");
assert.ok(await r('(()=>{const video=document.querySelector("video").getBoundingClientRect(),cta=document.querySelector("#trailer-end-training-link").getBoundingClientRect();return cta.top>video.top&&cta.bottom<video.bottom&&cta.left>video.left&&cta.right<video.right;})()'));
assert.equal(await r('document.querySelector("#trailer-training-link").getAttribute("href")'),"bilmagic-pack-and-ship.html?mode=training");
assert.ok(await r('document.querySelector("#gameplay-trailer").getBoundingClientRect().bottom<document.querySelector("#trailer-training-link").getBoundingClientRect().top'));
await r('document.querySelector("#trailer-end-training-link").scrollIntoView({block:"center",behavior:"instant"})');
assert.ok(await r('Math.abs(document.querySelector("#replay-trailer").getBoundingClientRect().top-document.querySelector("#trailer-end-training-link").getBoundingClientRect().top)<2'));
const [rx,ry]=await r('(()=>{const b=document.querySelector("#replay-trailer").getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];})()');
await c("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:rx,y:ry}]});
await c("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
await ready('!document.querySelector("video").paused&&document.querySelector("video").currentTime>.05&&document.querySelector("video").currentTime<3&&document.querySelector("#trailer-end").hidden');
await r('(()=>{const video=document.querySelector("video");video.currentTime=video.duration-.6;})()');
await ready('document.querySelector("video").ended&&!document.querySelector("#trailer-end").hidden');
const [tx,ty]=await r('(()=>{const b=document.querySelector("#trailer-end-training-link").getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];})()');
await c("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:tx,y:ty}]});
await c("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
await ready('typeof training==="boolean" && training && active');
assert.deepEqual(await r('career'),saved);
assert.match(await r('byId("coach-step").textContent'),/Step 1 of 20/);
await click('.foot a[href="./"]');
await ready('location.pathname==="/"&&Boolean(document.querySelector("#start-game-link"))');
await click("#start-training-link");
await ready('typeof training==="boolean" && training && active');
assert.deepEqual(await r('career'),saved);
await click('.foot a[href="./"]');
await ready('location.pathname==="/"&&Boolean(document.querySelector("#start-game-link"))');
await click("#start-game-link");
await ready('location.pathname===' + JSON.stringify(play) + ' && typeof training==="boolean" && !training && !active');
assert.deepEqual(await r('career.gear'),saved.gear);
await click('.foot a[href="bilmagic-classic.html"]');
await ready('location.pathname==="/bilmagic-classic.html" && Boolean(document.querySelector("#save-data-dialog"))');
assert.deepEqual(JSON.parse(await r('localStorage.getItem('+JSON.stringify(career)+')')),saved);
assert.deepEqual(errors,[]);
console.log("Intro hero and trailer, playback failure recovery, mobile layout, Start Training, Start Game and Classic Packing verified with existing gear.");
ws.close();

})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{browser.kill();process.exit(process.exitCode||0);});
