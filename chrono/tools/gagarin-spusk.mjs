// Run after pack. Capture real 30 Hz scene samples and the same recording as the browser.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {createReadStream,readFileSync,statSync,writeFileSync,mkdirSync} from 'node:fs';
import {extname,join,resolve,sep} from 'node:path';
import {chromium} from 'playwright';
const {DIR,CHRONO_DOCS,MESA,CHROME_PATH,TIMES,SIZE,PROFILE}=process.env;
const docs=resolve(CHRONO_DOCS??'../docs'),dir=resolve(DIR??'briefs/gagarin-spusk/shag-1');
mkdirSync(dir,{recursive:true});
const flag=name=>process.argv.includes('--'+name);
// Serve the same manifest and index throughout the capture, including
// periodic version checks. A concurrent pack must not change the take.
const edition=new Map(['index.html','build.json'].map(name=>['/chrono/'+name,readFileSync(join(docs,'chrono',name))]));
const server=createServer((req,res)=>{
  if(req.url==='/favicon.ico')return res.writeHead(204).end();
  const path=new URL(req.url,'http://localhost').pathname;
  const file=resolve(docs,'.'+path);
  if(!file.startsWith(docs+sep)||!statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
  const mime={'.js':'application/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
  res.setHeader('Content-Type',mime[extname(file)]??'application/octet-stream');
  const pinned=edition.get(path);
  if(pinned)res.end(pinned);
  else createReadStream(file).pipe(res);
}).listen(0,'127.0.0.1');
await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:CHROME_PATH,args:['--enable-webgl','--ignore-gpu-blocklist','--no-sandbox',
  ...(MESA?['--disable-vulkan','--disable-software-rasterizer','--use-gl=angle','--use-angle=gl-egl']:['--enable-unsafe-swiftshader'])]});
