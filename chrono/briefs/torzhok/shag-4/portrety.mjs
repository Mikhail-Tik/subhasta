// G-3. Five close views relative to the skull, as in step 3. For the sixth
// exposure use the exact old desk camera before the keeper stands up.
import { createRequire } from 'node:module';
import { mkdirSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const {chromium}=createRequire(import.meta.url)('playwright');
const url=new URL(process.env.CHRONO_URL||'http://127.0.0.1:4173/chrono/');
url.search='?torzhok=ride&take=1';
url.hash='ground-torzhok-1812';
const dir=process.env.DIR||join(tmpdir(),'station-portraits');
mkdirSync(dir,{recursive:true});
const times=[
  [22,'face-master','torzhok-master'],[22,'face-driver','torzhok-driver'],
  [46,'face-wife','keeper-wife'],[22,'face-grisha','torzhok-groom'],
  [45.2,'face-smith','wheelwright'],[64,'desk-seated','oldDesk']
];
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:[
  '--no-sandbox','--ignore-gpu-blocklist','--enable-webgl','--enable-unsafe-swiftshader',
  '--use-gl=angle','--use-angle=gl-egl','--disable-software-rasterizer','--ozone-platform=headless','--enable-gpu'
]});
const issues=[];
try{
  const p=await browser.newPage({viewport:{width:1920,height:1080},reducedMotion:'reduce'});
  p.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url());});
  p.on('pageerror',e=>issues.push(String(e)));
  await p.exposeFunction('storeFrame',(s,meta)=>{
    const [name,tri,calls,w,h]=meta;
    if(w!==1920||h!==1080||!tri||!calls||tri>3e6||calls>200)issues.push('Render '+meta);
    writeFileSync(join(dir,'after-'+name+'.jpg'),Buffer.from(s.split(',')[1],'base64'));
    console.log(...meta);
  });
  await p.addInitScript(times=>{
    let n=0,j=0,done=0;
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=cb=>raf(t=>{
      const canvas=document.querySelector('canvas[data-torzhok]'),d=canvas?.dataset;
      const row=times[j];
      if(!row||!d){cb(t);return;}
      const r=window.__chrono.stage.renderer;
      if(!window.actorHook){
        window.actorHook=true;
        const render=r.render.bind(r);
        r.render=(s,c)=>{
          const mark=canvas.dataset.shot;
          if(mark==='oldDesk'&&c.isPerspectiveCamera&&s.getObjectByName('torzhok-master')){
            const bob=.006*Math.sin(64*1.93);
            c.position.set(-.36,1.705+bob,-7.57);
            c.rotation.set(-.084+.015+.18*bob,1.54-.134,0,"YXZ");
            c.fov=43;
            c.updateProjectionMatrix();
            c.updateMatrixWorld(true);
          }
          if (mark!=='oldDesk'&&c.isPerspectiveCamera&&s.getObjectByName(mark)?.getObjectByName('Boots')){
            let m=s.getObjectByName(mark);
            let bone=m.getObjectByName('skull');
            let arm=m.getObjectByName('Boots').skeleton;
            bone.updateWorldMatrix(true,false);
            let inv=arm.boneInverses[arm.bones.indexOf(bone)];
            let p=(x,y,z)=>bone.localToWorld(c.position.clone().set(x,y,z).applyMatrix4(inv));
            let to=p(0,1.607,.09);
            let a=({'torzhok-master':-.21,'torzhok-driver':.19,'wheelwright':-.16,'torzhok-groom':-.22,'keeper-wife':.15})[mark]||0;
            c.position.copy(p(Math.sin(a)*1.29,1.651,.09+Math.cos(a)*1.29));
            c.lookAt(to);c.fov=19;c.updateProjectionMatrix();c.updateMatrixWorld(true);
          }
          return render(s,c);
        };
      }
      d.seek=String(row[0]);
      d.shot=row[2];
      cb(t);
      if(+d.frame>n&&Math.abs(+d.time-row[0])<.0001){
        n=+d.frame;
        j++;
        const meta=[row[1],+d.triangles,+d.calls,canvas.width,canvas.height];
        window.storeFrame(canvas.toDataURL('image/jpeg',.972),meta).then(()=>{window.all=++done===times.length;});
      }
    });
  },times);
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.all,undefined,{timeout:450000,polling:500});
  if(issues.length)throw Error(issues.join('\n'));
}finally{await browser.close();}
