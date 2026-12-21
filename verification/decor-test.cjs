const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8')
const html=read('bilmagic-pack-and-ship.html')
function chunk(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a)
 assert(a>=0&&b>a,start)
 return html.slice(a,b)
}
// Real mesh builders with inert inventory data.
const window={}
Function('window',read('bilmagic-media/showroom.js').split('window.BMViews=')[0])(window)
const scene=Function('window',`
 const faces=[],solids=[],stations=[],fixtures=[],products=new Proxy({},{get:()=>({name:'stock',color:'#ffffff'})})
 ${chunk('const supplies =','const specialOrders=')}
 ${chunk('const warehouseMaps=', 'const mapPreferenceKey')}
 let currentMap
 const player={y:0}
 ${html.match(/const bounds = [^;]+;/)[0]}
 ${html.match(/const upperFloor=[^;]+;/)[0]}
 ${chunk('function walkingFloor(', 'function walkBlocked(')}
 const geometry=window.BMGeometry({faces,solids,fixtures,stations,products,supplies,warehouseMaps,inAnnexWing,annexEastStock,annexWall,mezzanine})
 return {faces,solids,stations,...geometry,warehouseMaps,warehouseRoutes,workerRoutes,
 floor(x,z,y){player.y=y;return walkingFloor(x,z)},
 setup(key){currentMap=key;faces.length=solids.length=stations.length=fixtures.length=0;geometry.build(key)}}
`)(window)
Function('window',read('bilmagic-media/decor.js'))(window)
const {faces,solids,stations}=scene
let trace=[]
const ctx=new Proxy({canvas:{width:960,height:540}}, {get:(o,k)=>o[k]??((...args)=>{
 assert(args.every(v=>typeof v!=='number'||Number.isFinite(v)),k)
 trace.push([k,...args])
 if(k.includes('Gradient'))return {addColorStop(...stop){trace.push(stop)}}
})})
const decor=window.BMDecor({...scene,ctx})
const signs={warehouse:['BILMAGIC','CHAMPIONS','PRO CUES'],'cross-dock':['FREIGHT','CUE SHAFTS','BILMAGIC'],'power-annex':['AC','BILMAGIC'],mezzanine:['GIFT DISPATCH']}
for(const [key,labels] of Object.entries(signs)){
 scene.setup(key)
 const base=faces.length,original=solids.slice()
 decor.build(key)
 const added=solids.slice(original.length),count=faces.length,fixed=JSON.stringify(faces.slice(base))
 assert(added.length&&count-base>100&&count-base<2400)
 for(const label of labels)assert(fixed.includes(label),label)
 assert.equal(fixed.includes('GIFT DISPATCH'),key==='mezzanine')
 for(const s of added){
  assert(s.l<s.r&&s.n<s.f&&s.b<s.t)
  for(const p of original)assert(!(s.l<p.r&&s.r>p.l&&s.n<p.f&&s.f>p.n&&s.b<p.t&&s.t>p.b),JSON.stringify([key,s,p]))
 }
 function clear(x,z,r=.36,y=0){
  for(const s of added)assert(!(s.t>y&&s.b<y+1.75&&x>s.l-r&&x<s.r+r&&z>s.n-r&&z<s.f+r),JSON.stringify([key,x,z,s]))
 }
 const {x,z}=scene.warehouseMaps[key].spawn
 clear(x,z)
 for(const s of stations)clear(s.x,s.z,.35,s.floor||0)
 // Flood both levels with the game's step height and collision rules.
 const queue=[[Math.round(x*4),Math.round(z*4),0]],seen=new Set()
 for(const [a,b,y] of queue){
  for(const [u,v] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){
   const h=scene.floor(u/4,v/4,y)
   if(h===null)continue
   const id=u+100*v+(h>1.4?10000:0)
   if(!seen.has(id)){seen.add(id);queue.push([u,v,h])}
  }
 }
 for(const s of stations)assert(queue.some(([a,b,h])=>Math.abs(h-(s.floor||0))<.1&&
   Math.hypot(a/4-s.x,b/4-s.z)<Math.min(1.15,s.range)),JSON.stringify([key,s,queue.length,s.id]))
 scene.warehouseRoutes[key].forEach((route,i)=>{
  const pts=i===2?scene.workerRoutes[key]:route.concat([route[0]])
  for(let j=1;j<pts.length;j++)for(let k=0;k<=100;k++){
   const [x,z]=pts[j].map((v,d)=>v+(pts[j-1][d]-v)*k/100)
   clear(x,z,[.31,.24,.36,.36][i],key==='mezzanine'&&i===3?2.85:0)
  }
 })
 if(key==='mezzanine')for(let z=6;z<13;z+=.1)for(let x=6.36;x<8.6;x+=.1)clear(x,z)
 const before=JSON.stringify(solids)
 function frame(t,options={}){
  faces.length=count;trace=[]
  decor.animate(key,t,{lights:true,globe:true,train:true,theme:'morning',event:'none',...options})
  assert.equal(JSON.stringify(solids),before)
  assert(faces.length-count<150)
  for(const f of faces.slice(base)){
   assert([...f.center,...f.normal,f.radius,f.bias||0,...f.points.flat()].every(Number.isFinite))
   if(f.art)f.art([0,0,4],550)
  }
  assert.equal(JSON.stringify(faces.slice(base,count)),fixed)
  return JSON.stringify([faces.slice(count),trace])
 }
 const earlier=frame(0)
 const first=frame(1)
 assert(first!==earlier,key)
 assert(first===frame(1),'same timestamp must not advance the scene')
 for(const theme of ['rain','night','sunset','midnight','afternoon'])assert(first!==frame(1,{theme}),theme)
 for(const event of ['halloween','newyear','anniversary','promo'])assert(first!==frame(1,{event}),event)
 if(key==='mezzanine'){
  for(const k of ['lights','globe']){
   const lit=frame(3)
   assert(lit!==frame(3,{[k]:false}),k)
  }
  const mesh=()=>JSON.stringify(faces.slice(count).map(f=>f.center))
  const parked=mesh()
  frame(4,{train:false})
  assert.equal(mesh(),parked)
  frame(5)
  assert(mesh()!==parked)
 }
 if(key==='power-annex'){
  frame(4,{dark:true})
  assert(!faces.slice(count).some(f=>f.color==='#42ffed'))
  frame(4.1)
  assert(!faces.slice(count).some(f=>f.color==='#42ffed'))
  frame(5)
  assert(faces.slice(count).some(f=>f.color==='#42ffed'))
 }
 frame(3,{low:true})
 console.log(key,count-base,'static faces,',added.length,'solids')
}
