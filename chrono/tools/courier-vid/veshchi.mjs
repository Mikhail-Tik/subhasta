// Use the Vite development origin, then encode these 264 frames at 24 fps. See briefs/gonets-vid/noch.
import {chromium} from 'playwright';
import fs from 'node:fs';
const base=process.argv[2]||'http://127.0.0.1:5188';
const out=(process.argv[3]||'reel')+'/';
fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME_PATH,env:{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'2'},args:['--enable-webgl','--ignore-gpu-blocklist','--enable-gpu','--disable-software-rasterizer','--use-gl=angle','--use-angle=gl-egl','--disable-vulkan','--disable-dev-shm-usage','--disable-gpu-watchdog']});
try{
const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
p.on('pageerror',e=>console.log('ERR',e.message));
p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,150))});
await p.route(base+'/film',r=>r.fulfill({status:200,contentType:'text/html',body:'<style>canvas{width:1280px;height:720px}body{margin:0}</style><canvas id="fold"></canvas>'}));
await p.goto(base+'/film');
const samples=await p.evaluate(async()=>{
 const dir='/src/field3d/courier/';
 const get=n=>import(dir+n+'.ts');
 const [{wardrobe},{closeUp},{exhibition},{shotSound}]=await Promise.all(['skins','pouchModel','flintScene','flintMotion'].map(get));
 const src=await (await fetch(dir+'pouchModel.ts')).text();
 const m=src.match(/from ["']([^"']*\/three\.js[^"']*)["']/);
 const T=await import(m?m[1]:'/node_modules/three/build/three.module.js');
 const {maps}=await wardrobe();
 const a=new AbortController(),model=closeUp(fold,maps,a.signal);model.size();
 const display=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 const demo=exhibition();display.setSize(1280,720);demo.camera.aspect=16/9;demo.camera.updateProjectionMatrix();
 const output=document.createElement('canvas');output.width=1280;output.height=720;
 const c=output.getContext('2d',{alpha:false});
 const glow=c.createRadialGradient(530,280,30,560,310,786);
 glow.addColorStop(0,'#593421');glow.addColorStop(.6,'#2a1a13');glow.addColorStop(1,'#0a0807');
 const smooth=(x,y,z)=>{let q=Math.min(1,Math.max(0,(z-x)/(y-x)));return q*q*(3-2*q)};
 window.reel=(index)=>{
   const s=index/24;
   c.fillStyle=glow;c.fillRect(0,0,1280,720);
   const bag=s<5.5;
   let object;
   if(bag){
     const step=smooth(.32,1.54,s)+smooth(1.95,3.14,s);
     const angle=.26*Math.sin(s*1.8-.66)+.16*smooth(3.5,4.6,s);
     model.render(step,angle,-.067*Math.sin(s*2.3),false);
     object=fold;
   } else {
     const t=Math.max(0,s-7.55);
     const zoom=smooth(6.03,7.38,s);
     demo.pose(t,zoom,-.04+.066*Math.sin(s*1.97),.12*Math.sin(s*2));
     demo.draw(display);
     object=display.domElement;
   }
   c.save();c.globalAlpha=smooth(0,.21,s)*(1-smooth(5.24,5.5,s)+smooth(5.5,5.76,s))*(1-smooth(10.46,10.96,s));
   if(bag)c.drawImage(object,54,5,1172,659);else c.drawImage(object,0,0);
   c.restore();
   c.fillStyle='#efdbb7';c.textAlign='center';c.font='24px Georgia, serif';
   c.fillText(bag?'Сумка гонца   ·   Реконструкция':'Кремнёвое ружьё   ·   Реконструкция выстрела',640,682);
   return output.toDataURL('image/jpeg',.946).split(',')[1];
 };
 return [...shotSound(48000)];
});
fs.writeFileSync(out+'sound.f32',Buffer.from(new Float32Array(samples).buffer));
for(let i=0;i<264;i++){
 const jpg=await p.evaluate(i=>window.reel(i),i);
 fs.writeFileSync(out+i+'.jpg',Buffer.from(jpg,'base64'));
 if(i%24===0)console.log('frame',i);
}
}finally{await b.close()}
