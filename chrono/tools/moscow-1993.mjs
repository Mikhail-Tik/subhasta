// Independent M-1 entry. Leave the globe and the pack file count untouched.
import { build, preview } from 'vite';
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { strict as assert } from 'node:assert';

const config = { configFile: false, base: './', logLevel: 'error',
  build: { outDir: 'dist/moscow-1993', rolldownOptions: {input:resolve('moscow-1993.html')} },
  preview: { host:'127.0.0.1',port:4203 } };
await build(config);
if(process.argv.includes('--build')) process.exit(0);
const server=await preview(config);
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox']});
try {
  const page=await browser.newPage({viewport:{width:1920,height:1080}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
  page.on('console',m=>{if(m.type()==='error') {errors.push(m.text()); console.error(m.text())}});
  const address=server.resolvedUrls.local[0];
  page.on('request',r=>{ if(!r.url().startsWith(address) && !/^(data|blob):/.test(r.url())) errors.push(r.url()); });
  page.setDefaultTimeout(150000);
  await page.goto(address+'moscow-1993.html?capture');
  const capture=async seconds=>{
    const info=await page.evaluate(t=>window.moscowFrame(t),seconds/6);
    console.log(seconds,info);
    assert.ok(info.triangles>1000 && info.triangles<=3000000);
    assert.ok(info.calls>0 && info.calls<=200);
  };
  await capture(0);
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
  await page.screenshot({path:process.argv[2] || 'briefs/moscow-1993/most.png',timeout:90000});
  if(process.argv.includes('--series')) {
    for(const [seconds,stem] of [[2.035,'vystrel'],[2.34,'posle']]){
      await capture(seconds);
      await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
      await page.screenshot({path:'briefs/moscow-1993/'+stem+'.png',timeout:90000});
    }
    await page.getByRole('button').click();
    await page.getByRole('button',{name:'Повторить со звуком'}).waitFor();
  }
  if(process.argv.includes('--measure')) {
    const rows=await page.evaluate(async()=>{
      const frames=[];
      for(let i=0;i<48;i++) {
        await new Promise(resolve=>requestAnimationFrame(resolve));
        const start=performance.now(), info=window.moscowFrame(i/47);
        frames.push({...info,start,ms:performance.now()-start});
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
