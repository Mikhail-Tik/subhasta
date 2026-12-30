// After pack. Run with CHROME_PATH=/path/to/chromium node tools/gagarin-1961.mjs
// Add --shots to write both frames to the brief. This is separate from the
// ordinary walk and smooth (which exercise the 1812 film).
import { createServer } from 'node:http';
import { createReadStream, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const docs = resolve(import.meta.dirname, '../../docs');
const server = createServer((req, res) => {
  if (req.url==='/favicon.ico') return res.writeHead(204).end();
  const path = resolve(docs, '.' + new URL(req.url, 'http://localhost').pathname);
  if (!path.startsWith(docs + sep) || !statSync(path, {throwIfNoEntry:false})?.isFile()) {
    res.writeHead(404).end();
    return;
  }
  const mime = {'.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.woff2':'font/woff2', '.json':'application/json', '.jpg':'image/jpeg', '.png':'image/png'};
  res.setHeader('Content-Type', mime[extname(path)] || 'application/octet-stream');
  createReadStream(path).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening',done));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-sandbox']});
try {
  const page = await browser.newPage({viewport:{width:1920,height:1080}});
  page.setDefaultTimeout(180000);
  // Measure the same work as smooth.mjs: all of the page's rAF callbacks
  // with one timestamp, including WebGL calls. Keep frame gaps separate.
  await page.addInitScript(()=>{
    const request=window.requestAnimationFrame.bind(window);
    const frames=new Map();
    window.requestAnimationFrame=callback=>request(now=>{
      const start=performance.now();
      try { callback(now); }
      finally {
        if(window.recording) frames.set(now,(frames.get(now)??0)+performance.now()-start);
      }
    });
    window.liveFrames=frames;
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
  await page.goto(origin+'/chrono/index.html?all&view=cabin#gagarin-1961');
  await page.waitForFunction(()=>window.__vostok?.frame.triangles>0);
  const capture = async seconds => {
    await page.evaluate(t=>window.__vostok.seek(t),seconds);
    await page.waitForFunction(()=>window.__vostok.settled);
    const still=await page.screenshot();
    const areas=[];
    for (const [x,y,width,height] of [[48,756,120,98],[186,389,142,150],[1040,308,445,278]]) {
      areas.push(await page.screenshot({clip:{x,y,width,height}}));
    }
    return {still,areas};
  };
  const first = await capture(0), second = await capture(12), again = await capture(0);
  for(const [i,name] of ['clock','navigator','porthole'].entries()) {
    assert.ok(!first.areas[i].equals(second.areas[i]),name+' must move');
  }
  assert.ok(first.still.equals(again.still),'seeking must reproduce the same pixels');
  assert.ok(reads.some(path=>path.endsWith('globe/0.jpg')));
  assert.ok(reads.some(path=>path.includes('globe/1/')));
  if (process.argv.includes('--shots')) {
    const dir=resolve(import.meta.dirname,'../briefs/gagarin-1961');
    writeFileSync(join(dir,'09-21-00.png'),first.still);
    writeFileSync(join(dir,'09-21-12.png'),second.still);
  }
  const stats = await page.evaluate(async()=>{
    const v=window.__vostok;
    v.play();
    window.recording=true;
    await new Promise(done=>{
      function sample() {
        if (window.liveFrames.size<61) requestAnimationFrame(sample);
        else done();
      }
      requestAnimationFrame(sample);
    });
    window.recording=false;
    const times=Array.from(window.liveFrames.keys()), costs=Array.from(window.liveFrames.values());
    const gaps=times.slice(1).map((t,i)=>t-times[i]);
    const quantile=(xs,p)=>+xs.sort((a,b)=>a-b)[Math.round((xs.length-1)*p)].toFixed(2);
    const gl=document.querySelector('canvas').getContext('webgl2');
    const info=gl.getExtension('WEBGL_debug_renderer_info');
    return {renderer:info&&gl.getParameter(info.UNMASKED_RENDERER_WEBGL),frames:costs.length,
      codeP50:quantile(costs,.5),codeP95:quantile(costs,.95),codeMax:quantile(costs,1),
      gapP50:quantile(gaps,.5),gapP95:quantile(gaps,.95),frame:v.frame,peak:v.peak};
  });
  console.log(JSON.stringify(stats));
  assert.deepEqual(errors,[]);
  assert.ok(stats.peak.triangles<=3_000_000 && stats.peak.calls<=200);
  assert.ok(stats.codeP95<=16.7);
} finally {
  await browser.close();
  server.close();
}