try{
  const width=flag('film')?1280:+(SIZE??1920),height=width*9/16;
  const page=await browser.newPage({viewport:{width,height}});
  page.setDefaultTimeout(270000);
  const errors=[];
  const err=x=>{errors.push(x);console.error(x.slice(0,1200));};
  page.on('pageerror',e=>err(String(e)));
  page.on('console',m=>{if(m.type()==='error')err(m.text());});
  page.on('response',r=>{if(r.status()>=400)err(r.url());});
  await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  await page.addInitScript(()=>{
    const request=window.requestAnimationFrame.bind(window),costs=new Map(),at=new Map();window.sampleTime=at;
    window.costs=costs;
    window.requestAnimationFrame=cb=>request(t=>{
      const start=performance.now();
      try{cb(t);}finally{if(window.watch){
        costs.set(t,(costs.get(t)??0)+performance.now()-start);
        at.set(t,window.__life?.time-480);
      }}
    });
  });
  console.log(new Date().toISOString(),'loading');
  const full=origin+'/chrono/index.html?all',spusk=full+'&view=spusk#gagarin';
  if(flag('doors')){
    // The project now reserves its bare address for the public first screen.
    await page.goto(full+'#gagarin');
    const down=page.getByRole('link',{name:'Начать со спуска'});
    assert.equal(await down.evaluate(a=>a.href),spusk);
    await page.getByRole('link',{name:'Показ за четыре минуты'}).click();
    const back=page.getByRole('link',{name:'Весь путь из кресла'});
    assert.equal(await back.evaluate(a=>a.href),full+'#gagarin');
    await back.click();
    await down.click();
    await page.waitForURL(spusk);
    console.log('OK · long → short → long → descent');
  }else await page.goto(spusk);
  await page.waitForFunction(()=>window.__life);
  assert.equal(await page.evaluate(()=>window.__life.hasTape),true);
  const shot=async()=>await page.screenshot({type:'jpeg',quality:94});
  const draw=async(s,demo=true)=>page.evaluate(({s,demo})=>{
    if(document.querySelector('.cg-newbuild'))throw Error('Build changed');
    const t=performance.now();window.__life.sample(s,demo);
    return {ms:performance.now()-t,...window.__life.frame};
  },{s,demo});
  const stats=arr=>{const a=arr.toSorted((x,y)=>x-y),f=p=>+a[Math.round((a.length-1)*p)].toFixed(2);return {n:a.length,p50:f(.5),p95:f(.95),max:f(1)};};
  console.log(new Date().toISOString(),'ready');
  const samples=[];
  if(flag('input')){
    await page.click('#begin');
    await page.keyboard.press('Space');
    await page.waitForFunction(()=>!window.__life.running);
    // Moving over the canvas wakes the auto-hiding navigation even when
    // a software frame after the initial pause took longer than 2.7 s.
    await page.mouse.move(400,276);
    await page.waitForFunction(()=>document.querySelector('#life').classList.contains('active'),null,{polling:50});
    const rect=await page.locator('#help').boundingBox();
    await page.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2);
    await page.waitForFunction(()=>document.querySelector('#life aside h2')?.textContent==='На спуске');
    console.log('OK · mouse wakes menu, help');
    await page.keyboard.press('Escape');
    await page.keyboard.press('t');
    await page.locator('[data-at="510"]').click();
    assert.equal(await page.evaluate(()=>window.__life.time),510);
    await page.keyboard.press('x');
    await page.waitForFunction(()=>document.querySelector('#thermal').textContent.includes('кресло'));
    await page.keyboard.press('x');
    await page.waitForFunction(()=>document.querySelector('#thermal').textContent.includes('Наружу'));
    await page.keyboard.press('t');
    await page.keyboard.press('i');
    await page.evaluate(()=>window.__life.seek(467.9));
    await page.waitForFunction(()=>!document.querySelector('#life select').hidden);
    await page.evaluate(()=>window.__life.seek(468));
    await page.waitForFunction(()=>document.querySelector('#life select').hidden);
    console.log('OK · teacher, exterior and return, crossing the boundary at 468');
    await page.evaluate(()=>window.__life.seek(562));
    await page.mouse.move(470,422);await page.mouse.down();await page.mouse.move(900,208);await page.mouse.up();
    await page.keyboard.press('h');await page.keyboard.press('q');
    await page.waitForFunction(()=>!document.querySelector('#life aside').hidden);
    await page.keyboard.press('Escape');
    await page.evaluate(()=>window.__life.seek(480));
    await page.keyboard.press('i');
    await page.waitForFunction(()=>document.querySelector('#life article:not([hidden])'));
    await page.evaluate(()=>window.__life.seek(521.5));
    await page.waitForFunction(()=>document.querySelector('#life article:not([hidden])')?.innerText.includes('9,1'));
    console.log('OK · load shown in second layer');
    writeFileSync(join(dir,'instruments.jpg'),await shot());
    await page.keyboard.press('i');
    await page.evaluate(()=>window.__life.seek(586));
    await page.waitForFunction(()=>document.querySelector('#life .gate').innerText.includes('С начала'));
    await page.keyboard.press('Space');
    await page.waitForFunction(()=>window.__life.running&&window.__life.time>=468&&window.__life.time<480);
    await page.keyboard.press('Space');
    console.log('OK · pause, help, teacher, X both ways, orbit seam, field turn, H, Q, I at peak, first steps, replay');
  }
  if(flag('motion')){
    await page.evaluate(()=>window.watch=true);
    await page.click('#begin');
    await page.waitForFunction(()=>window.__life.time>=586,null,{timeout:250000,polling:340});
  }
  if(TIMES)for(const key of TIMES.trim().split(/\s+/)){
    const s=+key.replace('i',''),info=await draw(s,!key.endsWith('i'));
    const jpeg=await shot();samples.push(info.ms);
    writeFileSync(join(dir,key+'.jpg'),jpeg);
    console.log(new Date().toISOString(),s,info);
  }
  if(flag('film')){
    // Second scene begins with a hard cut on the ejection impulse. Its
    // clock and the sound seek use the same offset even in a retake.
    const first=flag('canopy')?55:0;
    const file=join(dir,first?'spusk-55.mp4':'spusk.mp4');
    const enc=spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-',
      '-ss',String(12+first),'-i',join(docs,'audio/foley/spusk/spusk.mp3'),'-t',String(106-first),'-map','0:v','-map','1:a',
      '-pix_fmt','yuv420p','-c:v','libx264','-threads','2','-preset','medium','-crf','17','-maxrate','2770k','-bufsize','4M',
      '-af','volume=0.3dB,aresample=192000,alimiter=limit=0.72:attack=3:release=55:level=0:latency=1,aresample=48000',
      '-c:a','aac','-b:a','256k','-movflags','+faststart',file],{stdio:['pipe','ignore','inherit']});
    const completion=once(enc,'close');
    for(let i=first*30;i<106*30;i++){
      const s=i/30,r=await draw(s);samples.push(r.ms);
      const jpeg=await shot();
      if(!enc.stdin.write(jpeg))await once(enc.stdin,'drain');
      if(i%60===0)console.log(new Date().toISOString(),s,r,jpeg.length);
      assert.ok(r.calls>0&&r.triangles>0&&r.calls<=200&&r.triangles<=3000000,JSON.stringify(r));
      assert.deepEqual(errors,[]);
    }
    enc.stdin.end();assert.equal((await completion)[0],0);assert.ok(statSync(file).size<=45000000);
  }
  const peak=await page.evaluate(()=>window.__life.peak);
  const results={width,height,peak,errors};
  if(samples.length)results.submission=stats(samples);
  if(flag('motion')){
    const pairs=await page.evaluate(()=>[...window.costs].map(([t,c])=>[t,c,window.sampleTime.get(t)]));
    results.code=stats(pairs.map(p=>p[1]));
    results.gap=stats(pairs.slice(1).map(([t],i)=>t-pairs[i][0]));
    results.slow=pairs.filter(p=>p[1]>16.7).map(([,c,s])=>({s:+s.toFixed(2),ms:+c.toFixed(2)}));
  }
  console.log(results);
  if(PROFILE)writeFileSync(join(dir,PROFILE+'.json'),JSON.stringify(results,null,2)+'\n');
  assert.deepEqual(errors,[]);
  assert.ok(peak.calls>0&&peak.calls<=200&&peak.triangles>0&&peak.triangles<=3000000);
  if(flag('motion'))assert.ok(results.code.p95<=16.7,'live p95 > 16.7 ms');
}finally{
  await browser.close();server.close();
}
