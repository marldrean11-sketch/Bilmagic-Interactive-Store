// Compare batched limbs with the source rig, including hidden ancestors, in a fresh context.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(`http://127.0.0.1:${process.argv[2]||4291}/bilmagic-pack-and-ship.html`);
    const report=await p.evaluate(async()=>{
      const {Scene,Vector3,Matrix4,Color}=await import('/bilmagic-media/studio/vendor/three.module.min.js');
      const {workshop}=await import('/bilmagic-media/studio/workshop.js');
      const {crew,companion}=await import('/bilmagic-media/studio/friends.js');
      const target=new Vector3(.029,.738,.195),matrix=new Matrix4(),color=new Color();
      let pairs=0,instances=0,poses=0,disposed=0;
      for(const [id,look] of Object.entries(playerCharacters))for(const breed of ['mochi','biscuit','luna']){
        const scene=new Scene(),k=workshop(scene,false),group=k.group(scene);
        const human=crew(group,k,id,{...look,scarf:'#ba4236',pack:'#b57627'}),dog=companion(group,k,breed,breed,true);
        dog.root.position.set(-.61,0,.05);dog.root.rotation.y=.83;
        const sync=k.batchActors(group),batch=group.children.find(n=>n.isInstancedMesh);
        batch.addEventListener('dispose',()=>disposed++);
        for(const [t,u] of [[0,0],[.63,.5],[1.65,1],[3.75,0]]){
          human.root.position.set(.78,.021,.18);human.root.rotation.y=-1.2+.13*(1-u);
          human.pose(t,u,target,1-u,t,u);dog.pose(t,u,target,u);sync();scene.updateMatrixWorld(true);
          const uploaded=batch.instanceColor.version;
          human.pose(t+.01,u,target,1-u,t+.01,u);dog.pose(t+.01,u,target,u);sync();scene.updateMatrixWorld(true);
          if(uploaded!==batch.instanceColor.version)throw Error('A pose-only change must not refresh the colour buffer');
          if(!target.equals(new Vector3(.029,.738,.195)))throw Error('Contact target mutated');
          let count=0;
          group.traverseVisible(n=>{
            if(!n.isMesh||n.layers.isEnabled(0))return;
            batch.getMatrixAt(count,matrix);batch.getColorAt(count,color);
            if(n.geometry!==batch.geometry||!matrix.elements.every((v,i)=>Math.abs(v-n.matrixWorld.elements[i])<1e-6)||
               !['r','g','b'].every(key=>Math.abs(color[key]-n.material.color[key])<1e-6))throw Error(`Invalid transform/colour: ${id} ${breed} ${t}`);
            count++;
          });
          if(count!==batch.count||count<30)throw Error(`${id} ${breed}: missing or stale instance`);
          instances+=count;poses++;
        }
        pairs++;k.dispose();
      }
      return {pairs,instances,poses,disposed};
    });
    console.log(report);assert.deepEqual(errors,[]);assert.equal(report.pairs,21);assert.equal(report.disposed,report.pairs);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
