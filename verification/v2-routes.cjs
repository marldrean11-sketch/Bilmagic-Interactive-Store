// Trace a continuous walk from spawn through each map, including both levels.
// The planner reads collision boxes; only the real movement routine advances position.
const {chromium}=require('playwright-core'), assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage(), errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:4291/bilmagic-pack-and-ship.html?mode=free');await p.click('#clock-in');
  for(const map of ['warehouse','cross-dock','power-annex','mezzanine']){
   const r=await p.evaluate(key=>{
    freePlayMap=key;resetShift(true,false,true);
    const grid=.125, {left,right,foot,landing,floor}=mezzanine;
    function heightAt(x,z,from){
     if(x<bounds.left||z<bounds.near||x>bounds.right||z>bounds.far)return null;
     let y=0;
     if(key==='mezzanine'){
      if(z>=landing&&from>=floor/2)y=floor;
      else if(z>=foot&&z<landing&&x>=left+.19&&x<=right-.19)y=floor*(z-foot)/(landing-foot);
      if(Math.abs(y-from)>.2)return null;
     }
     if(solids.some(s=>s.t>y+.04&&s.b<y+1.72&&x>s.l-.26&&x<s.r+.26&&z>s.n-.26&&z<s.f+.26))return null;
     return y;
    }
    function path(s){
     const queue=[{x:player.x,z:player.z,y:player.y}], seen=new Set();
     const side=s.type==='stock'?Math.sign(s.x-s.rackX):0;
     const x0=s.x+side*1.05,z0=s.z+(s.type==='pool'?1.15:side?0:-1.15);
     for(let i=0;i<queue.length;i++){
      const node=queue[i],{x,y,z}=node;
      if(Math.abs(y-(s.floor||0))<.1&&Math.hypot(x-x0,z-z0)<.33){
       const way=[];let prev;
       for(let n=node;n.parent;n=n.parent){if(n.dir!==prev)way.push(n);prev=n.dir}
       return way.reverse();
      }
      for(const [dir,dx,dz] of [[0,1,0],[1,-1,0],[2,0,1],[3,0,-1]]){
       const a=x+dx*grid,c=z+dz*grid,code=Math.round(a/grid)+256*Math.round(c/grid)+(y>floor/2?60000:0);
       if(seen.has(code))continue;
       const h=heightAt(a,c,y);if(h===null)continue;
       seen.add(code);queue.push({x:a,z:c,y:h,parent:node,dir});
      }
     }
     throw Error('No clear approach '+key+' '+s.name+' '+[x0,z0]);
    }
    let steps=0,top=0;
    function advance(){
     const {x,z}=player;move(1/120);steps++;top=Math.max(top,player.y);
     if(walkBlocked(player.x,player.z)||Math.hypot(player.x-x,player.z-z)>.031)throw Error('Illegal step');
    }
    function walk({x,z}){
     player.yaw=Math.atan2(x-player.x,z-player.z);keys.add('KeyW');
     for(let i=0;i<1100;i++){
      const braking=Math.hypot(movingX,movingZ)/23;
      if(Math.hypot(x-player.x,z-player.z)<braking+.005)break;
      advance();
     }
     keys.delete('KeyW');for(let i=0;i<36;i++)advance();
     if(Math.hypot(x-player.x,z-player.z)>.06)throw Error('Stuck '+[player.x,player.z,x,z]);
    }
    const visited=[];
    for(const type of ['terminal','stock','supply','bench','breaker','dock','pool'])for(const s of stations.filter(s=>s.type===type)){
     for(const node of path(s))walk(node);
     player.yaw=Math.atan2(s.x-player.x,s.z-player.z);
     player.pitch=clamp(Math.atan2(s.y-eyeHeight(),Math.hypot(s.x-player.x,s.z-player.z)),-.7,.7);
     if(type==='breaker')outage=true;
     if(type==='supply')ticket={special:s.id.startsWith('gift')?'gift':s.id==='divider'?'fragile':null};
     if(findTarget()!==s)throw Error(key+' '+s.name+' targeting '+findTarget()?.name+' at '+[player.x,player.y,player.z]);
     ticket=null;outage=false;visited.push(type);
    }
    return {count:visited.length,stock:visited.filter(t=>t==='stock').length,steps,top,finish:player.y};
   },map);
   assert(r.stock>0&&r.steps>100);assert.equal(r.finish,0);if(map==='mezzanine')assert.equal(r.top,2.85);console.log(map,r);
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
