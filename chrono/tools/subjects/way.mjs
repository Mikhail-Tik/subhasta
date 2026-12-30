/* tools/subjects/way.mjs — films the way down to Lomonosov's house for src/subjects/pictures/way-*.mp4: the project's own scene of 1752
   (data/eras/timemachine/lomonosov-1752.ts), its yard and the island round it, on a clock of its own, so that every picture is a
   thirtieth of a second however long it takes to draw. The first picture is the one before the camera is set: leave it out.

     URL=http://127.0.0.1:8123/chrono/index.html FULL=1 [TALL=1] CHROME_PATH=… node tools/subjects/way.mjs
     ffmpeg -framerate 30 -start_number 1 -i /tmp/way/%04d.png -c:v libx264 -crf 25 -preset veryslow -pix_fmt yuv420p -movflags +faststart -an way-wide.mp4 */
import { createRequire } from 'node:module';
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const url = process.env.URL;
if (!url) throw new Error('URL of the page is wanted');
const shimmed = ()=>{ if(window.top!==window) return; const G=WebGL2RenderingContext.prototype; G.clientWaitSync=function(){ this.finish(); return this.CONDITION_SATISFIED; }; let on=false,t=0,base=0; const R=window.requestAnimationFrame.bind(window),C=window.cancelAnimationFrame.bind(window),N=performance.now.bind(performance),S=window.setTimeout.bind(window),X=window.clearTimeout.bind(window),I=window.setInterval.bind(window),D=Date.now.bind(Date);
  let raf=new Map(),tm=new Map(),id=1e6;
  performance.now=()=>on?t:N(); Date.now=()=>on?base+t:D();
  window.requestAnimationFrame=f=>{ if(!on){ return R(x=>{ if(on){ raf.set(++id,f);} else f(x);}); } raf.set(++id,f); return id; }; window.cancelAnimationFrame=i=>{ raf.delete(i); C(i); };
  window.setTimeout=(f,ms=0,...a)=>{ if(!on||ms<=0) return S(f,ms,...a); tm.set(++id,{at:t+ms,f:()=>f(...a)}); return id; }; window.clearTimeout=i=>{ tm.delete(i); X(i); };
  const V=HTMLMediaElement.prototype,pp=V.play,PD=Object.getOwnPropertyDescriptor(V,'paused'); V.play=function(){ if(!on||this.tagName!=='VIDEO') return pp.call(this); this.__go=0.0001; return Promise.resolve(); }; Object.defineProperty(V,'paused',{get(){ return this.__go?false:PD.get.call(this); }});
  const held=new WeakSet();
  window.__film={ start(){ t=N(); base=D()-t; on=true; }, step(ms){ t+=ms;
      for(const v of document.querySelectorAll('video')) if(v.__go){ v.__go+=ms/1000; if(v.__go>=v.duration-.034){ v.currentTime=v.duration-.034; v.__go=0; v.dispatchEvent(new Event('ended')); } else v.currentTime=v.__go; }
      for(const a of document.getAnimations()){ if(a.playState==='finished'||a.playState==='idle') continue; if(!held.has(a)){ held.add(a); a.pause(); a.__t=0; a.currentTime=0; continue; } const e=a.effect.getComputedTiming().endTime; a.__t+=ms*(a.playbackRate||1); if(a.__t>=e) a.finish(); else a.currentTime=a.__t; }
      for(const [i,x] of [...tm]) if(x.at<=t){ tm.delete(i); try{x.f();}catch(e){console.error(e);} }
      const q=[...raf]; raf=new Map(); for(const [,f] of q) try{ f(t);}catch(e){console.error(e);} } }; };
/* city, roof, window: one smooth way through the poses, x y z bearing tilt lens */
const P=[[-62,30,20,66,-13,55],[-34,15,12.5,68,-12,55],[-19,7.2,6.5,75,-10,52],[-11.5,3.2,3.2,84,-6,48],[-8.6,2.3,2.5,90,-1,42]];
const way=(u)=>{ const n=P.length-1,s=Math.min(n-1e-6,u*n),i=Math.floor(s),t=s-i,g=k=>P[Math.max(0,Math.min(n,k))]; const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2); return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)); };
 const full=process.env.FULL, tall=process.env.TALL, N=full?64:8, [w,h]=tall?[540,1080]:full?[1440,810]:[480,270];
 const { chromium } = createRequire(import.meta.url)('playwright');
 const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] });
 const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage(); await p.addInitScript(shimmed); await p.goto(url + '#ground-lomonosov-lab-1752~s=yard'); await p.waitForFunction(()=>window.__chrono?.standalone?.see&&!window.__chrono.standalone.arriving,null,{timeout:170000}); await p.waitForTimeout(5000);
 await p.addStyleTag({content:'body *{visibility:hidden!important} canvas{visibility:visible!important}'});
 await p.evaluate(v=>window.__chrono.standalone.see({mode:'room',space:'yard',x:v[0],y:v[1],z:v[2],bearing:v[3],tilt:v[4],lens:v[5]}),P[1]); await p.waitForTimeout(w>1000?25000:9000);
 await p.evaluate(()=>{ const r=window.__chrono.stage.renderer,o=r.render.bind(r); window.__pose=null; r.render=(s,c)=>{ const v=window.__pose; if(v&&c.isPerspectiveCamera&&Math.abs(c.aspect-innerWidth/innerHeight)<.02){ const R=Math.PI/180; c.position.set(v[0],v[1],v[2]); c.rotation.set(v[4]*R,-v[3]*R,0,'YXZ'); c.fov=v[5]; c.updateProjectionMatrix(); c.updateMatrixWorld(true); } o(s,c); }; window.__film.start(); });
 const dir = join(tmpdir(), `way${tall ? '-tall' : ''}`); rmSync(dir,{recursive:true,force:true}); mkdirSync(dir, { recursive: true });
 for(let i=0;i<N;i++){ const u=i/(N-1),k=.35*u+.65*(1-Math.pow(1-u,1.9)); await p.evaluate(v=>{window.__pose=v;},way(k)); await p.evaluate(ms=>window.__film.step(ms),full?33.3:260); await p.waitForTimeout(20); await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.png`,timeout:180000}); }  await browser.close();
