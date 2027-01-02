/* his bones as he walks, stops and stands (duel/sleigh/people.ts), to /tmp/dz/rig.json: with vite on 5330 and a page that loads nothing */
import { chromium } from 'playwright-core'; import fs from 'fs';
const b = await chromium.launch({ executablePath: '/tmp/chromium', args: ['--no-sandbox','--disable-dev-shm-usage','--disable-gpu-watchdog','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('http://localhost:5330/_d.html#none'); 
const r = await p.evaluate(async () => {
  const P = await import('/src/duel/sleigh/people.ts'), T = await import('/node_modules/.vite/deps/three.js').catch(()=>import('three'));
  const c = await P.wardrobe(); const m = new P.Passer(P.TOLD[0], c.body, c.walks, () => 0); const eye = new T.Vector3(1.66,1.55,0); m.sees.copy(eye);
  const see = () => true; const dt = 1/60; let i=0; for (; i<60*5; i++) m.tick(dt, eye, see); m.heed = 1; m.stop(); const log=[];
  const snap = () => ({ X: m.dressed.person.man.rig.X.map(v=>[...v]), W: m.dressed.person.man.rig.W.map(v=>[...v]), at: m.here.toArray() });
  let frames=[]; for (let k=0;k<60*9;k++){ m.sees.set(m.here.x-2.9, 1.53, m.here.z+4.7); m.tick(dt, eye, see); if(k%6===0) frames.push(snap()); }
  const rig = m.dressed.person.man.rig;
  return { bones: rig.body.bones, J: rig.J.map(v=>[...v]), size: rig.size, frames, parts: Object.fromEntries(Object.entries(rig.body.parts).map(([k,v])=>[k,[v.n, v.lods.map(l=>l.length/3)]])), hang: rig.body.hang };
});
fs.writeFileSync('/tmp/dz/rig.json', JSON.stringify(r)); console.log(r.parts, r.bones.length, r.size, r.bones.map(x=>x[0]).join(' ')); console.log(r.frames.at(-1).at);
await b.close();
