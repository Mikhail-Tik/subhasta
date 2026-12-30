// Run in chrono/ against the packed build. See README.md for the server and encoder.
// With no flags, measure the route without a screenshot, a readPixels or an audio seek.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const { chromium } = createRequire(import.meta.url)('playwright');
const url = new URL(process.env.CHRONO_URL || 'http://127.0.0.1:4173/chrono/');
url.search = '?torzhok=ride&take=1';
if(process.env.HORSE)url.searchParams.set('mount','horse');
url.hash = 'ground-torzhok-1812';
const output = process.env.DIR || join(tmpdir(), 'torzhok');
const film = process.argv.includes('--film');
const cold = process.argv.includes('--cold');
const capture = cold || film || process.argv.includes('--stills');
const fps = 30, seconds = 117;
const start = Number(process.env.FROM || 0), count = Number(process.env.COUNT || fps * seconds - start);
if (start < 0 || count < 1 || count + start > fps * seconds) throw Error('Invalid frame range');
const shots = [
  ['entry-1',0], ['entry-2',4.7], ['entry-3',8.7], ['entry-4',11.5], ['entry-5',15.6], ['entry-6',19.5],
  ['after',22], ['master',22,'master'], ['driver',22,'driver'], ['dismount',26.8], ['ground',28.8],
  ['hand',31.9], ['lead',36.8], ['yard',39.6], ['porch',46.2], ['passage',50], ['room',54.7],
  ['window',55.9], ['table',64], ['face',64,'face'],
];
// Study both sides of each portal as well as the changes of viewpoint, a handoff and a turn.
const samples = [0,1,3,4.7,6,7.5,8.7,9,11.5,13,15.6,17,18,19.5,21,22,23,24,24.9,25,26.8,27.5,28.8,
  29.6,31,31.9,33,34.5,35.9,36.8,38,39.6,41,42,43.95,44,45.2,46.2,47.3,48.45,48.5,48.56,
  49.5,50,51.9,52.75,52.8,52.9,53.1,54.7,55.9,57,58,59.5,61,62.5,64,64.5,65,65.85,66,66.04,66.18,66.54,67,67.5,68,68.1,68.7,69,70.5,71,72,73,74,75,76,77,78,79,80,80.3,81,82,83.5,84,85,86.5,87,88,89,90,91,92,93,94,95,96,97.3,98,99.5,100,101,102.5,103.3,104.5,105,106,107,108,110,112,114,116,117];
const frames = cold ? [['cold',0]] : film
  ? Array.from({length: count}, (_,i) => [String(start+i).padStart(5,'0'), (start+i)/fps])
  : capture ? shots : samples.map(t => [String(t), t]);
const issues = [];
if (capture) mkdirSync(output, {recursive:true});
const args = ['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-sandbox'];
if (process.env.MESA) {
  args.push('--use-gl=angle','--use-angle=gl-egl','--disable-software-rasterizer','--ozone-platform=headless','--enable-gpu');
} else args.push('--use-gl=swiftshader');
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH, args});
try {
  const page = await browser.newPage({viewport:{width:1920,height:1080},reducedMotion:'reduce'});
  page.on('pageerror', e => issues.push(e.message));
  page.on('console', m => { if(m.type()==='error') issues.push(m.text()); });
  page.on('response', r => { if(r.status()>=400) issues.push(r.status()+' '+r.url()); });
  if(capture) await page.exposeFunction('saveTorzhok', (name, jpeg) => {
    writeFileSync(join(output, name+'.jpg'), Buffer.from(jpeg.split(',')[1],'base64'));
  });
  await page.addInitScript(({frames, capture}) => {
    const raf = window.requestAnimationFrame.bind(window);
    let last = 0, saved = 0, current;
    const draws = [];
    window.rideChecks = {draws, done:false};
    window.requestAnimationFrame = cb => raf(ts => {
      const canvas = document.querySelector('canvas[data-torzhok="ride"]');
      const d = canvas?.dataset, row = frames[draws.length];
      if (!d) return cb(ts);
      if (!row) {
        if (current?.ts !== ts) return cb(ts);
        const at = performance.now();
        try { cb(ts); } finally { current.code += performance.now()-at; }
        return;
      }
      const [name,t,shot=''] = row;
      d.seek = String(t);
      const fade=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
      d.pan=String(-3.035*(fade((t-98.31)/2.68)-fade((t-102.64)/2.71)));
      d.shot = shot;
      // Same unit as tools/smooth.mjs. Add all callbacks for this timestamp.
      if(current?.ts!==ts) current = {ts, code:0};
      const at = performance.now();
      try { cb(ts); } finally { current.code += performance.now()-at; }
      if (!(+d.frame > last) || Math.abs(+d.time-t) > .0001) return;
      last = +d.frame;
      draws.push(Object.assign(current,{name,t,frame:last,calls:+d.calls,triangles:+d.triangles}));
      if (capture) {
        const jpeg=canvas.toDataURL('image/jpeg',.972);
        if (draws.length===1) performance.mark('torzhok-pixels');
        window.saveTorzhok(name,jpeg).then(()=>{
          window.rideChecks.done = ++saved === frames.length;
        });
      } else window.rideChecks.done = draws.length === frames.length;
    });
  }, {frames,capture});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.rideChecks.done,undefined,{timeout:film?14400000:1200000,polling:500});
  const {draws, marks, width, height, programs} = await page.evaluate(() => {
    const r=window.__chrono.stage.renderer;
    const marks=Object.fromEntries(performance.getEntriesByType('mark')
      .filter(m=>m.name.startsWith('torzhok-')).map(m=>[m.name,Math.round(m.startTime)]));
    return {draws:window.rideChecks.draws,marks,width:r.domElement.width,height:r.domElement.height,programs:r.info.programs.length};
  });
  const peak = k => Math.max(...draws.map(d => d[k]));
  const triangles = peak('triangles'), calls = peak('calls');
  console.log({width,height,draws:draws.length,triangles,calls,programs,marks});
  if(width!==1920 || height!==1080 || draws.length!==frames.length || draws.some(d=>!d.calls||!d.triangles)) issues.push('Missing frame or invalid canvas');
  if(triangles>3_000_000 || calls>200 || programs>110) issues.push('Frame over budget');
  if(!capture) {
    const p95 = list => list.sort((a,b)=>a-b)[Math.round(.95*(list.length-1))];
    const motion = draws.slice(1);
    const code = motion.map(f=>f.code), gap = motion.map((f,i)=>f.ts-draws[i].ts);
    console.log({first:draws[0].code,codeP95:p95(code),codeMax:Math.max(...code),gapP95:p95(gap)});
    if (draws[0].code>1500 || p95(code)>16.7 || Math.max(...code)>50) issues.push('Frame time over budget');
  }
  if(process.env.REPORT) writeFileSync(process.env.REPORT,JSON.stringify({marks,draws,issues},null,2));
  if(issues.length) throw Error(issues.join('\n'));
} finally {
  await browser.close();
}
