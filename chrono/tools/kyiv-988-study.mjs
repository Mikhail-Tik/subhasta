// Same game, same route, same lenses. Captures the actual WebGL buffer.
// Camera coordinates are in the original room's metres. Do not move objects.
import {writeFileSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
export async function studyViews(page,root){
  const sixth=process.argv.includes('--pairs6');
  const fifth=sixth||process.argv.includes('--pairs5');
  const reference=process.env.LENSES?JSON.parse(readFileSync(process.env.LENSES,'utf8')):{};
  const liveIDs=['fog01','fog06','canopy','infant','bundle','fingers','sand','seam','haze','feet','toe','air','blue','bank-eye','ward'];
  const list={}, wanted=process.env.ONLY?process.env.ONLY.split(','):null;
  const cmd=key=>page.locator('[data-journey="'+key+'"]').click({force:true});
  if(fifth)console.log('Geometry',await page.evaluate(()=>{
    const counts={};
    window.take.scene.traverse(o=>{
      if(!o.geometry)return;
      const name=o.name||o.parent?.name||o.type;
      counts[name]=(counts[name]||0)+(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
    });
    return Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,21);
  }));
  const origin=await page.evaluate(async()=>{
    const {scene,camera}=window.take;
    const {kyiv988}=await import('/src/data/eras/timemachine/kyiv-988.ts');
    const {at}=await import('/src/field3d/room/confluence/walk.ts');
    const r=window.__chrono.stage.renderer, render=r.render;
    window.study={kyiv988,at,current:camera};
    r.render=function(s,cam){
      if(s===scene&&!r.getRenderTarget()) window.study.current=cam.clone();
      return render.apply(this,arguments);
    };
    return performance.now();
  });
  let time=origin;
  async function advance(dt){
    time+=dt*1000;
    const report=await page.evaluate(async now=>{
      const room=window.__chrono.standalone, canvas=document.querySelector('.rm-host canvas');
      const old=canvas.dataset.frame;
      for(let i=0;canvas.dataset.frame===old;i++){
        room.wait(false);
        try{room.draw(now,false);}finally{room.wait(true);}
        if(i>3000)throw Error('no frame');
        if(canvas.dataset.frame===old)await new Promise(done=>setTimeout(done,25));
      }
      return [+canvas.dataset.triangles,+canvas.dataset.calls];
    },time);
    if(report[0]>3000000||report[1]>200)throw Error('Journey budget exceeded '+[dt,...report]);
    console.log('t',Math.round((time-origin)/10)/100,...report);
  }
  async function snap(id){
    if(wanted&&!wanted.includes(id))return;
    const live=liveIDs.includes(id)||['forest','reveal','branch','trunk','slope','rail','hand','touch','enter','turn'].includes(id);
    if(live)await page.screenshot({path:join(root,id+'.jpg'),quality:97});
    const {jpg,...report}=await page.evaluate(async ({id,lens,live})=>{
      const {scene,exposure,curve}=window.take,{kyiv988,at,current}=window.study;
      const r=window.__chrono.stage.renderer,cam=current.clone(),p=cam.position.clone();
      const people=kyiv988.people;
      if(['mother','grandfather','little-son','priest-1','guest','uncle','father','friends'].includes(id)){
        const f=people.find(f=>f.id===id),h=f.height/1.7;
        const a=f.turn*Math.PI/180+({mother:.67,grandfather:-.49,'little-son':-1.02,'priest-1':.28,guest:-.35,uncle:.53,father:-.36,friends:.45})[id];
        const d=(id==='priest-1'?1.34:1.02)*h;
        p.set(f.at[0],1.557*h-(f.depth||0),f.at[1]);
        if(id==='priest-1')p.y-=.093;
        cam.position.set(p.x-d*Math.sin(a),p.y+(id==='priest-1'?-.443:id==='mother'?-.088:.041)*h,p.z-d*Math.cos(a));
        cam.lookAt(p);cam.fov=25.2;
      } else if(['potter','woman','elder'].includes(id)){
        const [name,height,yaw]=id==='potter'?['Гончар',1.69,.25]:id==='elder'?['Старик у поворота',1.63,-.29]:['Женщина с ребёнком',1.59,.63];
        const target=scene.getObjectByName(name);
        p.copy(target.position);p.y+=1.548*height/1.7;
        const a=target.rotation.y+yaw;
        cam.position.set(p.x-.93*Math.sin(a),p.y+(id==='woman'?-.082:.022),p.z-.93*Math.cos(a));
        cam.lookAt(p);cam.fov=26;
      } else if(id==='old-hands'){
        cam.position.set(1.46,1.22,2.19);cam.lookAt(.806,1.09,1.984);cam.fov=29;
      } else if(id==='reach'){
        cam.position.set(-2.3,4.08,9.45);cam.lookAt(28,-.08,9.13);cam.fov=22;
      } else if(id==='water'){
        cam.position.set(9.54,.24,4.977);cam.lookAt(6.63,-.237,5.19);cam.fov=31;
      } else if(id==='linen'){
        cam.position.set(9.32,.32,5.28);cam.lookAt(8.86,.17,6.37);cam.fov=36;
      } else if(id.startsWith('roof')){
        const i=Number(id.slice(4)),t=[97,101,119][i],k=i===1?1:-1;
        cam.position.copy(at(t-1.48,'road',k*2.75));cam.position.y+=3.52;
        p.copy(at(t,'road',k*9.65));p.y+=2.38;cam.lookAt(p);cam.fov=37;
      }
      // At the turn we must compare the old direction even if the journey
      // now goes on. Replay the saved observer pose, never adjust the actors.
      if(lens){
        cam.position.fromArray(lens.from);cam.quaternion.fromArray(lens.q);cam.fov=lens.fov;
      }
      cam.near=.034;cam.updateProjectionMatrix();cam.updateMatrixWorld();
      if(live&&!lens){
        return {jpg:null,from:cam.position.toArray(),q:cam.quaternion.toArray(),fov:cam.fov};
      }
      const clock=scene.getObjectByName('Семьи у воды').userData.clock;
      const prev=[clock.value,r.toneMappingExposure,r.toneMapping];
      if(!live)clock.value=.2;r.toneMappingExposure=exposure;r.toneMapping=curve;
      r.info.reset();r.render(scene,cam);
      const jpg=r.domElement.toDataURL('image/jpeg',.97).split(',')[1];
      [clock.value,r.toneMappingExposure,r.toneMapping]=prev;
      return {jpg,from:cam.position.toArray(),q:cam.quaternion.toArray(),fov:cam.fov};
    },{id,lens:reference[id],live});
    if(fifth&&live&&jpg)await page.screenshot({path:join(root,id+'.jpg'),quality:97});
    if(!live)writeFileSync(join(root,id+'.jpg'),Buffer.from(jpg,'base64'));
    list[id]=report;console.log(id,report.from);
  }
  // The priest uses the shared fine head, scheduled during the preceding frames.
  await page.waitForTimeout(1900);
  await advance(0);await advance(.1);
  for(const id of ['wide','mother','grandfather','little-son','water','linen',...(sixth?['guest','uncle','father','friends','reach']:[])])await snap(id);
  if(!wanted||wanted.includes('priest-1')){
    // Shared head selection follows the position of the previous frame.
    for(let n=0;n<2;n++){
      await snap('priest-1');await advance(.1);
    }
    await snap('priest-1');
  }
  if(sixth)await snap('old-hands');
  if(fifth){
    await cmd('begin');await advance(0);await advance(13.5);
    await cmd('next');await advance(36.5);
    await cmd('birches');await advance(48.5);
    await cmd('next');await advance(44);await snap('fog01');
    await advance(3);await snap('canopy');
    await advance(2);await snap('fog06');
    await advance(2);await snap('haze');
    await advance(1.5);await cmd('talk');await advance(1.1);await snap('infant');await snap('woman');
    await advance(4.9);await cmd('act');await advance(.9);await snap('bundle');
    await advance(1.35);await snap('fingers');await advance(2.25);
    await cmd('next');await advance(1);await snap('sand');await advance(1.55);await snap('seam');
    await advance(11.45);await cmd('shoes');await advance(1);await snap('feet');await advance(.35);await snap('toe');
    await advance(1.65);await cmd('touch');await advance(1.6);await snap('touch');await advance(.82);await snap('hand');await advance(1.58);
    await cmd('river');await advance(7.4);await snap('air');await advance(4.4);await snap('blue');
  }else if(!wanted || wanted.some(i=>!list[i])){
    await cmd('begin');await advance(0);await advance(13.5);await cmd('talk');await advance(1.2);await snap('elder');
    await cmd('next');await advance(3);await snap('reveal');
    await advance(14.1);await snap('rail');
    await advance(7.9);await snap('slope');
    await advance(13);await cmd('birches');await advance(14);await snap('forest');
    await advance(3.21);await snap('branch');await advance(12.59);await snap('trunk');
    await advance(26);await cmd('talk');await advance(1.1);await snap('potter');
    for(let i=0;i<3;i++)await snap('roof'+i);
    await cmd('next');await advance(52);await cmd('talk');await advance(1.1);await snap('woman');
    await cmd('next');await advance(13);await cmd('shoes');await advance(3);
    await cmd('touch');await advance(1.6);await snap('touch');
    await advance(.83);await snap('hand');await advance(1.6);
    await cmd('river');await advance(4.6);await snap('enter');await advance(7.9);await snap('turn');
  }
  writeFileSync(join(root,'cameras.json'),JSON.stringify(list,null,2)+'\n');
}
