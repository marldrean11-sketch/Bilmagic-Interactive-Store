import {Vector3 as V} from './vendor/three.module.min.js';
const ink='#231921',white='#fff6da',gold='#f6bd51',forest='#123c2b';
const mix=(a,b,u)=>a+(b-a)*u;
// Local +Z is forward. Separate elbow and knee poles keep the joints off the contact line.
export function crew(scene,k,id,look){
 const {group,box,orb,label,shadow,link}=k;
 const root=group(scene),torso=group(root),head=group(root),hair=group(head);
 const coat=look.sleeve,vest=look.vest==='#b8c573'?'#bcdd39':look.vest,skin=look.skin==='#ba8160'?'#e8a679':look.skin;
 const trousers=look.trousers||'#1c3730',boots=look.boots||'#392922',locks=look.hair||{maya:'#673526',rio:'#352121',kai:'#252532',khem:'#964e30',king:'#322333',dana:'#59321a',jc:'#1a2639'}[id]||ink;
 const wide=id==='king'?1.16:1,eyes=[],brows=[],arms=[],legs=[];
 box(torso,0,0,0,.49*wide,.58,.364,coat,.056);box(torso,0,.056,0,.52*wide,.43,.407,vest,.047);
 box(torso,0,-.237,.008,.51,.074,.38,'#20282a');box(torso,0,-.23,.21,.095,.073,.019,'#a8b1ae');
 box(torso,0,.05,.21,.025,.405,.019,coat);box(torso,0,.06,-.207,.536*wide,.063,.012,white);
 label(torso,0,.17,.22,.22,.071,'BM  |  '+look.name,forest);label(torso,0,.16,-.22,.31,.098,look.name,forest).rotation.y=Math.PI;
 box(torso,0,.326,0,.21,.208,.19,skin,.026);
 if(look.pack){
  box(torso,0,-.04,-.275,.344,.364,.156,look.pack,.044);
  box(torso,0,-.097,-.353,.275,.156,.076,look.pack,.018);
  box(torso,0,-.047,-.396,.253,.019,.009,white);
  label(torso,0,.051,-.357,.154,.049,'BM',forest).rotation.y=Math.PI;
 }
 if(look.scarf&&look.scarf.startsWith('#'))box(torso,0,.29,.023,.38,.081,.34,look.scarf,.033);
 box(head,0,0,0,.526,.5,.491,skin,.071);box(hair,0,.16,-.034,.565,.29,.55,locks,.056);box(hair,0,-.023,-.19,.55,.38,.193,locks,.044);
 for(let i=0;i<4;i++)box(hair,(i-1.5)*.123,.162+Math.abs(i-1.5)*-.024,.222,.163,.105+.027*(i%2),.095,locks,.029).rotation.z=.2;
 const pony=group(hair,0,.085,-.261);
 if(['maya','dana','khem'].includes(id)){
  box(pony,0,.04,-.065,.142,.127,.17,vest,.031);box(pony,0,.041,-.186,.207,.199,.218,locks,.048);box(pony,0,-.089,-.244,.175,.244,.145,locks,.04).rotation.x=.3;
  if(id==='maya'){
   pony.position.set(.065,.112,-.26);
   box(pony,.047,-.16,-.279,.152,.207,.14,locks,.04).rotation.x=.36;
  }
  if(id==='khem')box(pony,0,.195,-.21,.2,.19,.2,locks,.05);
 }
 const hat=group(head,0,.25,.015);hat.rotation.x=-.045;
 if(id==='king'||id==='khem'){
  box(hat,0,-.111,0,.591,.067,.603,vest,.02);
  for(let i=-1;i<=1;i++)box(hat,i*.17,.012,.067,.211,.21-.035*Math.abs(i),.421,locks,.044).rotation.z=-.17*i;
  if(id==='khem')box(hat,0,-.139,.328,.553,.041,.181,coat);
 }else if(id==='rio'){
  box(hat,0,.015,0,.589,.213,.56,vest,.061);box(hat,0,-.083,.012,.61,.096,.582,coat,.031);
  for(let i=-2;i<=2;i++)box(hat,i*.099,.013,.281,.013,.117,.012,white);
 }else{
  if(id==='kai')hat.rotation.y=Math.PI;
  box(hat,0,0,0,.608,.165,.591,vest,.048);box(hat,0,-.063,.337,.585,.046,.209,vest,.019);box(hat,0,.084,0,.089,.028,.089,vest);label(hat,0,.014,.299,.188,.084,'BM',forest);
  if(id==='dana')box(hat,0,.067,0,.09,.079,.599,white,.018);
 }
 box(torso,0,.01,0,.531*wide,.056,.421,white);
 for(const side of [-1,1]){
  const x=side*.271;
  box(torso,side*.153,.063,.208,.051,.39,.018,white);box(torso,side*.17,-.072,.22,.128,.124,.027,coat);box(torso,side*.17,-.029,.244,.137,.032,.019,look.cuff);
  box(head,x,-.05,-.005,.073,.109,.082,skin,.027);box(hair,x,.048,.119,.048,.211,.129,locks,.02);
  if(!['king','khem','rio'].includes(id))box(hat,side*.303,0,0,.012,.045,.109,forest);
  const eye=group(head,side*.112,-.024,.246);eyes.push(eye);
  box(eye,0,0,0,.073,.096,.018,ink,.008);box(eye,-.014,.022,.013,.025,.028,.007,white);
  const smile=group(head,side*.112,-.017,.248);for(let i=-1;i<=1;i++)box(smile,i*.026,-i*i*.014,0,.038,.022,.012,ink).rotation.z=-i*.77;eye.happy=smile;
  const brow=box(head,side*.111,.063,.25,.094,.021,.015,locks);brows.push(brow);
  box(head,side*.16,-.101,.243,.074,.033,.012,'#e5826c');
  if(id==='kai'||id==='jc')box(head,side*.30,-.033,-.022,.083,.153,.134,ink,.036);
  if(id==='jc'){
   for(const edge of [-1,1]){box(head,side*.111,-.02+edge*.061,.263,.187,.014,.021,ink);box(head,side*.111+edge*.09,-.02,.263,.014,.135,.021,ink)}
   box(head,side*.014,0,.263,.028,.017,.018,ink);
  }
  const limb=(w,d,m)=>box(root,0,0,0,w,1,d,m,.032);
  const hand=group(root);box(hand,0,0,0,.133,.149,.102,look.palm,.03);
  const digits=[];
  for(let j=-1;j<=1;j++){
   const finger=group(hand,j*.044,.061,0);digits.push(finger);
   box(finger,0,.061-.009*Math.abs(j),0,.042,.128-.015*Math.abs(j),.068,look.fingers,.015);
  }
  box(hand,-side*.073,.019,.016,.048,.092,.071,look.thumb,.017).rotation.z=side*.38;
  arms.push({side,hand,digits,joint:box(root,0,0,0,.151,.148,.154,coat,.044),upper:limb(.169,.181,coat),lower:limb(.148,.157,coat),trim:limb(.16,.165,look.cuff)});
  const boot=group(root);box(boot,0,.1,.046,.218,.16,.323,boots,.035);box(boot,0,.039,.044,.229,.049,.333,'#241e1b');box(boot,0,.169,.015,.203,.075,.213,boots);
  for(const h of [.121,.15])box(boot,0,h,.17,.14,.013,.044,'#b58c60');
  legs.push({side,boot,cap:box(root,0,0,0,.187,.17,.19,trousers,.05),a:limb(.206,.21,trousers),b:limb(.18,.193,trousers),footprint:shadow(root,side*.158,.05,.45,.61)});
 }
 const mouth=group(head,0,-.142,.253);box(mouth,0,0,0,.099,.052,.018,'#672229');box(mouth,0,-.018,.012,.068,.022,.011,'#ff7c75');
 if(id==='kai')box(head,-.216,-.125,.158,.023,.023,.276,ink);
 const shade=shadow(root,0,0,1.16,.87);
 // link and position.copy consume values synchronously. Keep scratch vectors per rig.
 const knee=new V(),jointEnd=new V(),shoulder=new V(),wrist=new V(),elbow=new V(),cuff=new V();
 const trimA=new V(),trimB=new V(),localContact=new V(),handOffset=new V(0,-.018,-.054);
 function pose(t,u,contact,step,stride,cheer){
  const breath=Math.sin(t*2.8)*.01,hip=.859-.445*u+breath+.023*step*Math.abs(Math.sin(stride));
  torso.position.set(0,hip+.188,.103*u);torso.rotation.x=.018+.23*u+.09*step;
  head.position.set(0,hip+.758,.193*u);head.rotation.set(.02+.165*u,.15*u+.043*Math.sin(t*1.7),.036*cheer);
  pony.rotation.x=.2*Math.sin(t*3)+.16*u+.22*step*Math.cos(stride*2);
  mouth.scale.y=.28+.98*cheer;brows.forEach((b,i)=>b.rotation.z=(i?1:-1)*(.09*cheer-.13*step));
  for(const eye of eyes){eye.visible=cheer<.55;eye.happy.visible=!eye.visible;eye.scale.y=t%3.7<.11?.11:1}
  for(const {side,boot,cap,a,b,footprint} of legs){const walk=step*side*Math.sin(stride),lift=.118*Math.max(0,step*side*Math.cos(stride)),z=.211*walk+u*(side>0?.183:-.22);
   boot.position.set(.151*side,lift,z);footprint.position.z=z+.04;
   knee.set(.155*side,hip*.55+.086+.088*walk,.074+.299*u+.14*walk);
   cap.position.copy(knee);link(a,jointEnd.set(side*.141,hip,0),knee);link(b,knee,jointEnd.set(side*.151,.139+lift,z));
  }
  for(const {side,hand,digits,joint,upper,lower,trim} of arms){const reach=side>0?u:0;
   shoulder.set(.286*side*wide,hip+.354,.142*u);wrist.set(.315*side,hip-.194+u*.365,.086+u*.2-.187*side*Math.sin(stride)*step);
   if(reach)wrist.lerp(root.worldToLocal(localContact.copy(contact)).add(handOffset),reach);
   elbow.copy(shoulder).lerp(wrist,.49);elbow.z-=mix(.07,.01,reach);elbow.x+=side*.038;elbow.y-=.099*reach;joint.position.copy(elbow);
   hand.position.copy(wrist);hand.rotation.x=(1-reach)*Math.PI;
   digits.forEach((digit,j)=>digit.rotation.set(.65*(1-reach),0,(1-j)*.135*reach));
   // End the sleeve at the base of the hand rather than covering the palm.
   cuff.set(0,-.066,-.017).applyQuaternion(hand.quaternion).add(wrist);
   link(upper,shoulder,elbow);link(lower,elbow,cuff);link(trim,trimA.copy(elbow).lerp(cuff,.74),trimB.copy(elbow).lerp(cuff,.95));
  }
  shade.scale.z=.87+.23*u;
 }
 return {root,pose,palm:arms[1].hand};
}
// Seated tabby. The paw shares the worker's world-space contact point.
function tabby(scene,k,badge){
 const {group,box,orb,shadow,link}=k;
 const coat='#f49a45',stripe='#aa4724',cream='#fff0d4',pink='#ed8586';
 const root=group(scene),body=group(root),head=group(root),eyes=[],ears=[],tail=[];
 shadow(root,0,0,.98,1.1);
 box(body,0,.305,0,.365,.48,.386,coat,.11);
 box(body,0,.32,.143,.254,.36,.137,cream,.065);
 box(body,0,.475,0,.376,.062,.39,'#146d69',.026);
 orb(body,0,.446,.222,.039,badge?gold:'#4adac2');
 box(head,0,0,0,.482,.372,.364,coat,.106);
 for(let i=-1;i<=1;i++)box(head,i*.052,.141,.174,.027,i?.075:.103,.018,stripe,.008).rotation.z=i*-.2;
 for(const s of [-1,1]){
  box(root,s*.165,.145,-.075,.166,.257,.296,coat,.063);
  box(root,s*.185,.06,.04,.132,.104,.19,cream,.038);
  const ear=group(head,s*.155,.143,-.022);ears.push(ear);
  box(ear,0,.039,0,.151,.151,.084,coat,.024).rotation.z=.785;
  box(ear,0,.038,.043,.097,.097,.012,pink).rotation.z=.785;
  const eye=group(head,s*.106,.012,.181);eyes.push(eye);
  orb(eye,0,0,0,.051,'#378573').scale.set(.049,.055,.019);
  orb(eye,0,0,.012,.04,ink).scale.set(.032,.048,.016);
  orb(eye,-.012,.022,.028,.012,white);
  orb(head,s*.044,-.07,.176,.064,cream).scale.set(.071,.055,.044);
  for(let j=-1;j<=1;j++)box(head,s*.181,-.074+j*.027,.211,.192,.005,.005,cream,0).rotation.z=s*j*.18;
  for(let j=0;j<2;j++)box(head,s*.221,-.032+j*.052,.106,.022,.024,.092,stripe,.006).rotation.y=-s*.45;
 }
 box(head,0,-.046,.221,.036,.036,.021,pink,.009).rotation.z=.785;
 let parent=group(root,0,.127,-.159);
 for(let i=0;i<9;i++){
  parent=group(parent,0,0,i?-.078:0);tail.push(parent);
  box(parent,0,0,-.04,.089,.092,.116,i===8?cream:i%3===1?stripe:coat,.032);
 }
 box(root,-.104,.215,.179,.098,.313,.11,coat,.032);
 box(root,-.104,.061,.21,.119,.101,.155,cream,.034);
 const arm=box(root,0,0,0,.097,1,.099,coat,.03),paw=group(root);
 box(paw,0,0,0,.124,.129,.112,cream,.036);
 orb(paw,0,-.014,.052,.027,pink);
 for(let i=-1;i<=1;i++)orb(paw,i*.032,.028,.054,.012,pink);
 const shoulder=new V(.104,.358,.157),wrist=new V(),goal=new V();
 function pose(t,u,contact,cheer){
  const breath=.008*Math.sin(t*2.8);
  body.position.y=breath;
  head.position.set(-.044*u,.658+breath+.035*u,.085);
  head.rotation.set(-.11-.19*u,.18+.13*Math.sin(t*1.3)-.24*u,.08*Math.cos(t*1.7)+.14*cheer);
  for(const eye of eyes)eye.scale.y=1-.92*Math.pow(Math.max(0,Math.cos(t*1.85)),85);
  ears.forEach((e,i)=>e.rotation.z=(i?1:-1)*(-.17+.22*Math.pow(Math.max(0,Math.sin(t*2+i)),14)));
  tail.forEach((joint,i)=>joint.rotation.set(.08+.06*Math.sin(t*2-i*.38),.26+.095*Math.sin(t*2.4-i*.36)+.06*cheer,0));
  wrist.set(.104,.064,.21);
  if(u){
   root.worldToLocal(goal.copy(contact));goal.z-=.063;
   wrist.lerp(goal,u);wrist.y+=.115*Math.sin(Math.PI*u);
  }
  link(arm,shoulder,wrist);paw.position.copy(wrist);paw.rotation.x=(1-u)*Math.PI/2;
 }
 return {root,pose,paw};
}
// The helper floats independently of the shift compass. Only the greeting
// glove follows the shared world-space target, so the shell can keep bobbing.
function eightBall(scene,k,badge){
 const {group,orb,box,disk,label,shadow}=k;
 const navy='#101b31',mint='#73ffe3',green='#11855b',lime='#d4f44f';
 const root=group(scene),ball=group(root),eyes=[];
 const shade=shadow(root,0,0,1.08,.86);
 orb(ball,0,0,0,.32,navy);
 disk(ball,0,0,0,.324,.019,mint).rotation.x=Math.PI/2;
 const face=group(ball,0,.104,.295);
 face.rotation.x=-.35;
 disk(face,0,0,0,.113,.02,white).rotation.x=Math.PI/2;
 for(const y of [-.034,.034]){
  const size=y>0?.046:.053;
  disk(face,0,y,.014,size,.009,navy).rotation.x=Math.PI/2;
  disk(face,0,y,.02,size*.44,.009,white).rotation.x=Math.PI/2;
 }
 for(const s of [-1,1]){
  const eye=group(ball,s*.111,-.065,.294);eyes.push(eye);
  eye.rotation.y=s*.36;
  orb(eye,0,0,0,.05,mint).scale.set(.04,.057,.021);
  orb(eye,0,0,.016,.032,navy).scale.set(.023,.039,.012);
  orb(eye,-.009,.019,.027,.01,white);
  const cheek=orb(ball,s*.169,-.118,.242,.026,'#ffa17a');
  cheek.scale.set(.031,.014,.014);cheek.rotation.y=s*.56;
  box(ball,s*.024,-.122,.296,.058,.012,.014,mint).rotation.z=s*.45;
 }
 const cap=group(ball,-.042,.268,.014);
 cap.rotation.z=.14;
 orb(cap,0,.02,0,.189,green).scale.set(.192,.123,.186);
 disk(cap,0,.004,.056,.211,.024,lime);
 disk(cap,0,-.01,.056,.212,.012,forest);
 orb(cap,0,.146,0,.024,gold);
 label(cap,0,.067,.179,.116,.063,'BM',forest);
 if(badge){
  const pin=group(ball,.201,.158,.203);pin.rotation.y=.72;
  disk(pin,0,0,0,.068,.024,gold).rotation.x=Math.PI/2;
  for(const a of [0,Math.PI/4])box(pin,0,0,.016,.07,.07,.01,white).rotation.z=a;
 }
 function glove(s){
  const hand=group(root);
  disk(hand,0,-.066,0,.062,.04,green);
  disk(hand,0,-.079,0,.064,.012,mint);
  orb(hand,0,0,0,.073,white).scale.set(.073,.069,.063);
  for(let i=-1;i<=1;i++)orb(hand,i*.04,.052-.009*Math.abs(i),.005,.027,white).scale.set(.025,.044,.033);
  orb(hand,-s*.063,0,.022,.033,white).scale.set(.032,.044,.035);
  return hand;
 }
 const paw=glove(1),wave=glove(-1),goal=new V();
 function pose(t,u,contact,cheer){
  const bob=Math.sin(t*2.5),lift=.74+.038*bob+.065*cheer;
  ball.position.set(-.042*u,lift,0);
  ball.rotation.set(-.045+.095*cheer,-.36+.08*Math.sin(t*1.6)+.32*u,.065*Math.sin(t*2)-.14*cheer);
  shade.scale.x=1.08-.05*bob-.09*cheer;
  for(const eye of eyes)eye.scale.y=1-.91*Math.pow(Math.max(0,Math.cos(t*1.81)),80);
  wave.position.set(-.319,lift-.104+.023*Math.sin(3*t)+.234*cheer,.181);
  wave.rotation.z=.35+.26*Math.sin(t*3)+.41*cheer;
  paw.position.set(.295,lift-.104+.027*Math.cos(t*3),.215);
  if(u){
   root.worldToLocal(goal.copy(contact));goal.z-=.063;
   paw.position.lerp(goal,u);paw.position.y+=.136*Math.sin(Math.PI*u);
  }
  paw.rotation.z=-.38*(1-u);
 }
 return {root,paw,pose};
}
export function companion(scene,k,breed,name,badge){
 if(breed==='eighty')return eightBall(scene,k,badge);
 if(breed==='pip')return tabby(scene,k,badge);
 const {group,box,orb,shadow,label,link}=k;
 const husky=breed==='luna',corgi=breed==='biscuit',coat=husky?'#495665':corgi?'#e98126':'#bb6a37',milk='#fff1d6';
 const root=group(scene),body=group(root),head=group(root),tail=group(root,-.01,.32,-.31),eyes=[],ears=[];
 const band=corgi?'#16834c':husky?'#1b7994':'#b43c28';shadow(root,0,0,1.16,1.39);
 box(body,0,0,0,.406,.395,.698,coat,.082);box(body,0,-.02,.22,.409,.359,.26,milk,.066);
 box(body,0,.099,.196,.445,.074,.36,band,.02);box(body,0,.055,.376,.159,.157,.043,band,.016).rotation.z=.785;
 if(badge)orb(body,0,.105,.41,.047,gold);
 box(tail,0,.08,-.068,husky?.159:.113,.254,.112,coat,.026).rotation.x=-.53;box(tail,0,.211,-.145,husky?.171:.124,.111,.128,milk,.025);
 if(husky)box(tail,0,.269,-.089,.157,.088,.131,milk,.03).rotation.x=-.55;
 box(head,0,0,0,.446,.399,.408,coat,.066);box(head,0,.09,.198,.072,.183,.031,milk);
 box(head,0,-.098,.189,.344,.19,.172,milk,.047);box(head,0,-.057,.28,.103,.072,.044,ink,.015);
 box(head,0,-.148,.28,.121,.061,.02,ink);const tongue=box(head,0,-.175,.296,.07,.088,.028,'#ff7976',.011);
 const tongueHeight=tongue.scale.y,paw=group(root),foreleg=box(root,0,0,0,.122,1,.139,milk,.025);
 box(paw,0,0,0,.132,.14,.111,milk,.032);orb(paw,0,0,.055,.032,'#d47765');for(let i=-1;i<=1;i++)orb(paw,i*.036,.043,.054,.013,'#d47765');
 for(const side of [-1,1]){
  const e=group(head,side*.153,.16,-.023);ears.push(e);e.rotation.z=-side*(corgi?.37:.19);
  const long=corgi?.235:.185;
  box(e,0,long*.4,0,.142,long,.094,coat,.031);box(e,0,long*.89,0,.088,.085,.084,coat,.022);box(e,0,.078,.047,.079,.132,.015,'#f6ad89');
  const eye=group(head,side*.104,.026,.209);eyes.push(eye);box(eye,0,0,0,.064,.082,.026,husky?'#32779b':ink,.01);box(eye,-.01,.017,.017,.023,.025,.009,white);
  box(head,side*.105,.104,.199,.071,.026,.033,milk).rotation.z=-side*.15;
  if(husky)box(head,side*.147,.117,.201,.164,.048,.018,milk).rotation.z=side*.65;
  box(root,side*.165,.159,-.171,.159,.268,.263,coat,.046);box(root,side*.174,.093,-.087,.132,.113,.174,milk,.024);
  if(side===-1){box(root,-.144,.218,.223,.12,.26,.129,coat,.025);box(root,-.144,.093,.25,.125,.118,.159,milk,.025)}
 }
 label(body,0,.137,-.357,.28,.07,name,band).rotation.y=Math.PI;
 const wrist=new V(),localContact=new V(),pawOffset=new V(0,0,-.063),shoulder=new V(.126,.329,.168);
 function pose(t,u,contact,cheer){
  const wag=Math.sin(t*(7+6*cheer)),rest=husky?.063:0;
  body.position.y=.34+rest-.062*u;body.rotation.x=-.24*u;
  head.position.set(0,.618+rest+.054*u+.012*Math.cos(t*3),.224-.057*u);
  head.rotation.set(-.09-.18*u,.06*Math.sin(t*2)-.13*u,.065+.065*Math.cos(t*2));
  tail.rotation.y=wag*.8;tail.rotation.x=.24+.27*cheer; tongue.scale.y=tongueHeight*(.72+.41*cheer);
  for(const eye of eyes)eye.scale.y=(t+.31)%3.1<.09?.086:1;
  for(const e of ears)e.rotation.x=(corgi?0:husky?-.2:1.05)+.11*wag;
  wrist.set(.134,.111,.25);
  if(u)wrist.lerp(root.worldToLocal(localContact.copy(contact)).add(pawOffset),u);
  link(foreleg,shoulder,wrist);paw.position.copy(wrist);paw.rotation.x=(1-u)*1.57;
 }
 return {root,pose,paw};
}
