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
  await page.goto(address+'moscow-1993.html');
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
  await page.screenshot({path:process.argv[2] || 'briefs/moscow-1993/most.png',timeout:90000});
  assert.deepEqual(errors,[]);
} finally { await browser.close(); await server.close(); }
