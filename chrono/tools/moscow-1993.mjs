// Independent M-1 entry. Leave the globe and the pack file count untouched.
import { build, preview } from 'vite';
import { chromium } from 'playwright';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { strict as assert } from 'node:assert';

const outDir = 'dist/moscow-1993';
const config = { configFile: false, base: './', logLevel: 'error', preview:{host:'127.0.0.1',port:4203},
  build: { outDir, rolldownOptions: {input:resolve('moscow-1993.html')} } };
await build(config);
// Keep the Three.js notice in both the served and the single-file versions.
const entry=resolve(outDir,'moscow-1993.html');
const offline=resolve(outDir,'moscow-1993-offline.html');
const mit=readFileSync('node_modules/three/LICENSE','utf8');
const html=readFileSync(entry,'utf8')+'\n<!-- three.js\n'+mit+'-->';
const tag=html.match(/<script type="module"[^>]* src="\.\/(assets\/[^"]+\.js)"><\/script>/);
assert.ok(tag,'expected one bundled scene');
const script=readFileSync(resolve(outDir,tag[1]),'utf8').replace(/<\/script/gi,'<\\/script');
writeFileSync(entry,html);
writeFileSync(offline,html.replace(tag[0],()=>'<script type="module">'+script+'</script>'));
if(process.argv.includes('--build')) process.exit(0);
const server=await preview(config);
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox']});
try {
  const page=await browser.newPage({viewport:{width:1920,height:1080}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
  page.on('console',m=>{
    if(m.type()==='error') {errors.push(m.text()); console.error(m.text())}
    else if(m.text().startsWith('M-1:')) console.log(m.text());
  });
  const address=server.resolvedUrls.local[0]+'moscow-1993-offline.html?capture';
  page.on('request',r=>{ if(r.url()!==address && !/^(data|blob):/.test(r.url())) errors.push(r.url()); });
  page.setDefaultTimeout(150000);
  await page.goto(address);
  const base='briefs/moscow-1993/shag-2b/';
  mkdirSync(base+'prohod',{recursive:true});
  const path=process.argv.slice(2).find(arg=>!arg.startsWith('--'))||base+'posle.png';
  const mark=async (file,t,id=0,walk=false,detail=false)=>{
    const info=await page.evaluate(([t,id,walk,detail])=>{
      if(detail){
        window.moscowReset();
        if(id>0)window.moscowStep(t,{},id);
        else{
          const from=window.moscowStep(6.4);
          window.moscowStep(t,{},0,[-1.32-from.yaw,-.172-from.pitch]);
        }
        return window.moscowVisit(t);
      }
      return walk?window.moscowRecord(t):window.moscowFrame(t/6,id);
    },[t,id,walk,detail]);
    console.log(file,t,info);
    assert.ok(info.triangles>1000 && info.triangles<=3000000);
    assert.ok(info.calls>0 && info.calls<=200);
    if(walk){
      const person=({20:4,30:6,40:5,50:1,140:3})[t];
      if(person)assert.equal(info.speaker,person);
      assert.equal(info.object,0);
      if(t===180){
        assert.ok(info.helped);
        assert.equal(await page.locator('#counts dt').count(),10);
      }
    }
    await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
    const format=file.endsWith('.jpg')?{type:'jpeg',quality:96}:{type:'png'};
    await page.screenshot({path:file,timeout:90000,...format});
  };
  if(!process.argv.includes('--walk-only'))await mark(path,0);
  if(process.argv.includes('--series')){
    copyFileSync('briefs/moscow-1993/shag-2/posle.png',base+'do.png');
    assert.equal(await page.locator('#speech').isChecked(),false);
    if(!process.argv.includes('--walk-only')){
      for(let k=0;k<8;k++){
        const ms=18+200*k;
        await mark(base+'0'+(k+1)+'-'+String(ms).padStart(4,'0')+'ms.png',2+ms/1000);
      }
      for(const [t,stem,id] of [
        [0,'lico-sharf',3],[0,'lico-sinyaya-kurtka',4],[1,'lico-razgovor',6]
      ])await mark(base+stem+'.png',t,id);
      for(const [id,stem] of [[1,'priemnik'],[2,'gazeta'],[3,'listovka'],[4,'dengi'],[0,'parapet']]){
        await mark(base+stem+'.png',46,id,false,true);
        if(id)assert.equal(await page.locator('#things').innerText(),'Убрать');
      }
    }
    await page.evaluate(()=>window.moscowReset());
    for(let t=0;t<=180;t+=10){
      const file=base+'prohod/'+String(t).padStart(3,'0')+'.jpg';
      await mark(file,t,0,true);
      const name=({0:'vhod',180:'konec'})[t];
      if(name)copyFileSync(file,base+name+'.jpg');
    }
    // Keep checking the four original object marks as well as the street route.
    await page.evaluate(()=>window.moscowReset());
    for(const [at,id] of [[50,1],[70,2],[80,3],[90,4]]){
      const shot=await page.evaluate(t=>window.moscowRecord(t,true),at);
      assert.equal(shot.object,id);
      assert.ok(shot.triangles<=3000000&&shot.calls<=200);
    }
    await page.evaluate(()=>{window.moscowReset();window.moscowFrame(0)});
    await page.getByRole('button',{name:'О кадре',exact:true}).click();
    await page.getByRole('dialog').waitFor();
    await page.getByRole('button',{name:'Вернуться на мост'}).click();
    await page.getByRole('button',{name:'О кадре',exact:true}).click();
    await page.getByRole('button',{name:'Со звуком · один выстрел'}).click();
    await page.waitForFunction(()=>document.querySelector('#single').textContent==='Повторить со звуком');
    console.log('Playback complete');
    await page.getByRole('button',{name:'Идти со звуком · 3 минуты'}).click();
    await page.waitForFunction(()=>!document.querySelector('#mark').hidden);
    await page.keyboard.press('Digit2');
    await page.waitForFunction(()=>document.querySelector('#hint').textContent.includes('Московские новости'));
    await page.keyboard.press('KeyE');
    await page.keyboard.press('KeyP');
    await page.getByRole('dialog').waitFor();
    console.log('Live entrance, object and pause complete');
    if(process.argv.includes('--measure'))await page.reload();
  }
  if(process.argv.includes('--measure')) {
    const rows=await page.evaluate(async()=>{
      const frames=[];
      for(let i=0;i<48;i++) {
        await new Promise(resolve=>requestAnimationFrame(resolve));
        const start=performance.now(), info=window.moscowFrame(i/47);
        const ms=performance.now()-start;
        frames.push({...info,start,ms});
        if(ms>12)console.log('M-1: frame '+i+' '+ms.toFixed(2)+' ms');
        if(i%12===11) console.log('M-1: '+(i+1)+' / 48');
      }
      return frames;
    });
    const p95=a=>a.sort((a,b)=>a-b)[Math.ceil(.95*a.length)-1];
    const code=p95(rows.map(r=>r.ms)),gap=p95(rows.slice(1).map((r,i)=>r.start-rows[i].start));
    console.log({frames:rows.length,codeP95ms:code,gapP95ms:gap,
      calls:Math.max(...rows.map(f=>f.calls)),triangles:Math.max(...rows.map(f=>f.triangles))});
    assert.ok(rows.every(f=>f.calls<=200 && f.triangles<=3000000));
    assert.ok(code<=16.7,'M-1: p95 code above 16.7 ms');
    const journey=await page.evaluate(async()=>{
      const frames=[];
      window.moscowReset();
      for(let i=0;i<48;i++){
        await new Promise(resolve=>requestAnimationFrame(resolve));
        const now=i<10?[0,2,4,6,8,8.674,8.79,9.03,9.93,10.44][i]:11+(i-10)*168/37;
        const start=performance.now(),info=window.moscowRecord(now);
        const ms=performance.now()-start;
        frames.push({...info,start,ms});
        if(ms>12)console.log('M-1: frame '+i+' '+ms.toFixed(2)+' ms');
        if(i%12===11)console.log('M-1: walk '+(i+1)+' / 48');
      }
      return frames;
    });
    const cost=p95(journey.map(r=>r.ms));
    console.log({routeFrames:journey.length,codeP95ms:cost,gapP95ms:p95(journey.slice(1).map((r,i)=>r.start-journey[i].start)),
      calls:Math.max(...journey.map(f=>f.calls)),triangles:Math.max(...journey.map(f=>f.triangles))});
    assert.ok(journey.every(f=>f.calls<=200&&f.triangles<=3000000));
    assert.ok(cost<=16.7,'M-1: p95 walk code above 16.7 ms');
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); await server.close(); }
