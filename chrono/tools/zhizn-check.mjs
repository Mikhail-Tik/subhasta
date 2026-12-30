import { createServer } from 'node:http';
import { createReadStream, statSync, writeFileSync } from 'node:fs';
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
  const mime = {'.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.woff2':'font/woff2', '.json':'application/json', '.jpg':'image/jpeg', '.png':'image/png','.glb':'model/gltf-binary','.mp3':'audio/mpeg'};
  res.setHeader('Content-Type', mime[extname(path)] || 'application/octet-stream');
  createReadStream(path).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening',done));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-webgl','--ignore-gpu-blocklist','--no-sandbox',
    ...(process.env.MESA?['--disable-vulkan','--disable-software-rasterizer','--use-gl=angle','--use-angle=gl-egl']:['--enable-unsafe-swiftshader'])]});
try {
  const page = await browser.newPage({viewport:process.argv.includes('--input')?{width:960,height:540}:{width:1920,height:1080}});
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
          times.set(now,window.__life?.time);
          frames.set(now,(frames.get(now)??0)+cost);
          if(document.querySelector('#life canvas')?.style.visibility==='visible')active.add(now);
        }
      }
    });
    window.liveFrames=frames;window.drawnFrames=active;window.playhead=times;
  });
  const errors = [];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()); });
  page.on('response',r=>{ if (r.status()>=400) errors.push(r.url()); });
  page.on('requestfailed',r=>errors.push(r.url()));
  await page.route('**/*',route=>{
    if(new URL(route.request().url()).origin!==origin)return route.abort();
    return route.continue();
  });
  page.on('pageerror',e=>console.error(String(e)));
  const dir=process.env.DIR??resolve(import.meta.dirname,'../briefs/gagarin-zhizn');
  const shot=async name=>{
    await page.waitForFunction(()=>window.__life.settled);
    await page.screenshot({type:'jpeg',quality:95,path:join(dir,name+'.jpg')});
  };
  const primary=process.argv.includes('--seven');
  await page.goto(origin+'/chrono/index.html?all'+(primary?'#gagarin':'&view=zhizn'+(process.env.PROFILE?'&profile':'')+'#gagarin-1961'));
  await page.waitForFunction(()=>window.__life);
  const seek=async s=>page.evaluate(s=>window.__life.seek(s,true),s);
  const flag=n=>process.argv.includes('--'+n);
  if(primary){
    await page.setViewportSize({width:1152,height:648});
    await seek(394);
    await shot('night');
    await page.keyboard.press('l');
    await page.waitForFunction(()=>window.__life.settled);
    assert.equal(await page.locator('#lamp').getAttribute('aria-pressed'),'true');
    await page.evaluate(()=>document.querySelector('#life .info').hidden=true);
    await shot('stars');
    await page.keyboard.press('l');
    await page.waitForFunction(()=>window.__life.settled);
    assert.equal(await page.locator('#lamp').getAttribute('aria-pressed'),'false');
    for(const t of [285,290,310,343,417]){await seek(t);await shot('glass'+t);}
  }
  if(flag('six'))await (await import('./zhizn-six.mjs')).six(page,dir);
  if(flag('shots')||flag('preview')){
    if(flag("preview"))await page.setViewportSize({width:960,height:540});
    await seek(10);await page.keyboard.press('v');
    await shot('sk1');
    await seek(174);await shot('no-data');
    await page.keyboard.press('i');await shot('data');
    await page.keyboard.press('i');
    await seek(234);await shot('earth-no-data');
    await page.keyboard.press('i');await shot('earth-data');await page.keyboard.press('i');
    const camera=async idx=>{await page.evaluate(n=>window.__life.view(n),idx);await page.waitForFunction(()=>window.__life.settled);};
    for(const [index,n] of [[0,6],[4,6],[8,6],[12,6],[17,2],[18,3]]){
      await seek(248.45);
      await camera(n);
      const [x,y,k]=await page.evaluate(i=>{const [x,y]=window.__life.screen(i);return [x,y,window.__life.pick(x,y)];},index);
      console.log('control',index,x,y,k);
      assert.ok(x>0&&x<1&&y>0&&y<1&&k===index);
      await shot('control-'+index+'-a');
      const {width,height}=page.viewportSize();
      await page.mouse.click(width*x,height*y);
      await page.waitForTimeout(2800);
      console.log(await page.locator('.info').innerText());
      await shot('control-'+index+'-b');
    }
  }
  if(flag('record')){
    const {record}=await import('./zhizn-record.mjs');
    await record(page,process.env.RECORD_DIR??join(dir,'frames'),process.env);
  }
  if(flag('motion')){
    await page.evaluate(()=>{window.recording=true;});
    await page.click('#begin');
    await page.waitForFunction(()=>window.__life.waiting,null,{timeout:370000,polling:120});
    assert.equal(await page.evaluate(()=>window.__life.time),137);
    await page.keyboard.press('k');
    await page.waitForFunction(()=>window.__life.time>=480,null,{timeout:370000,polling:500});
    const frames=await page.evaluate(()=>{
      window.recording=false;
      return [...window.liveFrames].map(([n,cost])=>[n,cost,window.drawnFrames.has(n),window.playhead.get(n)]);
    });
    const stats=xs=>{
      xs.sort((a,b)=>a-b);
      const at=q=>+xs[Math.round((xs.length-1)*q)].toFixed(2);
      return {p50:at(.5),p95:at(.95),max:at(1)};
    };
    const preparationMs=await page.evaluate(()=>window.__life.preparationMs);
    const code=stats(frames.map(([,ms])=>ms));
    const gaps=stats(frames.slice(1).map(([t],i)=>t-frames[i][0]));
    const active=frames.filter(f=>f[2]);
    const activeCode=stats(active.map(([,ms])=>ms));
    if(process.env.PROFILE)writeFileSync(join(dir,'profile.json'),JSON.stringify(await page.evaluate(()=>window.__life.profile)));
    const peak=await page.evaluate(()=>window.__life.peak);
    const slow=active.filter(f=>f[1]>16.7).map(f=>({second:+f[3].toFixed(2),ms:+f[1].toFixed(2)}));
    const data={width:1920,height:1080,preparationMs,frames:frames.length,code,gaps,peak,rendered:active.length,activeCode,slow,errors};
    console.log(data);
    writeFileSync(join(dir,'motion.json'),JSON.stringify(data,null,2)+'\n');
    assert.ok(frames.length>40);
    assert.ok(activeCode.p95<=16.7,'p95 in live views over 16.7 ms');
    assert.ok(code.p95<=16.7,'p95 of code over 16.7 ms');
  }
  if(flag('input')){
    await page.setViewportSize({width:960,height:540});
    await page.click('#begin');
    await page.keyboard.press('t');
    await page.waitForFunction(()=>!window.__life.running);
    assert.equal(await page.locator('article').isVisible(),true);
    await page.locator('[data-at="182"]').click();
    assert.equal(await page.evaluate(()=>window.__life.time),182);
    await page.keyboard.press('i');
    await page.keyboard.press('q');
    assert.match(await page.locator('aside').innerText(),/9,29/);
    await page.keyboard.press('Escape');
    await page.locator('[data-at="137"]').click();
    assert.equal(await page.evaluate(()=>window.__life.waiting),true);
    await page.keyboard.press('k');
    await page.waitForFunction(()=>window.__life.time>137);
    await page.keyboard.press('Space');
    const list=[];
    for(const [n,ids] of [[6,[0,1,2,3,4,5,6,7,8,9,10,11,12,15]],[1,[13,14]],[7,[16,21]],[2,[17,23]],[3,[18,19]],[5,[20]],[4,[22]]]){
      await seek(244);
      await page.evaluate(n=>window.__life.view(n),n);
      await page.waitForFunction(()=>window.__life.settled);
      for(const i of ids)list.push(await page.evaluate(i=>{
        const [x,y,z]=window.__life.screen(i);
        return {i,x,y,z,result:window.__life.pick(x,y)};
      },i));
    }
    writeFileSync(join(dir,'input.json'),JSON.stringify(list,null,2)+'\n');
    console.log('controls',list.length);
    assert.equal(new Set(list.map(c=>c.i)).size,24);
    assert.deepEqual(list.filter(c=>!(c.x>0&&c.y>0&&c.x<1&&c.y<1&&Math.abs(c.z)<1&&c.i===c.result)),[]);
    await seek(311);
    await page.keyboard.press('m');
    await page.locator('.radio').waitFor({state:'hidden'});
    assert.equal(await page.locator('.radio').isVisible(),false);
    await page.keyboard.press('m');
    await page.waitForFunction(()=>!document.querySelector('.radio').hidden);
    assert.match(await page.locator('.radio').innerText(),/невесомости/);
    await page.keyboard.press('z');
    assert.equal(await page.locator('#calm').getAttribute('aria-pressed'),'true');
    await page.keyboard.press('q');
    assert.match(await page.locator('aside').innerText(),/км\/с/);
    assert.match(await page.locator('aside').innerText(),/эллипсу/);
    await page.keyboard.press('Escape');
    const loose=[];
    for(const [i,s] of [[24,262],[25,364],[26,369]]){
      await seek(s);
      const point=await page.evaluate(i=>{
        const [x,y,z]=window.__life.screen(i);
        return {i,x,y,z,result:window.__life.pick(x,y)};
      },i);
      loose.push(point);
      console.log(point);
      assert.ok(point.x>0&&point.y>0&&point.x<1&&point.y<1&&point.result===i);
      await page.mouse.click(point.x*960,point.y*540);
      const info=page.locator('.info');
      await info.waitFor({state:'visible'});
      assert.match(await info.innerText(),[/Карандаш/,/Капля/,/Бортжурнал/][i-24]);
      await info.click();
      assert.match(await page.locator('aside').innerText(),/479/);
      await page.keyboard.press('Escape');
    }
    writeFileSync(join(dir,'loose.json'),JSON.stringify(loose,null,2)+'\n');
  }
  if(flag('roam'))await (await import('./zhizn-six.mjs')).roam(page,dir);
  if(flag('outer'))await (await import('./zhizn-six.mjs')).exterior(page,dir);
  if(flag('touch'))await (await import('./zhizn-six.mjs')).finger(page,dir);
  if(flag('fifth')){
    for(const s of process.env.TIMES.trim().split(/\s+/).map(Number)){
      await seek(s);
      await shot((process.env.PREFIX||'')+s);
      if(process.env.DATA){
        await page.keyboard.press('i');
        await shot((process.env.PREFIX||'')+s+'-i');
        await page.keyboard.press('i');
      }
      console.log(s,await page.evaluate(()=>window.__life.frame));
    }
  }
  if(flag('probe')){
    await page.setViewportSize({width:960,height:540});
    for(const s of (process.env.TIMES??'0 1.25 4.7 6 10 12 15 18 21.9 22 28 35 42 48 57 60 66 75 82 91 99 106 112 130 137 160 174 180 183 185 194 206 222 226 234 249 256 261 268').split(' ').map(Number)){
      await seek(s);
      await shot('s'+s);
      console.log(s,await page.evaluate(()=>window.__life.frame));
    }
  }
  if(process.env.PROFILE)writeFileSync(join(dir,'profile.json'),JSON.stringify(await page.evaluate(()=>window.__life.profile)));
  const peak=await page.evaluate(()=>window.__life.peak);
  console.log({peak,errors});
  assert.deepEqual(errors,[]);
  assert.ok(peak.calls>0&&peak.calls<=200);
  assert.ok(peak.triangles>0&&peak.triangles<=3000000);
} finally {
  await browser.close();server.close();
}
