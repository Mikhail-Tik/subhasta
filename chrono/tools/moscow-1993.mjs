// Independent M-1 entry. Leave the globe and the pack file count untouched.
import { build, preview } from 'vite';
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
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
  const capture=async seconds=>{
    const info=await page.evaluate(t=>window.moscowFrame(t),seconds/6);
    console.log(seconds,info);
    assert.ok(info.triangles>1000 && info.triangles<=3000000);
    assert.ok(info.calls>0 && info.calls<=200);
  };
  await capture(0);
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
  const first=process.argv.slice(2).find(arg=>!arg.startsWith('--')) || 'briefs/moscow-1993/most.png';
  await page.screenshot({path:first,timeout:90000});
  if(process.argv.includes('--series')) {
    for(const [seconds,stem] of [[2.035,'vystrel'],[2.34,'posle']]){
      await capture(seconds);
      await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
      await page.screenshot({path:'briefs/moscow-1993/'+stem+'.png',timeout:90000});
    }
    await page.getByRole('button',{name:'О кадре'}).click();
    await page.getByRole('dialog').waitFor();
    await page.getByRole('button',{name:'Вернуться на мост'}).click();
    await page.getByRole('button',{name:'Со звуком · один выстрел'}).click();
    await page.getByRole('button',{name:'Повторить со звуком'}).waitFor();
    console.log('Playback complete');
  }
  if(process.argv.includes('--measure')) {
    const rows=await page.evaluate(async()=>{
      const frames=[];
      for(let i=0;i<48;i++) {
        await new Promise(resolve=>requestAnimationFrame(resolve));
        const start=performance.now(), info=window.moscowFrame(i/47);
        frames.push({...info,start,ms:performance.now()-start});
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
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); await server.close(); }
