import { createServer } from 'node:http';
import { createReadStream, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const docs = resolve(process.env.CHRONO_DOCS ?? resolve(import.meta.dirname, '../../docs'));
const server = createServer((req, res) => {
  if (req.url==='/favicon.ico') return res.writeHead(204).end();
  const path = resolve(docs, '.' + new URL(req.url, 'http://localhost').pathname);
  if (!path.startsWith(docs + sep) || !statSync(path, {throwIfNoEntry:false})?.isFile()) {
    res.writeHead(404).end();
    return;
  }
  const mime = {'.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.woff2':'font/woff2', '.json':'application/json', '.jpg':'image/jpeg', '.png':'image/png','.glb':'model/gltf-binary'};
  res.setHeader('Content-Type', mime[extname(path)] || 'application/octet-stream');
  createReadStream(path).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening',done));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-webgl','--ignore-gpu-blocklist','--no-sandbox',
    ...(process.env.MESA?['--disable-vulkan','--disable-software-rasterizer','--use-gl=angle','--use-angle=gl-egl']:['--enable-unsafe-swiftshader'])]});
try {
  const page = await browser.newPage({viewport:{width:1920,height:1080}});
  page.setDefaultTimeout(180000);
  // Measure the same work as smooth.mjs: all of the page's rAF callbacks
  // with one timestamp, including WebGL calls. Keep frame gaps separate.
  await page.addInitScript(()=>{
    const request=window.requestAnimationFrame.bind(window);
    const frames=new Map(), active=new Set(), times=new Map();
    window.requestAnimationFrame=callback=>request(now=>{
      const start=performance.now();
      try { callback(now); }
      finally {
        if(window.recording) {
          const cost=performance.now()-start;
          times.set(now,window.__flight?.time);
          frames.set(now,(frames.get(now)??0)+cost);
          if(document.querySelector('#e2 canvas')?.style.visibility==='visible')active.add(now);
        }
      }
    });
    window.liveFrames=frames;window.drawnFrames=active;window.playhead=times;
  });
  const errors = [], reads = [];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()); });
  page.on('response',r=>{ if (r.status()>=400) errors.push(r.url()); reads.push(r.url()); });
  page.on('requestfailed',r=>errors.push(r.url()));
  await page.route('**/*',route=>{
    if (new URL(route.request().url()).origin!==origin) return route.abort();
    return route.continue();
  });
  const dir=resolve(import.meta.dirname,'../briefs/gagarin-1961/shag-3');
  const report=(name,data)=>writeFileSync(join(dir,name+'.json'),JSON.stringify(data,null,2)+'\n');
  const flag=key=>process.argv.includes('--'+key);
  const goto=async (query='')=>{
    await page.goto(origin+'/chrono/index.html?all'+query.replace('?','&')+'#gagarin-1961');
    await page.waitForFunction(()=>window.__flight);
  };
  const ready=()=>page.waitForFunction(()=>window.__flight.settled);
  let clean=true;
  const seek=async t=>{await page.evaluate(([t,c])=>window.__flight.seek(t,c),[t,clean]);await ready();};
  const shot=async name=>{
    assert.equal(await page.locator('#e2 img').count(),0);
    assert.ok(await page.evaluate(()=>window.__flight.frame.triangles>0));
    await page.screenshot({path:join(dir,name+'.jpg'),type:'jpeg',quality:94});
  };
  const limit=async()=>{
    const peak=await page.evaluate(()=>window.__flight.peak);
    console.log({peak,errors});
    assert.deepEqual(errors,[]);
    assert.ok(peak.calls>0&&peak.calls<=200);
    assert.ok(peak.triangles>0&&peak.triangles<=3000000);
    return peak;
  };
  await goto();
  if(flag('shots')){
    const frames=[];
    const cuts=[...Array.from({length:25},(_,i)=>i*10),37,65,75,94,107.7,108.15,109,118,122,124,126,135,156,167,187,199,203,208,211,217,226,235];
    cuts.push(9.8,33,39,42,45,48,59.92,93.9,95,96,97,98,99,99.92,100.1,101,107.92,117.92,125.92,135.7,184,191,205.95,206,207,215,219.9,222,228,232,239);
    cuts.sort((a,b)=>a-b);
    for(const t of cuts){
      await seek(t);
      const name=String(t).padStart(3,'0').replace('.','-');
      await shot(name);
      const data=await page.evaluate(()=>window.__flight.frame);
      console.log(t,name,data);
      frames.push({t,image:name+'.jpg',...data});
    }
    assert.ok(reads.some(path=>path.endsWith('globe/0.jpg')));
    assert.ok(reads.some(path=>path.includes('globe/1/')));
    const peak=await limit();
    report('frames',{width:1920,height:1080,peak,frames});
  }
  if(flag('descent')){
    // After revising the curtains or suspension, preserve all earlier takes.
    const manifest=JSON.parse(readFileSync(join(dir,'frames.json'),'utf8'));
    for (const f of manifest.frames.filter(f=>f.t>=199)){
      await seek(f.t);
      await shot(f.image.replace('.jpg',''));
      Object.assign(f,await page.evaluate(()=>window.__flight.frame));
      console.log(f);
    }
    const peak=await limit();
    for(const k of ['calls','triangles'])manifest.peak[k]=Math.max(peak[k],manifest.peak[k]);
    report('frames',manifest);
  }
  if(flag('record')){
    const {record}=await import('./vostok-record.mjs');
    await record(page,process.env.RECORD_DIR||'/tmp/vostok-frames',process.env);
  }
  if(flag('takeoff')){
    const {record}=await import('./vostok-record.mjs');
    await record(page,process.env.TAKEOFF_DIR||'/tmp/vostok-launch',{FROM:94,TO:105,EXTERIOR:true});
  }
  if(flag('record')||flag('takeoff'))await page.setViewportSize({width:1920,height:1080});
  if(flag('controls')){
    clean=false;
    const turn=async()=>{
      const start=await page.evaluate(()=>window.__flight.looking.yaw);
      await page.mouse.move(345,427);await page.mouse.down();
      await page.mouse.move(480,450);await page.mouse.up();
      await page.waitForFunction(start=>Math.abs(window.__flight.looking.yaw-start)>.25,start);
    };
    assert.ok(reads.every(path=>!/(?:portrait|field)(?:-[^./]+)?[.]png/i.test(path)));
    for(const t of [38,43,235,239]){
      await seek(t);
      assert.equal(await page.locator('#e2 img').count(),0);
      assert.ok(await page.evaluate(()=>window.__flight.frame.triangles>0));
      await turn();
    }
    await seek(39);
    await page.click('#notes');
    assert.ok((await page.textContent('aside')).includes('снимок № 90'));
    await page.keyboard.press('Escape');
    await seek(217);
    assert.equal(await page.textContent('.line'),'Гагарин приземлился отдельно от корабля, на своём парашюте');
    await seek(98);
    await turn();
    assert.equal(await page.isVisible('#focus'),false);
    await page.keyboard.press('KeyV');
    await page.waitForFunction(()=>!document.querySelector('#focus').hidden);
    await seek(101);await page.keyboard.press('KeyV');
    await page.waitForFunction(()=>document.querySelector('#focus').hidden);
    await page.screenshot({path:join(dir,'101-side.jpg'),quality:94});
    await seek(10);
    await page.keyboard.down('KeyD');
    await page.waitForFunction(()=>window.__flight.looking.strafe>.01);
    await page.keyboard.up('KeyD');
    await page.mouse.move(260,200);await page.mouse.down();
    await page.mouse.move(463,225);await page.mouse.up();
    assert.ok(await page.evaluate(()=>Math.abs(window.__flight.looking.yaw)>.4));
    await page.click('#side');
    assert.ok(await page.evaluate(()=>window.__flight.looking.side));
    await seek(135);
    await page.click('#notes');
    assert.ok((await page.textContent('aside')).includes('Якутия'));
    await page.click('[data-view="3"]');
    await ready();
    assert.equal(await page.evaluate(()=>window.__flight.looking.sight),3);
    await page.keyboard.press('Digit5');
    await ready();
    assert.equal(await page.evaluate(()=>window.__flight.looking.sight),4);
    await seek(156);
    const pen=await page.evaluate(()=>window.__flight.pen);
    await page.mouse.click((pen.x+1)*960,(1-pen.y)*540);
    assert.equal(await page.evaluate(()=>window.__flight.caught),true);
    await page.keyboard.press('KeyP');
    assert.equal(await page.evaluate(()=>window.__flight.caught),false);
    await seek(230);await page.click('#notes');
    assert.ok((await page.textContent('aside')).includes('Гасиева'));
    await limit();
    await seek(66);
    await page.click('#run');
    await page.waitForFunction(()=>document.querySelector('#e2').classList.contains('quiet'));
    await page.mouse.move(230,280);
    await page.waitForFunction(()=>!document.querySelector('#e2').classList.contains('quiet'));
    await page.keyboard.press('Space');
    await goto('?view=transition');
    await page.click('#begin');
    await page.waitForFunction(()=>window.__flight.time>=127);
    await limit();
    console.log('Controls and standalone transition passed');
  }
  if(flag('motion')){
    clean=false;
    await seek(0);
    await page.evaluate(()=>{window.recording=true;});
    await page.click('#run');
    await page.waitForFunction(()=>window.__flight.time>=240,null,{timeout:600000,polling:1000});
    const frames=await page.evaluate(()=>{
      window.recording=false;
      return [...window.liveFrames].map(([n,cost])=>[n,cost,window.drawnFrames.has(n),window.playhead.get(n)]);
    });
    const peak=await limit();
    const stats=xs=>{
      xs.sort((a,b)=>a-b);
      const at=q=>+xs[Math.round((xs.length-1)*q)].toFixed(2);
      return {p50:at(.5),p95:at(.95),max:at(1)};
    };
    const code=stats(frames.map(([,ms])=>ms));
    const gaps=stats(frames.slice(1).map(([t],i)=>t-frames[i][0]));
    const active=frames.filter(f=>f[2]);
    const activeCode=stats(active.map(([,ms])=>ms));
    const slow=active.filter(f=>f[1]>16.7).map(f=>({second:+f[3].toFixed(2),ms:+f[1].toFixed(2)}));
    const preparationMs=await page.evaluate(()=>window.__flight.preparationMs);
    const data={width:1920,height:1080,preparationMs,frames:frames.length,code,gaps,peak,rendered:active.length,activeCode,slow};
    console.log(data);
    report('flight',data);
    assert.ok(frames.length>40);
    assert.ok(activeCode.p95<=16.7,'p95 in live views over 16.7 ms');
    assert.ok(code.p95<=16.7,'p95 of code over 16.7 ms');
  }
  await limit();
} finally {await browser.close();server.close();}
