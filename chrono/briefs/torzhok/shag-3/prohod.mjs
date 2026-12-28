// G-3. Use the packed scene and its own controls, including F-45's
// real DOM. Wait for the compositor for every frame that contains speech.
import { createRequire } from 'node:module';
import { mkdirSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const {chromium}=createRequire(import.meta.url)('playwright');
const base=new URL(process.env.CHRONO_URL||'http://127.0.0.1:4173/chrono/');
// F-45 memory.ts: errand, camp and the left wing of the field.
base.search='?torzhok=ride&take=1&dialogue=1&courier=01238';
base.hash='ground-torzhok-1812';
const dir=process.env.DIR||join(tmpdir(),'g3');
const fps=24, seconds=95;
const start=Number(process.env.FROM||0),count=Number(process.env.COUNT||fps*seconds-start);
const preview=process.argv.includes('--sample');
const frames=preview?[28.9,29.3,29.7,30,30.4,30.7,31,32,33,34,35,36,38,40,41,42,43,44,45,46,73,75,76,77,78,79,80,81,82,84,85,87,88,90,94,95,96,97,98]:
  Array.from({length:count},(_,i)=>(start+i)/fps);
const width=Number(process.env.W||1920),height=width*9/16;
const opt=['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'];
if(process.env.MESA)opt.push('--use-gl=angle','--use-angle=gl-egl','--disable-software-rasterizer','--ozone-platform=headless','--enable-gpu');
else opt.push('--use-gl=swiftshader');
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:opt});
const issues=[];
try{
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const client=await page.context().newCDPSession(page);
  page.on('pageerror',e=>{issues.push(e.message); console.error(e.message);});
  page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(-160));});
  page.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url());});
  let written=0;
  await page.exposeFunction('keepTorzhok',async(meta,jpeg)=>{
    const [i,clock,t,w,h,tri,calls,who,says]=meta;
    if(w!==width||h!==height||!calls||!tri||tri>3e6||calls>200)issues.push('Render '+meta);
    const name=preview?String(clock):String(i+start).padStart(5,'0');
    const data=jpeg||(await client.send('Page.captureScreenshot',{format:'jpeg',quality:97,fromSurface:true})).data;
    writeFileSync(join(dir,name+'.jpg'),Buffer.from(data,'base64'));
    written++;
    console.log(name,clock,t,tri,calls,who||'-',says.slice(0,30));
  });
  await page.addInitScript(({frames,preview})=>{
    const raf=window.requestAnimationFrame.bind(window);
    let last=0,i=0,blocked=false,acted=-1;
    const q=selector=>document.querySelector(selector);
    function press(selector,check){
      const el=q(selector);
      if(!el||!el.textContent.includes(check))throw Error(selector+' instead of '+check+': '+el?.textContent);
      el.click();
    }
    const set=[
      [36,'.rm-talk .rm-talk-opt','Тяжело'],
      [41,'.rm-talk-foot button:last-child','Отойти'],
      [80,'.rm-talk .rm-talk-opt','главнокомандующего'],
      [88,'.rm-talk .rm-talk-opt','Большое'],
      [95,'.rm-talk .rm-talk-go','Сложить'],
      [96,'.rm-desk .rm-talk-opt','Главнокомандующий'],
      [97,'.rm-desk .rm-talk-go','Положить']
    ];
    window.requestAnimationFrame=cb=>raf(function step(ts){
      const canvas=q('canvas[data-torzhok="ride"]');
      if(!canvas)return cb(ts);
      if(blocked)return raf(step);
      if(i===frames.length)return;
      const clock=frames[i], t=clock<=31?clock:clock<=42?31:Math.min(64,clock-11);
      const d=canvas.dataset;
      d.seek=String(t);d.clock=String(clock);d.pat='40.85';
      try{
        for(const [when,selector,check] of set)if(clock===when&&acted!==i){acted=i;press(selector,check);}
        cb(ts);
        if(!(+d.frame>last&&Math.abs(+d.time-t)<.0001))return;
        last=+d.frame;
        const who=q('.rm-talk:not([hidden]) .rm-talk-who')?.textContent||'';
        const says=q('.rm-talk:not([hidden]) .rm-talk-says')?.textContent||'';
        if((clock>=31&&clock<41||clock>=75&&clock<95)&&!who.includes('реконструкция'))throw Error('No caption at '+clock);
        const meta=[i,clock,t,canvas.width,canvas.height,+d.triangles,+d.calls,who,says];
        blocked=true;
        const done=()=>{blocked=false;window.finished=++i===frames.length;};
        const fail=e=>window.problem=String(e);
        if(who||q('.rm-desk:not([hidden])')){
          // One composite later, without a second scene draw.
          raf(()=>window.keepTorzhok(meta,null).then(done,fail));
        }else window.keepTorzhok(meta,canvas.toDataURL('image/jpeg',.972).split(',')[1]).then(done,fail);
      }catch(e){window.problem=String(e);}
    });
  },{frames,preview});
  await page.goto(base.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.finished||window.problem,undefined,{timeout:14400000,polling:400});
  const err=await page.evaluate(()=>window.problem);
  if(err)issues.push(err);
  if(written!==frames.length)issues.push('Saved '+written+' of '+frames.length);
  if(issues.length)throw Error(issues.join('\n'));
}finally{await browser.close();}
