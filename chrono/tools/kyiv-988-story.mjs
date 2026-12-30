// Run next to the Vite dev server. Uses the actual world, clock, lighting and
// drawing buffer. Only the camera changes for the close views.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root=process.env.SHOTS || 'briefs/kyiv-988/shag-3/after';
mkdirSync(root,{recursive:true});
const browser = await chromium.launch({ executablePath:process.env.CHROME_PATH,
  args:['--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-sandbox'] });
try {
  const width=Number(process.env.WIDTH||1920);
  const page = await browser.newPage({viewport:{width,height:Math.round(width*9/16)},reducedMotion:process.argv.includes('--film')||process.argv.includes('--last-minute')?'no-preference':'reduce'});
  page.setDefaultTimeout(260000);
  const errors=[];
  const streams=new Set();
  page.on('response',res=>{
    if(!res.ok())return;
    const track=res.url().match(/\/(valley|hum|riverbank|lapped|shore)(?:-[\w-]+)?\.mp3(?:\?|$)/);
    if(track)streams.add(track[1]);
  });
  page.on('pageerror',e=>{console.error(e);errors.push(String(e));});
  page.on('console',m=>{if(m.type()==='error' && !m.text().includes('404')){console.error(m.text().slice(0,960)); errors.push(m.text().slice(0,500));}});
  await page.routeWebSocket('**/*',()=>{});
  await page.addInitScript(()=>{
    localStorage.setItem('cg-ground-quality','high');
    localStorage.setItem('cg-fixed-resolution','1');
  });
  await page.goto((process.env.KYIV_URL || 'http://127.0.0.1:5145/')+'#ground-kyiv-988');
  await page.waitForSelector('.rm-host',{state:'attached'});
  await page.keyboard.press('Shift');
  await page.evaluate(()=>{
    const r=window.__chrono.stage.renderer, render=r.render;
    r.render=function(s,c){
      if(!window.freezeFrame && !r.getRenderTarget() && s.getObjectByName('Утро на реке')){
        window.take={scene:s,camera:c.clone(),exposure:r.toneMappingExposure,curve:r.toneMapping};
      }
      return render.apply(this,arguments);
    };
  });
  await page.waitForFunction(()=>{
    const d=document.querySelector('.rm-host canvas')?.dataset;
    return window.take && +d?.frame>=4 && d?.arriving==='false';
  });
  await page.evaluate(()=>{window.freezeFrame=true;window.__chrono.standalone.wait(true);});
  const shot=async(name)=>{
    const file=join(root,name+'.jpg');
    await page.screenshot({path:file,quality:96});
    console.log(new Date().toISOString().slice(11,23),file);
  };
  const close=async(id,index)=>{
    const data=await page.evaluate(async([id,i])=>{
      const {scene,camera:cam,exposure,curve}=window.take;
      const camera=cam.clone(),r=window.__chrono.stage.renderer, old=[r.toneMappingExposure,r.toneMapping];
      if(id==='water'){
        camera.position.set(9.54,.24,4.977);
        camera.lookAt(6.63,-.237,5.19);camera.fov=31;
      } else if(id!=='after'){
        const {kyiv988}=await import('/src/data/eras/timemachine/kyiv-988.ts');
        const {rng,seedOf}=await import('/src/field3d/room/wind.ts');
        const f=kyiv988.people.find(f=>f.id===id), rand=rng(seedOf(id)); rand();
        const h=(f.height??1.68)/1.7,yaw=f.turn*Math.PI/180;
        const turn=f.holds?.35:id==='little-son'?-.8:id==='grandfather'?-.12:rand()*.84-.42;
        const nod=f.holds?-.49:f.years<13?.23:id==='cold'?-.26:rand()*.38-.22;
        const p=camera.position.clone().set(f.at[0]-.012*h*Math.sin(yaw),1.573*h-f.depth,f.at[1]-.012*h*Math.cos(yaw));
        const angle=yaw+turn+[.44,-.22,-.33,-.28,.29,.36][i], d=.852*h*(f.years<11?1.155:1);
        camera.position.set(p.x-d*Math.sin(angle),p.y+d*nod*.11+.049,p.z-d*Math.cos(angle));
        camera.lookAt(p);camera.fov=27;
      }
      // One common quiet moment, between blinks. Keep the arrival time for the pair.
      const clock=scene.getObjectByName('Семьи у воды').userData.clock;
      const time=clock.value;
      if(id!=='after' && id!=='water') clock.value=.2;
      camera.near=.025;camera.updateProjectionMatrix();camera.updateMatrixWorld();
      r.toneMappingExposure=exposure;r.toneMapping=curve;
      r.info.reset();r.render(scene,camera);
      clock.value=time;
      const image=r.domElement.toDataURL('image/jpeg',.965);
      [r.toneMappingExposure,r.toneMapping]=old;
      return image.split(',')[1];
    },[id,index]);
    const file=join(root,id+'.jpg');
    writeFileSync(file,Buffer.from(data,'base64'));
    console.log(new Date().toISOString().slice(11,23),file);
  };
  const study=process.argv.includes('--detail');
  if(study){
    const {studyViews}=await import('./kyiv-988-study.mjs');
    await studyViews(page,root);
  }
  const film=process.argv.includes('--film');
  const portrait=process.argv.includes('--portrait');
  if(portrait){
    const {portraitStudy}=await import('./kyiv-988-portrait.mjs');
    await portraitStudy(page,root);
  }else if(film){
    const {record}=await import('./kyiv-988-record.mjs');
    await record(page,root);
  }else if(!study)await shot('title');
  if(!study && !film && !portrait && (!process.argv.includes('--journey')||process.argv.includes('--all'))){
    for(const id of ['after','water','little-son','grandfather','mother','cold','sister','uncle']) {
      if(!process.env.ONLY || process.env.ONLY.split(',').includes(id)) await close(id,['mother','little-son','grandfather','cold','sister','uncle'].indexOf(id));
    }
  }
  if(process.argv.includes('--journey')||process.argv.includes('--all')){
    const control=async(key)=>{
      const locator=page.locator('[data-journey="'+key+'"]');
      await locator.waitFor({state:'visible',timeout:5000});
      await locator.click({force:true});
    };
    let clock=await page.evaluate(()=>performance.now());
    async function frame(seconds,name){
      clock+=seconds*1000;
      const record=await page.evaluate(async now=>{
        const room=window.__chrono.standalone, canvas=document.querySelector('.rm-host canvas');
        const was=canvas.dataset.frame;
        for(let i=0;i<3500;i++){
          room.wait(false);
          try{room.draw(now,false);}finally{room.wait(true);}
          if(canvas.dataset.frame!==was)break;
          await new Promise(r=>setTimeout(r,30));
        }
        if(canvas.dataset.frame===was)throw Error('No frame');
        const {mode,meeting,end,lane,view}=document.querySelector('.river-view').dataset;
        return [mode,meeting,end,lane,view,+canvas.dataset.triangles,+canvas.dataset.calls];
      },clock);
      console.log(name||'step',record.join(' '));
      if(record[5]>3e6||record[6]>200) errors.push('budget '+name+': '+record[5]+' / '+record[6]);
      if(name==='descent' && record[4]!=='back')errors.push('Camera did not switch');
      if(name==='bank'||name==='river')if(record[2]!==name)errors.push('Missing ending');
      if(name)await shot(name);
      return record[0];
    }
    await control('begin');
    await frame(0,'start');
    await control('camera');
    await frame(5,'descent');
    await control('camera');
    await frame(8);
    await control('talk');
    await frame(1.1,'elder');
    await control('act');
    await frame(1.4,'perun');
    await control('next');
    await frame(3,'reveal');
    await frame(15,'bend');
    await frame(18);
    await control('talk');
    await frame(1.1,'guard');
    await control('act');await control('birches');
    await frame(20,'birches');
    await frame(28);
    await control('talk');
    await frame(1,'potter');
    await control('act');
    await frame(1.4,'find');
    await control('next');
    await frame(43.1,'companions');
    await frame(8.9);
    await control('talk');
    await frame(1.1,'woman');
    await control('act');
    await frame(1.31,'help');
    await control('next');
    await frame(8.8,'passage');
    await frame(4.2,'foreshore');
    await control('shoes');await frame(1.2,'shoes');
    await control('touch');await frame(1.6,'touch');
    await control('river');await frame(4.6,'enter');
    await frame(3,'before-turn');await frame(6.1,'crown');await frame(.5,'river');
    async function samples(name,t,times){
      for(const at of times){
        await frame(at-t,name+at);t=at;
      }
    }
    await samples('r',14.2,[16,18,21,24,27,30,33,34.4,35,35.8,36.4,37.2,38,39.1,40.6,41.4,42,43.4,44,45.5,46,48,51,53,55,58,61,64,66,69,72,74,76]);
    await control('again');await frame(0);
    for(let j=0;j<4;j++){await frame(65);await control('next');}
    await frame(30);
    await control('bank');await frame(3,'b3');await frame(6,'b9');await frame(5,'bank');
    await samples('b',14,[17,19,21,24,27,30,34,35.5,37,39,42,43.5,45,46.1,48,51,53,55,56,57,58,59,60,61,62,62.6,63,64,65,66,67,70,76]);
    await control('return');await frame(.1);
    console.log('Звук',...streams);
    if(streams.size!==5)errors.push('Failed to load all five sound layers');
  }
  if(errors.length) throw Error(errors.join('\n'));
} finally {await browser.close();}
