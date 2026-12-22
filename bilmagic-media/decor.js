// Shared world-space props. The host owns the face and obstacle arrays.
'use strict'
window.BMDecor = ({box,plate,surface,stripe,ctx,solids}) => {
  const {sin,cos,PI}=Math, tau=2*PI
  const gold='#ffcc64',cream='#fff7d8',cyan='#42ffed',violet='#aa68ff',red='#eb344a'
  const pine='#175339',navy='#101626',brass='#bb8845',steel='#546679'
  const colors=[navy,'#ffbc22','#3572fa','#ef3835','#9953ef','#ff8538','#16b673','#b32e4f']
  const front=[0,0,-1],metal={material:'steel',edges:true}
  let time=0,options={},map,phase=0,last,restore=-10
  const outage=()=>map==='power-annex'&&(options.dark||options.lights===false)
  const powered=()=>!outage()&&time-restore>.45
  function sign(x,y,z,w,h,label,ink=cream,color=navy,side=-1){
    plate(x,y,z,w,h,label,{color,ink,side,bias:-.105,emissive:map!=='power-annex'})
  }
  function line(x,y,z,X,Y,r,color,bias=-.04,side=-1){
    const l=Math.hypot(X-x,Y-y),u=(Y-y)*r/l,v=(x-X)*r/l
    surface([[x-u,y-v,z],[X-u,Y-v,z],[X+u,Y+v,z],[x+u,y+v,z]],color,[0,0,side],{bias})
  }
  function obstacle(x,z,w,d,t){
    solids.push({l:x-w/2,r:x+w/2,n:z-d/2,f:z+d/2,b:0,t})
  }
  function dot(x,y,r,c){
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
  }
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function text(s,x,y,size,c){
    ctx.fillStyle=c;ctx.font='900 '+size+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y)
  }
  function halo(r,c,amount){
    if(options.low||amount<=0)return
    const g=ctx.createRadialGradient(0,0,0,0,0,r)
    g.addColorStop(0,c);g.addColorStop(1,c+'00')
    ctx.save();ctx.globalAlpha*=amount;ctx.globalCompositeOperation='lighter';dot(0,0,r,g);ctx.restore()
  }
  // Art uses a local radius of 100. Opposite normals share a callback for round objects.
  function art(x,y,z,r,draw,bias=-r*.6,side=-1,blit=null,extent=0){
    const points=[[x-r,y-r,z],[x+r,y-r,z],[x+r,y+r,z],[x-r,y+r,z]]
    const paint=([u,v,w],f)=>{
      if(w<.1)return
      const scale=f/w,R=r*scale
      if(R<.65)return
      const px=ctx.canvas.width/2+u*scale,py=ctx.canvas.height/2-v*scale
      if(blit&&R<=42&&typeof document!=='undefined'){blit(R,px,py);return}
      ctx.save()
      ctx.translate(px,py)
      ctx.scale(R/100,R/100)
      draw(R)
      ctx.restore()
    }
    if(side<=0)surface(points,navy,front,{bias,art:paint,extent})
    if(side>=0)surface(points,navy,[0,0,1],{bias,art:paint,extent})
  }
  // Reuse small shaded ornaments and bulbs; large landmarks stay vector-sharp.
  const sprites=new Map()
  function sprite(key,extent,paint,x,y,r){
    let tile=sprites.get(key)
    if(!tile){
      tile=document.createElement('canvas');tile.width=tile.height=96
      const original=ctx
      try{ctx=tile.getContext('2d');ctx.translate(48,48);ctx.scale(48/extent,48/extent);paint()}
      finally{ctx=original}
      sprites.set(key,tile)
    }
    const size=r*extent*.01
    ctx.drawImage(tile,x-size,y-size,size*2,size*2)
  }
  function sphere(c,id,R){
    dot(0,0,100,c)
    if(+id>8){
      ctx.save();ctx.beginPath();ctx.arc(0,0,100,0,tau);ctx.clip()
      rect(-100,-100,200,46,cream);rect(-100,54,200,46,cream);ctx.restore()
    }
    if(R>4&&!options.low){
      const g=ctx.createRadialGradient(-34,-42,6,-20,-20,123)
      g.addColorStop(0,'#ffffffaa');g.addColorStop(.42,'#ffffff00');g.addColorStop(1,'#000000ae')
      dot(0,0,100,g)
    }
    if(id&&R>3){dot(6,5,51,cream);text(id,6,10,+id>9?59:81,navy)}
    dot(-44,-53,11,cream)
  }
  function ball(x,y,z,r,n,side=-1,c=colors[n%8]){
    const paint=R=>sphere(c,n,R)
    art(x,y,z,r,paint,-r*.85,side,(R,px,py)=>{
      const label=R>3?n:''
      sprite(c+':'+label+':'+!!options.low,102,()=>sphere(c,label,12),px,py,R)
    },r*1.05)
  }
  function bulb(x,y,z,c,i,r=.035,holiday=false){
    const paint=()=>{
      halo(holiday?343:445,c,.42)
      dot(0,0,100,c);dot(-15,-15,48,cream)
    }
    const brightness=()=>.85+.15*sin(time*1.9+i*2.4)
    art(x,y,z,r,()=>{
      if(holiday&&options.lights===false){dot(0,0,90,brass);return}
      ctx.globalAlpha*=brightness();paint()
    },-.13,holiday?0:-1,(R,px,py)=>{
      const off=holiday&&options.lights===false,alpha=ctx.globalAlpha
      if(!off)ctx.globalAlpha=alpha*brightness()
      if((options.low||off)&&R<2.5){
        ctx.fillStyle=off?brass:c;ctx.fillRect(px-R,py-R,2*R,2*R)
      }else if(off)sprite('off',102,()=>dot(0,0,90,brass),px,py,R)
      else sprite('led:'+c+':'+holiday+':'+!!options.low,options.low?102:450,paint,px,py,R)
      ctx.globalAlpha=alpha
    },r*4.5)
  }
  function cup(x,y,z,s){
    const bar=(a,b,c,d,r)=>line(x+a*s,y+b*s,z,x+c*s,y+d*s,r*s,gold,-.12)
    box(x,y,z,.34*s,.11*s,.23*s,navy)
    sign(x,y+.023*s,z-.125*s,.25*s,.061*s,'OPEN',navy,brass)
    // Preserve the trophy silhouette when distance detail drops.
    box(x,y+.11*s,z,.065*s,.24*s,.07*s,gold,false,{silhouette:true})
    for(let i=0;i<5;i++)box(x,y+(.29+i*.06)*s,z,(.14+i*.053)*s,.062*s,.18*s,i===3?brass:gold,false,{silhouette:true})
    for(const d of [-1,1]){
      bar(.08*d,.34,.237*d,.51,.018);bar(.237*d,.51,.14*d,.51,.018)
    }
  }
  function cues(x,z,side=-1){
    box(x,0,z,1.12,2.63,.2,'#472c24')
    if(side<0)obstacle(x,z-.1,1.16,.42,2.63)
    for(let i=-3;i<=3;i++){
      const X=x+i*.14,Z=z+side*.15
      box(X,.24,Z,.034,i===-3?1.48:2.09,.034,i===2?steel:'#efcc91')
      box(X,.24,Z,.056,.82,.056,[navy,red,pine,'#844338'][Math.abs(i)],false,i%2?metal:{})
      for(const y of [.34,.91,1.05])line(X-.03,y,Z+side*.033,X+.03,y,.015,gold,-.07,side)
    }
    for(const y of [.18,1.63])box(x,y,z+side*.19,1.16,.085,.12,brass)
    sign(x,2.38,z+side*.14,1.07,.19,'PRO CUES',cream,navy,side)
  }
  function sampleBoard(x,z,electric){
    box(x,1.03,z,2.48,1.81,.09,electric?navy:'#213b32',false,metal)
    const trim=electric?cyan:gold
    sign(x,2.48,z-.07,2.35,.27,electric?'TECH   /   SERVICE':'BILMAGIC   /   ACCESSORIES',trim)
    for(const y of [1.06,1.66])box(x,y,z-.11,2.46,.055,.18,brass)
    // Racks, brush, leather zip case and a row of ferrules.
    for(const d of [-1,1]){
      const X=x+d*.54
      for(const s of [-1,1]){
        line(X+s*.35,1.98,z-.09,X,2.38,.025,trim)
        line(X+s*.35,1.98,z-.09,X,1.98-(d>0?.24:0),.025,trim)
      }
    }
    box(x-.61,1.12,z-.12,.89,.15,.14,'#693f30')
    box(x-.61,1.24,z-.12,.92,.019,.153,trim)
    box(x-.61,1.28,z-.12,.29,.044,.06,navy)
    for(let i=0;i<8;i++){
      box(x+.07+i*.065,1.12,z-.12,.042,.105,.06,cream)
      box(x+.07+i*.065,1.225,z-.12,.043,.031,.06,colors[2])
      box(x+.68+i*.055,1.12,z-.12,.049,.083,.094,brass)
    }
    box(x+.87,1.203,z-.12,.5,.076,.121,'#783f25')
    sign(x,1.39,z-.09,2.28,.16,'CASES    /    TIPS    /    BRUSHES',cream)
  }
  function headquarters(){
    sampleBoard(-6.73,23.34,false)
    const x=-3.56,z=22.95
    obstacle(x,z-.16,1.66,.66,2.65)
    // Narrow bays keep the painter's sort from hiding the far cups at an angle.
    for(let j=-1;j<=1;j++){
      box(x+j*.54,0,z,.54,2.65,.32,'#17342e')
      for(const y of [.6,1.32,2.13])box(x+j*.55,y,z-.25,.55,.07,.43,brass)
    }
    for(let i=-2;i<=2;i++){
      const X=x+i*.29
      ball(X,.81,z-.29,.137,i+6)
      line(X-.07,1.28,z-.2,X,1.12,.024,red);line(X+.07,1.28,z-.2,X,1.12,.024,colors[2])
      ball(X,1.1,z-.24,.073,'',-1,gold)
    }
    for(let i=-1;i<=1;i++){cup(x+i*.5,1.39,z-.29,i?1:1.22);bulb(x+i*.5,2.105,z-.43,gold,i)}
    sign(x,2.31,z-.35,1.52,.24,'CHAMPIONS',gold)
    cues(3.04,22.86)
    box(0,1.55,23.32,4.06,1.38,.1,brass)
    sign(0,1.61,23.24,3.95,1.26,'BILMAGIC',gold,'#123228')
    for(let i=0;i<8;i++){
      ball((i-3.5)*.4,1.72,23.1,.17,i+1)
      for(const d of [-1,1])bulb(d*2.23,.7+i*.36,23.08,gold,i)
    }
    sign(0,3,23.27,2.55,.22,'ZHIYUAN CORP.   /   HQ 07',cream,pine)
    // Cue Lab faces back toward the aisles.
    cues(-5.13,.12,1)
    for(const X of [-7.91,-7.14,-6.37]){
      box(X,2.05,1.2,.024,2.68,.024,brass)
      box(X,2,1.2,.62,.14,.35,pine)
      box(X,1.98,1.2,.56,.03,.31,cream,false,{source:true,glow:true})
    }
    sign(-7.14,1.47,.23,2.36,.43,'OPEN   •   07   |   05',gold,navy,1)
    sign(-7.14,.76,1.84,.82,.11,'BALL RETURN',cream,navy,1)
    for(let i=0;i<16;i++)ball(-8.18+i*.14,1.28,.2,.064,i,1,i?colors[i%8]:cream)
    for(let i=-1;i<=1;i++)box(-7.14+i*.78,1.15,.15,.78,.07,.26,brass)
    for(const [i,title] of ['EMPLOYEE OF THE MONTH','OUR STORY   /   ZHIYUAN','SAFETY   •   CLEAR AISLES','BILMAGIC   /   MASTERS'].entries()){
      const X=-3.5+i*2.86
      box(X,1.1,.07,2.4,1.58,.1,brass)
      sign(X,2.24,.14,2.32,.36,title,cream,pine,1)
      ball(X,1.72,.16,.39,i+1,1)
      sign(X,1.17,.14,2.28,.19,['TEAM 07','CUE LAB   →   DISPATCH','WALK   /   LOOK   /   LIFT','CHAMPIONSHIP SERIES'][i],gold,navy,1)
    }
    box(7.22,0,.46,2.92,.82,.72,pine,true)
    box(7.22,.82,.46,2.98,.07,.74,brass)
    box(8.3,.89,.45,.48,.44,.39,cream)
    box(8.3,1.33,.45,.36,.42,.36,'#7ecbd8')
    sign(7.22,.32,.84,2.31,.26,'STAFF   /   WATER',gold,navy,1)
    box(6.1,.89,.46,.36,.33,.36,'#b05b37')
    for(let i=-3;i<=3;i++)line(6.1,1.2,.5,6.1+i*.12,1.99-.14*Math.abs(i),.065,i%2?pine:'#389554',-.04,1)
    for(let i=0;i<3;i++)box(7+i*.22,.89,.46,.14,.18,.14,cream)
    stripe(7.2,1.35,2.75,.8,pine)
    for(const d of [-1,1])stripe(7.2,1.35+d*.32,2.64,.035,gold,.005)
    // Sample case, chalk and repair kit on the cabinet plinth.
    for(let i=0;i<3;i++)box(x-.5,.09+i*.13,z-.24,.49,.1,.25,i%2?navy:'#714533')
    for(let i=0;i<5;i++)box(x+.03+i*.134,.38,z-.28,.102,.11,.12,colors[i+1])
    box(x+.29,.31,z-.26,.86,.07,.29,brass)
    sign(x+.25,.11,z-.29,.93,.13,'CHALK + CARE',gold)
  }
  function container(x,y,w,orange,code){
    const body=orange?'#ad461e':'#184973',rib=orange?'#e26c2a':'#347ca6'
    box(x,y,22.98,w,1.55,1.26,body,true,metal)
    for(let X=x-w/2+.14;X<x+w/2-.08;X+=.21)box(X,y+.06,22.32,.073,1.43,.07,rib)
    for(const h of [0,1.46])box(x,y+h,22.3,w,.09,.13,rib)
    for(const d of [-1,1]){
      const X=x+d*(w/2-.09)
      box(X,y,22.28,.12,1.55,.14,body)
      box(X-d*.16,y+.08,22.21,.036,1.39,.05,'#bec6c3')
      for(const h of [.02,1.39])box(X,y+h,22.19,.14,.14,.06,steel,false,metal)
      box(X-d*.16,y+.43,22.17,.19,.047,.06,navy)
    }
    sign(x,y+.58,22.18,w-.64,.38,orange?'BILMAGIC':'EAST • 02',cream,body)
    sign(x,y+1.16,22.19,Math.min(1,w-.7),.14,code,navy,cream)
  }
  function freight(){
    // Keep an open service recess in front of the breaker at (1.12,22.84).
    container(-1.44,0,3.64,false,'BMU 7024')
    container(-1.44,1.56,3.64,true,'TPE 208')
    container(2.71,0,1.64,false,'02B')
    container(2.71,1.56,1.64,true,'02A')
    sign(1.12,2.2,23.55,1.35,.23,'SERVICE',navy,gold)
    for(const [x,w] of [[-1.38,3.26],[2.45,1.4]]){
      obstacle(x,21.72,w,.68,1.17)
      for(let i=-1;i<=1;i++)box(x+i*w*.4,0,21.72,.18,.11,.65,'#885730')
      box(x,.11,21.72,w,.06,.67,'#d7a366')
      for(let j=0;j<3;j++){
        const y=.17+j*.337
        box(x,y,21.72,w,.33,.61,j%2?'#bd864b':'#c89453',false,{material:'cardboard',edges:true})
        for(const d of [-1,1]){
          box(x+d*w*.37,y,21.72,.07,.334,.64,'#403832')
          box(x+d*(w/2-.05),y,21.39,.1,.33,.05,steel)
        }
        for(let k=1;k<=3;k++)line(x-w*.46,y+k*.082,21.404,x+w*.46,y+k*.082,.006,'#915d35')
        sign(x,y+.075,21.36,w*.66,.18,['BILMAGIC   /   CASES','↑  FRAGILE  ↑','↑  CUE SHAFTS  ↑'][j],navy,'#edcc90')
      }
    }
    for(const d of [-1,1])for(let i=0;i<12;i++)box(5.94+d*2.25,.13+i*.275,23.08,.15,.275,.1,i%2?gold:navy)
    sign(5.94,2.17,23.21,3.6,.62,'FREIGHT  /  02',cream,'#a64119')
    sign(5.94,2.9,23.2,3.54,.23,'BILMAGIC  •  OUTBOUND  →',gold)
    for(const [i,label] of ['MANIFEST   /   EAST','TPE  →  NRT  →  SEA','BAY 02   /   16:30','LIFT INSPECTION'].entries())
      sign(-3.6+i*3.05,1.9,.12,2.87,.52,label,cream,'#265077',1)
    for(const d of [-1,1]){
      stripe(2+d*1.05,1.6,.07,2.66,gold)
      box(2+d*.78,0,.46,.12,.96,.12,gold,true)
      box(2+d*.78,.64,.46,.14,.18,.14,navy)
    }
    box(2,.53,.46,1.52,.12,.12,gold)
    for(const x of [3.91,7.97]){
      box(x,3.31,23.26,.66,.66,.12,steel)
      art(x,3.64,23.16,.31,()=>{
        dot(0,0,100,navy);ctx.rotate(time*1.7)
        for(let j=0;j<5;j++){ctx.rotate(tau/5);rect(-12,8,27,79,steel)}
        dot(0,0,19,gold)
      })
    }
    // Parked two-wheel dolly with a clipped manifest.
    obstacle(-7.6,22.18,.84,.59,1.45)
    box(-7.6,.1,22.15,.78,.07,.48,steel)
    for(const d of [-1,1]){
      box(-7.6+d*.29,.15,22.31,.05,1.28,.06,gold)
      ball(-7.6+d*.32,.134,22.16,.135,'',0,navy)
    }
    box(-7.6,1.39,22.31,.63,.06,.065,navy)
    box(-7.6,.17,22.09,.62,.54,.37,'#bf8749',false,{material:'cardboard'})
    sign(-7.6,.38,21.88,.5,.15,'BILMAGIC',navy,cream)
    for(let i=0;i<4;i++){
      const y=i*.16
      box(-7.6,y,23.1,1.74,.08,1.22,'#895731',true)
      for(let j=-3;j<=3;j++)box(-7.6+j*.25,y+.08,23.1,.21,.078,1.2,'#ce955a')
    }
  }
  function power(){
    const x=6.14
    sampleBoard(-.05,23.58,true)
    box(-.05,0,23.36,1.73,.98,.62,steel,true,metal)
    for(let i=0;i<4;i++){
      box(-.05,.09+i*.212,23.04,1.57,.185,.058,navy)
      box(-.05,.19+i*.212,23,.48,.023,.04,steel)
    }
    cues(-4.58,.14,1)
    sign(-2.27,1.65,.16,2.95,.46,'BILMAGIC   /   VOLT  08',cyan,navy,1)
    for(let i=0;i<6;i++)line(-3.7+i*.48,1.32,.16,-3.22+i*.48,1.32+(i%2?.15:-.15),.034,i%2?cyan:violet,-.06,1)
    box(x,1.24,23.23,4.21,2.09,.1,navy,false,metal)
    for(const d of [-1,1]){
      line(x+d*1.44,1.52,23.1,x-d*1.44,3.08,.036,'#564777')
      line(x+d*2,1.34,23.1,x+d*2,3.2,.036,'#355866')
      for(let i=0;i<8;i++)stripe(x+d*1.66,18+i*.6,.05,.52,'#384858')
    }
    art(x,2.3,22.94,.75,R=>{
      const on=powered()
      if(on)halo(203,cyan,.36)
      ctx.beginPath();ctx.arc(0,0,119,0,tau)
      ctx.lineWidth=5;ctx.strokeStyle=on?cyan:'#263444';ctx.stroke()
      if(on){ctx.lineWidth=14;ctx.strokeStyle='#42ffed36';ctx.stroke()}
      if(on)sphere(navy,8,R)
      else{dot(0,0,100,'#080e19');dot(5,5,51,'#414852');text(8,5,9,80,navy)}
    },-.4)
    sign(x,3.29,23.14,2.18,.2,'BILMAGIC',cyan)
    for(const X of [2.15,3.23]){
      box(X,0,22.79,1.04,2.75,.53,'#282a40',true,metal)
      box(X,2.75,22.9,.094,2.21,.12,steel)
      for(let j=0;j<7;j++){
        const y=.51+j*.28
        box(X,y,22.51,.86,.23,.06,navy)
        for(let k=0;k<3;k++)line(X+.19,y+.066+k*.046,22.466,X+.36,y+.066+k*.046,.01,steel)
        box(X+.129,y+.06,22.44,.054,.097,.063,j%2?cream:red)
        for(let i=0;i<5;i++)art(X-.33+i*.09,y+.13,22.45,.024,()=>{
          if(outage()||time-restore<j*.055){
            dot(0,0,95,i===0&&j===6?gold:'#232839');return
          }
          const c=sin(time*2+i+j+X)>0?cyan:i===0?'#b7f965':violet
          halo(430,c,.52);dot(0,0,100,c)
        },-.12)
      }
      sign(X,2.49,22.46,.87,.17,'AC  '+Math.floor(X),cyan)
      sign(X,.16,22.48,.78,.17,'⚡  HIGH VOLTAGE',navy,gold)
    }
    box(-2.84,0,23.18,3.68,1.05,1.02,steel,true,metal)
    for(let i=0;i<14;i++)line(-4.44+i*.1,.22,22.64,-4.44+i*.1,.89,.025,navy)
    sign(-2.03,.4,22.64,1.55,.25,'GEN  /  08',gold)
    for(let i=0;i<4;i++){
      box(-2.52+i*.35,1.05,23.14,.27,.42,.42,navy)
      box(-2.52+i*.35,1.47,23.14,.16,.06,.19,brass)
    }
    sign(-2.14,1.68,23.55,1.96,.22,'BATTERY CHARGE',violet)
    for(let i=0;i<3;i++)art(-4.23+i*.55,1.33,23,.27,()=>{
      for(let k=0;k<6;k++)dot(0,0,100-k*14,k%2?navy:steel)
    })
    for(const z of [6,10.55,15.1])for(const X of [2.25,5.33])
      sign(X,3.48,z-.25,1.35,.19,'AC  /  '+Math.round(z),cyan)
  }
  function neon(){
    if(!powered())return
    const x=6.14
    for(const d of [-1,1]){
      const c=d<0?violet:cyan
      line(x+d*1.44,1.52,23.07,x-d*1.44,3.08,.026,violet,-.09)
      line(x+d*2,1.34,23.07,x+d*2,3.2,.028,cyan,-.09)
      for(let i=0;i<8;i++)stripe(x+d*1.66,18+i*.6,.04,.51,c,.006)
    }
  }
  const X=.2,Z=10.8
  function gift(x,y,z,w,h,d,c){
    const bias=y===0?-.29:0
    box(x,y,z,w,h,d,c,false,{bias})
    box(x,y,z,.057,h+.009,d+.015,gold,false,{bias:bias-.04})
    box(x,y,z,w+.012,h+.01,.056,gold,false,{bias:bias-.04})
    for(const s of [-1,1])line(x,y+h,z,x+s*.076,y+h+.055,.024,gold,bias-.08)
    plate(x+w*.22,y+h*.57,z-d/2-.012,w*.36,.059,'BM',{ink:pine,color:cream,bias:bias-.08})
  }
  function star(x,y,z,r,light){
    art(x,y,z,r,()=>{
      const lit=!light||options.lights!==false
      if(lit)halo(268,gold,.54+.09*sin(time*2))
      ctx.beginPath()
      for(let i=0;i<10;i++){
        const a=i*PI/5,l=i%2?43:99
        ctx.lineTo(l*sin(a),-l*cos(a))
      }
      ctx.closePath();ctx.fillStyle=lit?gold:brass;ctx.fill()
      if(lit)dot(0,0,17,cream)
    },-.18,0)
  }
  function tree(){
    // Stepped footprint follows the circular track and leaves the rear column clear.
    obstacle(X,Z,3.18,1.48,2)
    obstacle(X,Z,2.76,2.24,2.7)
    obstacle(X,Z,2.22,2.82,3.17)
    obstacle(X,Z,1.46,3.18,2.5)
    obstacle(X,Z,.97,.97,5)
    box(X,0,Z,.32,1,.32,'#623719')
    for(let i=0;i<48;i++){
      const a=i*tau/48,b=(i+1)*tau/48
      const p=(u,r,y)=>[X+r*cos(u),y,Z+r*sin(u)]
      surface([[X,.012,Z],p(a,1.61,.012),p(b,1.61,.012)],'#363c34',[0,1,0],{bias:-.12,matte:true})
      for(const r of [1.4,1.535])surface([p(a,r,.027),p(a,r+.03,.027),p(b,r+.03,.027),p(b,r,.027)],brass,[0,1,0],{bias:-.66,matte:true})
    }
    for(let j=0;j<5;j++){
      const y=.5+j*.69,r=1.5-.225*j
      for(let i=0;i<24;i++){
        const a=(i+j*.5)*tau/24,b=a+tau/24
        function branch(u,k){
          const R=r*(k%2?.95:1)
          return [X+R*cos(u),y+(k%2?.091:-.04),Z+R*sin(u)]
        }
        surface([branch(a,i),branch(b,i+1),[X,y+1.45,Z]],
          ['#176146','#217357','#13523c','#1a684b'][(i+j)%4],[cos(a+.13),.54,sin(a+.13)],
          i===0?{canopy:{x:X,z:Z,y:y+.11,r:r*.82}}:{})
        const Y=y+.157+.066*cos(4*a),R=r*(1-(Y-y)/1.45)+.086
        bulb(X+R*cos(a),Y,Z+R*sin(a),i%3?gold:cream,i+j,.038,true)
        if(i%3===0){
          const n=1+(i/3+j*3)%15,q=r*.76+.052
          const x=X+q*cos(a),z=Z+q*sin(a)
          box(x,y+.51,z,.044,.055,.044,gold)
          ball(x,y+.414,z,.113,n,0)
        }else if(i%6===1){
          const x=X+r*.79*cos(a),z=Z+r*.79*sin(a)
          if(j===0)gift(x,y+.29,z,.14,.136,.12,red)
          if(j===1)star(x,y+.4,z,.1,true)
          if(j===2){
            line(x-.08,y+.31,z,x+.08,y+.31,.014,gold)
            for(const d of [-1,1])line(x+d*.08,y+.31,z,x,y+.45,.014,gold)
          }
          if(j===3){
            line(x,y+.29,z,x+.06,y+.55,.017,cream)
            line(x,y+.29,z,x+.02,y+.38,.023,red)
          }
        }
      }
    }
    star(X,4.82,Z,.356,true)
    for(let i=0;i<13;i++){
      const a=i*tau/13
      gift(X+1.06*cos(a),0,Z+1.06*sin(a),.31,.25+.106*(i%3),.32,i%2?red:pine)
    }
    gift(X,0,Z-.61,1.2,.21,.27,red)
  }
  function car(a,index){
    const c=cos(a),s=sin(a),x=X+1.48*c,z=Z+1.48*s
    // Tangential carriage axes. Positive longitudinal offset faces travel.
    const p=(u,y,v)=>[x-u*s+v*c,y,z+u*c+v*s]
    function part(u,y,length,height,width,color){
      const l=u-length/2,r=u+length/2,w=width/2,t=y+height
      for(const d of [-1,1]){
        surface([p(l,y,d*w),p(r,y,d*w),p(r,t,d*w),p(l,t,d*w)],color,[c*d,0,s*d],{bias:-.72})
        const h=d<0?l:r
        surface([p(h,y,-w),p(h,y,w),p(h,t,w),p(h,t,-w)],color,[-s*d,0,c*d],{bias:-.72})
      }
      surface([p(l,t,-w),p(r,t,-w),p(r,t,w),p(l,t,w)],color,[0,1,0],{bias:-.72})
    }
    part(0,.074,.39,.092,.19,index?pine:red)
    if(!index){
      part(-.092,.166,.17,.152,.19,red)
      part(-.092,.21,.095,.083,.197,navy)
      part(-.092,.318,.205,.034,.22,gold)
      part(.104,.166,.069,.128,.073,navy)
      part(.104,.294,.092,.026,.097,gold)
    }else part(0,.166,.24,.105,.156,index===1?gold:red)
    for(const d of [-1,1])for(const u of [-.117,.117]){
      const [wx,wy,wz]=p(u,.078,d*.104)
      art(wx,wy,wz,.052,()=>{dot(0,0,100,navy);dot(0,0,46,brass)},-.79,0)
    }
  }
  function holidays(){
    tree()
    for(let i=0;i<97;i++){
      const x=-8.8+i*.157,y=3.75-.35*Math.abs(sin(i*PI/16))
      ball(x,y,12.21,.126,'',0,i%2?pine:'#196443')
      bulb(x,y-.032,12.07,i%4?gold:red,i,.041,true)
      if(i%16===8)art(x,y-.21,12.1,.17,()=>{
        ctx.rotate(.29);rect(-38,-90,76,150,red);rect(-45,-100,90,34,cream);rect(-38,35,116,54,red)
      },-.1,0)
    }
    for(const x of [6.36,8.56])for(let i=0;i<=36;i++){
      const y=.94+2.85*i/36,z=6.58+5.8*i/36
      ball(x,y,z,.107,'',0,pine);bulb(x,y+.05,z,i%4?gold:red,i,.038,true)
    }
    for(const x of [-7,-3.45,3.9,7.45]){
      box(x,5.16,12.16,.015,1.83,.015,brass)
      star(x,5.06,12.16,.23,true)
      for(const d of [-1,1])art(x+d*.63,4.22,12.23,.17,()=>text('❄',0,0,178,cream),-.08,0)
    }
    sign(-3.45,1.55,11.95,2.93,.37,'GIFT DISPATCH',cream,'#962033')
    sign(-3.45,1.21,11.94,1.81,.16,'BILMAGIC   /   NORTH POLE',gold,pine)
    sign(-5.25,1.55,.12,2.8,.43,'HOLIDAY   •   TEAM BOARD',cream,red,1)
    // Gift counter beside dispatch, outside the scanner and belt.
    box(-5.68,0,11.51,1.58,.9,.72,pine,true)
    box(-5.68,.9,11.51,1.61,.075,.74,brass)
    sign(-5.68,.5,11.13,1.31,.21,'GIFT WRAP',cream,red)
    for(let i=0;i<4;i++)box(-6.27+i*.119,.975,11.58,.09,.46+.08*(i%2),.09,i%2?red:gold)
    box(-5.42,.975,11.42,.49,.102,.42,red)
    art(-5.42,1.35,11.42,.29,()=>{
      if(options.globe)halo(165,cream,.37)
      dot(0,0,100,'#9ae4ff66');dot(0,46,35,cream);dot(0,1,23,cream)
      dot(-8,-4,3,navy);dot(7,-4,3,navy);rect(-23,18,46,9,red)
      for(let i=0;i<(options.low?10:32);i++){
        const a=i*2.4+(options.globe?time*1.8:0),r=26+i*2
        dot(r*cos(a),r*sin(a),3,cream)
      }
      dot(-51,-55,11,cream)
    },-.18,0)
    box(-5.68,1.83,12.05,.055,1,.07,brass)
    for(let i=0;i<18;i++)ball(-5.68+.38*cos(i*tau/18),2.09+.38*sin(i*tau/18),11.99,.093,'',0,i%4?pine:red)
    // Mug, cookies and a jar of striped sweets.
    box(-4.99,.975,11.34,.145,.165,.14,red)
    box(-4.99,1.14,11.34,.16,.015,.15,cream)
    box(-4.9,1.016,11.34,.058,.068,.042,red)
    for(let i=0;i<3;i++)box(-5.76,.975+i*.027,11.33,.122,.025,.11,brass)
    ball(-5.04,1.124,11.69,.141,'',0,'#9adfe2')
    box(-5.04,1.238,11.69,.18,.04,.18,red)
    for(let i=0;i<7;i++)ball(-5.04+.073*cos(i),1.115+.062*sin(i),11.56,.03,'',0,i%2?cream:red)
    ball(-7.33,.49,11.6,.49,8,0,cream)
    ball(-7.33,1.19,11.6,.32,'',0,cream)
    obstacle(-7.33,11.6,.92,.92,1.69)
    for(const d of [-1,1])ball(-7.33+d*.103,1.24,11.31,.037,'',-1,navy)
    box(-7.33,1.45,11.6,.7,.062,.58,navy)
    box(-7.33,1.51,11.6,.44,.21,.43,navy)
    box(-7.33,.916,11.6,.52,.083,.52,red)
  }
  // Round glazed loading-bay ports on the otherwise opaque perimeter walls.
  function port(x,y,z,r){
    const winter=map==='mezzanine',dock=map==='cross-dock'
    art(x,y,z,r,()=>{
      const theme=options.theme||'afternoon',wet=/rain/i.test(theme)
      const sky={morning:'#ffdda9',afternoon:'#86bfde',sunset:'#fd8865',night:'#244064',midnight:'#101936'}
      dot(0,0,100,steel);dot(0,0,95,navy)
      ctx.save()
      ctx.beginPath();ctx.arc(0,0,90,0,tau);ctx.clip()
      const g=ctx.createLinearGradient(0,-90,0,46)
      g.addColorStop(0,wet?'#556e87':sky[theme]||sky.afternoon)
      g.addColorStop(1,winter?'#d5ecff':wet?'#9bb4c4':'#ffdfb7')
      rect(-92,-92,184,184,g)
      if(!wet)dot(39,theme==='sunset'?2:-49,14,cream)
      for(let i=0;i<9;i++){
        const h=13+(i*37)%58
        rect(-95+i*22,31-h,21,h,'#425875')
        if(winter)rect(-95+i*22,29-h,21,4,cream)
        for(let j=1;j*10<h;j++)rect(-91+i*22,30-h+j*10,11,3,gold)
      }
      rect(-95,-62,190,99,wet?'#bcd4dc60':'#bcd4dc24')
      rect(-95,30,190,70,winter?'#c6dfec':'#465263')
      if(wet&&!winter)for(let i=0;i<14;i++)rect(i*13-90,33+i%4*6,8,2,'#ffe3b571')
      ctx.save();ctx.translate(118*sin(time*.14+x),0)
      rect(-64,-9,85,49,cream);text('BILMAGIC',-21,12,12,pine)
      rect(21,3,33,37,'#d35321');rect(31,7,20,13,navy)
      for(const k of [-49,8,39]){dot(k,41,9,navy);dot(k,41,4,steel)}
      ctx.restore()
      if(winter||wet)for(let i=0;i<(options.low?17:65);i++){
        const u=(i*73)%186-93,v=(i*31+time*(winter?17+i%9:133+i%21))%196-98
        if(winter)dot(u+6*sin(time+i),v,1+i%2,cream)
        else rect(u,v,1,i%3?9:19,'#e1efffa5')
      }
      if(dock){
        const h=69*(1+cos(time*.31))
        rect(-94,-91,188,h,steel)
        for(let i=0;i<h;i+=11)rect(-94,-91+i,188,2,navy)
        rect(-94,h-92,188,4,gold)
      }
      rect(-95,-18,190,5,navy);rect(-3,-96,6,192,navy)
      if(winter)for(let i=0;i<72;i++)dot(89*cos(i),89*sin(i),3+i%6,'#effaffaa')
      if(outage())rect(-100,-100,200,200,'#061227c9')
      ctx.restore()
    },-.33)
  }
  function celebration(x,y,z){
    art(x,y,z,.72,()=>{
      const event=options.event
      if(outage()||!['halloween','newyear','anniversary','promo'].includes(event))return
      const spooky=event==='halloween',c=spooky?'#ff8c34':gold
      halo(175,c,.27)
      rect(-100,-40,200,80,c);rect(-97,-37,194,74,navy)
      text(spooky?'SPOOKY 8':event==='newyear'?'HAPPY '+new Date().getFullYear():event==='promo'?'PRO SERIES':'ANNIVERSARY',0,0,22,c)
      for(const d of [-1,1]){
        ctx.save();ctx.translate(d*64,61+3*sin(time+d))
        if(spooky){
          if(d<0){
            rect(-4,-35,8,16,pine);dot(-10,0,22,c);dot(10,0,22,c);dot(0,0,21,'#eb7029')
            dot(0,0,13,cream);text(8,0,1,20,navy)
          }else{
            dot(0,-3,22,cream);rect(-22,-4,44,24,cream)
            for(const k of [-1,1])dot(k*9,-6,4,navy)
            for(let i=0;i<6;i++){rect(5,-123,1,35,'#ffffff77');ctx.translate(5,-123);ctx.rotate(.23);ctx.translate(-5,123)}
          }
        }else if(event==='anniversary'){
          rect(-1,18,2,21,cream);dot(0,0,23,d<0?red:pine);text('BM',0,0,14,gold)
          text('🏆',-d*46,0,34,gold)
        }else if(event==='promo'){ctx.scale(.205,.205);sphere(colors[d+2],d+2,10)}
        else text('★',0,0,48,gold)
        ctx.restore()
      }
    },-.21)
  }
  const builders={warehouse:headquarters,'cross-dock':freight,'power-annex':power,mezzanine:holidays}
  function build(key){
    sprites.clear();map=key;options={};last=undefined;phase=-PI/2;restore=-10
    builders[key]()
    const [x,y,z]={
      warehouse:[0,4.66,23.03],'cross-dock':[1.55,3.95,22.6],
      'power-annex':[2.65,3.55,22.57],mezzanine:[-3.45,4.45,12.08]
    }[key]
    celebration(x,y,z)
    for(const px of (key==='power-annex'?[-7,-4.5]:key==='cross-dock'?[-5,-2.65]:[-7,7]))
      port(px,key==='mezzanine'?5.24:3.78,23.32,.91)
  }
  function animate(key,t,next={}){
    if(map!==key)return
    if(key==='power-annex'&&outage()&&!next.dark&&next.lights!==false)restore=t
    time=t;options=next
    if(key==='power-annex')neon()
    if(key==='mezzanine'){
      if(last!=null&&options.train&&t>=last)phase=(phase+(t-last)*.64)%tau
      last=t
      for(let i=0;i<3;i++)car(phase-i*.315,i)
    }
  }
  return {build,animate}
}
