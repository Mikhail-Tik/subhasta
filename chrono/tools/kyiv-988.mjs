// Run next to the Vite dev server. Uses the actual world, clock, lighting and
// drawing buffer. Only the camera changes for the close views.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = process.env.SHOTS || 'briefs/kyiv-988/shag-2';
mkdirSync(root,{recursive:true});
const browser = await chromium.launch({ executablePath:process.env.CHROME_PATH,
  args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
try {
  const page = await browser.newPage({viewport:{width:1920,height:1080},reducedMotion:'reduce'});
  page.setDefaultTimeout(260000);
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error' && !m.text().includes('404')) errors.push(m.text());});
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
    console.log(file);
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
    console.log(file);
  };
  if(!process.argv.includes('--journey')){
    await shot('title');
    for(const id of ['after','water','little-son','grandfather','mother','cold','sister','uncle']) {
      if(!process.env.ONLY || process.env.ONLY.split(',').includes(id)) await close(id,['mother','little-son','grandfather','cold','sister','uncle'].indexOf(id));
    }
  }
  if(errors.length) throw Error(errors.join('\n'));
} finally {await browser.close();}
