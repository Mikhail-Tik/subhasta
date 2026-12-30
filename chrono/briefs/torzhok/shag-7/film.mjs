// G-7. Use the packed scene and its own controls, including F-45's
// real DOM. Wait for the compositor for every frame that contains speech.
import { createRequire } from 'node:module';
import { mkdirSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const {chromium}=createRequire(import.meta.url)('playwright');
const base=new URL(process.env.CHRONO_URL||'http://127.0.0.1:4173/chrono/');
// F-45 memory.ts: errand, camp and the left wing of the field.
base.search='?all&torzhok=ride&take=1&dialogue=1&courier=01238';
if(process.env.HORSE)base.searchParams.set('mount','horse');
base.hash='ground-torzhok-1812';
const dir=process.env.DIR||join(tmpdir(),'g3');
const fps=30, seconds=148;
const start=Number(process.env.FROM||70*fps),count=Number(process.env.COUNT||fps*seconds-start);
const preview=process.argv.includes('--sample');
const hush=!!process.env.HUSH;
// A partial run still needs the same choices, clock, and time to settle
// before the overlap check with the continuous run. Keep the same absolute
// frame numbers for the warmup and the selected span.
const cues=[0,31,35,36,40,41,43,49,59,70,71.4,75,79,80,87,88,94,95,96,97,98,99,100,101,102,116,135.9,137,139];
const selected=preview?(process.env.SHOTS||'0 4 10 16 22 24 25 31 33 36 37 37.5 38 39 40 41 42 43 49 57 62 68 71 74 75 79 80 81 83 85 88 89 90 91 92 93 94 95 95.5 96 97 98 99 100 101 102 104 105 106 107 108 109 110 111 112 114 115 116 118 120 122 124 126 127').split(' ').map(Number):
  [...cues.filter(at=>at*fps<start),...Array.from({length:count},(_,i)=>(start+i)/fps)];
// An input reaches the controls between renders, against the previous
// scene clock. In a sparse preview include the same frame before the reply.
const frames=selected.flatMap((t,i)=>t===139&&selected[i-1]!==4169/30?[4169/30,t]:[t]);
const width=Number(process.env.W||1280),height=width*9/16;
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
  page.on('response',r=>{if(r.status()>=400){ console.error(r.status(),r.url());issues.push(r.status()+' '+r.url()); }});
  let written=0;
  await page.exposeFunction('keepTorzhok',async(meta,jpeg)=>{
    const [i,clock,t,w,h,tri,calls,who,says]=meta;
    if(w!==width||h!==height||!calls||!tri||tri>3e6||calls>200)issues.push('Render '+meta);
    const still=meta[9];
    const name=still?'pause-'+clock:preview?String(clock):String(Math.round(clock*fps)).padStart(5,'0');
    const data=jpeg||(await client.send('Page.captureScreenshot',{format:'jpeg',quality:97,fromSurface:true})).data;
    writeFileSync(join(dir,name+'.jpg'),Buffer.from(data,'base64'));
    if(!still)written++;
    console.log(name,clock,t,tri,calls,who||'-',says.slice(0,30));
  });
  await page.addInitScript(({frames,preview,hush,checks})=>{
    const raf=window.requestAnimationFrame.bind(window);
    let last=0,i=0,blocked=false,acted=-1;
    const q=selector=>document.querySelector(selector);
    function press(selector,check){
      const el=q(selector);
      if(!el||!el.textContent.includes(check))throw Error(selector+' instead of '+check+': '+el?.textContent);
      el.click();
    }
    const set=[
      hush?[36,'.rm-talk-hush','Промолчать']:[36,'.rm-talk .rm-talk-opt','Тяжело'],
      [41,'.rm-talk-foot button:last-child','Отойти'],
      [80,'.rm-talk .rm-talk-opt','главнокомандующего'],
      [88,'.rm-talk .rm-talk-opt','Большое'],
      [95,'.rm-talk-foot button:last-child','во двор'],
      hush?[139,'.way-prompt button:last-child','Промолчать']:[139,'.way-prompt button','бой']
    ];
    window.requestAnimationFrame=cb=>raf(function step(ts){
      const canvas=q('canvas[data-torzhok="ride"]');
      if(!canvas)return cb(ts);
      if(blocked)return raf(step);
      if(i===frames.length)return;
      const clock=frames[i], t=clock<=31?clock:clock<=42?31:clock<=75?clock-11:clock<=95?64:clock-31;
      const d=canvas.dataset;
      // The same lateral lean as a turn with the mouse. Look back once
      // after crossing the bridge, then follow the street into the dusk.
      const fade=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
      d.pan=String(-3.035*(fade((clock-129.31)/2.68)-fade((clock-132.99)/2.72)));
      d.seek=String(t);d.clock=String(clock);d.pat='40.85';
      try{
        for(const [when,selector,check] of set)if(clock===when&&acted!==i){acted=i;press(selector,check);}
        cb(ts);
        if(!(+d.frame>last&&Math.abs(+d.time-t)<.0001))return;
        last=+d.frame;
        if(q('.cg-newbuild'))throw Error('Build changed at '+clock);
        const who=q('.rm-talk:not([hidden]) .rm-talk-who')?.textContent||'';
        const says=q('.rm-talk:not([hidden]) .rm-talk-says')?.textContent||'';
        if((clock>=31&&clock<41||clock>=75&&clock<95)&&!who.includes('реконструкция'))throw Error('No caption at '+clock);
        if(clock>=136.5&&clock<139&&!q('.way-prompt:not([hidden])')?.innerText.includes('Что из армии'))throw Error('Missed question');
        if(clock===141&&Boolean(q('.way-prompt:not([hidden])')?.innerText.includes('Слышь'))===hush)throw Error('Wrong street reply');
        const meta=[i,clock,t,canvas.width,canvas.height,+d.triangles,+d.calls,who,says];
        blocked=true;
        const done=()=>{blocked=false;window.finished=++i===frames.length;};
        const fail=e=>window.problem=String(e);
        if(checks.includes(clock)){
          // Use the actual control and wait for layout and the compositor.
          // Keep the unchanged frame and the annotated view separately.
          const toggle=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyI',key:'i',bubbles:true,cancelable:true}));
          const raw=who||q('.way-prompt:not([hidden])')||q('[data-post-line]:not([hidden])')?null:canvas.toDataURL('image/jpeg',.972).split(',')[1];
          raf(()=>window.keepTorzhok(meta,raw).then(()=>{
            toggle();
            if(!q('.way-notes:not([hidden]) article'))throw Error('Pause failed');
            raf(()=>raf(()=>window.keepTorzhok([...meta,true],null).then(()=>{toggle();done();},fail)));
          }).catch(fail));
        }else if(who||q('.way-prompt:not([hidden])')||q('.rm-desk:not([hidden])')||q('[data-post-line]:not([hidden])')){
          // One composite later, without a second scene draw.
          raf(()=>window.keepTorzhok(meta,null).then(done,fail));
        }else window.keepTorzhok(meta,canvas.toDataURL('image/jpeg',.972).split(',')[1]).then(done,fail);
      }catch(e){window.problem=String(e);}
    });
  },{frames,preview,hush,checks:(process.env.NOTES||'71.4').split(' ').map(Number)});
  await page.goto(base.href,{waitUntil:'domcontentloaded'});
  if(process.env.DEBUG_G3)setTimeout(async()=>{
    if(!written&&!page.isClosed())console.log(await page.evaluate(()=>[location.href,document.body.innerText.slice(0,300),Object.entries(document.querySelector('canvas')?.dataset||{})]));
  },10000).unref();
  await page.waitForFunction(()=>window.finished||window.problem,undefined,{timeout:21600000,polling:400});
  const err=await page.evaluate(()=>window.problem);
  if(err)issues.push(err);
  if(written!==frames.length)issues.push('Saved '+written+' of '+frames.length);
  if(issues.length)throw Error(issues.join('\n'));
}finally{await browser.close();}
