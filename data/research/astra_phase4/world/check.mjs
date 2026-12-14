// Isolated Chromium smoke test, no network access or HTML output.
// Optional argument is a directory for raw browser screenshots.
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {modules} from '../atlas.mjs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const three=pathToFileURL(createRequire(new URL('../../../../chrono/package.json',import.meta.url)).resolve('three'));
const explore=process.argv[2]==='--explore';
const browser=await chromium.launch({headless:!explore,executablePath:process.env.CHROME_PATH||undefined,
  args:explore?[]:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[],base='http://127.0.0.1:38185/';
const files=new Set([...modules.map(n=>n+'.json'),'atlas.mjs','sandbox.mjs','entry.mjs','object-scale.mjs',
  'scale-compare.mjs','date-basis.mjs',...['blocks','stage','canal','sky','lane','garden','life','journey',
    'index','styles','sound'].map(m=>'world/'+m+'.mjs')]);
try{
  const page=await browser.newPage({viewport:explore?null:{width:960,height:576}});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('pageerror',e=>errors.push(e.stack));
  await page.route('**/*',async r=>{
    const url=r.request().url(),name=url.slice(base.length);
    if(url===base)return r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset=utf-8><body style="margin:0"><div id="app"></div></body>'});
    const dep=['three.module.js','three.core.js'].includes(name);
    if(!url.startsWith(base)||(!dep&&!files.has(name))){errors.push(url);return r.abort();}
    return r.fulfill({contentType:name.endsWith('.json')?'application/json':'text/javascript',
      body:await readFile(dep?new URL(name,three):new URL('../'+name,import.meta.url))});
  });
  await page.goto(base);

  const dir=!explore&&process.argv[2];
  if(dir)await mkdir(dir,{recursive:true});
  const {build}=createRequire(new URL('../../../../chrono/package.json',import.meta.url))('vite');
  const packed=await build({configFile:false,publicDir:false,logLevel:'error',
    root:fileURLToPath(new URL('.',import.meta.url)),build:{write:false,minify:'oxc',target:'es2022',
      rolldownOptions:{input:fileURLToPath(new URL('index.mjs',import.meta.url)),
        preserveEntrySignatures:'strict',output:{format:'es'}}}});
  assert.equal(packed.output.length,1);
  const [chunk]=packed.output;
  assert.deepEqual(chunk.exports,['mountWorld']);
  assert.deepEqual([...chunk.imports,...chunk.dynamicImports],[]);
  console.log(browser.version(),'3D ES bytes',Buffer.byteLength(chunk.code),'gzip',gzipSync(chunk.code).length);
  async function boot(lang){
    await page.evaluate(async lang=>{
      document.body.style.setProperty('--world-height','100svh');
      const [{openSandbox},{mountWorld},THREE]=await Promise.all(
        [import('./entry.mjs'),import('./world/index.mjs'),import('./three.module.js')]);
      const app=document.querySelector('#app');
      window.panel=openSandbox(app,{lang,world:(host,options)=>{
        window.player=mountWorld(host,{...options,THREE});
        window.ui=host.firstChild.shadowRoot;
        return player;
      }});
      window.catalogue=app.firstChild.shadowRoot;
      window.findButton=(text,root=ui)=>[...root.querySelectorAll('button')].find(b=>
        b.getAttribute('aria-label')===text||b.textContent===text);
      window.frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      window.drawn=async()=>{
        // Include GPU completion for a frame submitted AFTER the input.
        const start=performance.now(),n=player.stats().frames;
        while(player.stats().frames===n){
          await frame();
          if(performance.now()-start>20000)throw Error('No new frame '+JSON.stringify([ui.querySelector('canvas').getBoundingClientRect(),player.stats(),document.hidden]));
        }
        const gl=ui.querySelector('canvas').getContext('webgl2');
        const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
        gl.flush();
        while(gl.clientWaitSync(f,0,0)===gl.TIMEOUT_EXPIRED){
          await frame();
          if(performance.now()-start>20000)throw Error('GPU timeout');
        }
        gl.deleteSync(f);
      };
      window.enter=async()=>{
        const start=performance.now();
        catalogue.querySelector('nav button:last-child').click();
        await drawn();
        return [Math.round(performance.now()-start),player.stats()];
      };
    },lang);
    console.log(lang,'entry ms and frame counters',await page.evaluate(()=>enter()));
    assert.deepEqual(errors,[]);
  }
  const snap=async name=>{
    if(dir)await page.screenshot({path:join(dir,name+'.jpg'),quality:93});
  };
  await boot('ru');
  if(explore){
    console.log('Close the Chromium window to finish the local review.');
    await page.waitForEvent('close',{timeout:0});
  }else{
  const result=await page.evaluate(async()=>{
    const switches=[],canvas=ui.querySelector('canvas');
    let max=0;
    for(const name of ['Москва','Петербург','1866','Москва','1896','Петербург','1876']){
      const start=performance.now();
      findButton(name).click();await drawn();
      const p=player.get(),s=player.stats();
      if(!s.calls||s.cache.length>2||ui.querySelector('canvas')!==canvas||
        s.cache.at(-1)!==p.city+p.date.slice(0,4)||p.minutes!==1020)throw Error('Scene lifecycle');
      switches.push([s.cache.at(-1),Math.round(performance.now()-start)]);
      max=Math.max(max,s.worst);
    }
    canvas.focus();
    canvas.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',bubbles:true}));
    await drawn();
    if(player.get().z>=16)await drawn();
    canvas.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',bubbles:true}));
    if(player.get().z>=16)throw Error('Keyboard movement');
    const rail=ui.querySelector('input[type=range]');
    rail.value='1222';rail.dispatchEvent(new Event('input'));
    findButton('Дата').click();
    const d=ui.querySelector('input[type=date]');
    d.value='1876-07-14';d.dispatchEvent(new Event('change'));
    findButton('Виды и истории').click();findButton('Вода').click();
    findButton('Сохранить вид').click();
    const saved=player.get();
    findButton('Дата').click();findButton('Один момент').click();
    findButton('Москва').click();
    if(player.get().minutes!==1251)throw Error('Solar synchrony');
    findButton('Петербург').click();
    await drawn();
    if(JSON.stringify(player.get())!==JSON.stringify(saved))throw Error('Local viewpoint');
    return {max,switches,saved};
  });
  console.log(result);assert.ok(result.max<=115);
  assert.deepEqual(errors,[]);
  await page.waitForFunction(()=>ui.querySelector('.key').hidden);
  await snap('canal');
  const restored=await page.evaluate(async()=>{
    const before=player.get();
    const b=ui.querySelector('.marker:not([hidden])');
    if(!b)throw Error('Missing projected marker');
    b.click();await frame();
    const seen=player.stats().frames;
    await frame();
    if(catalogue.querySelector('section').hidden||!catalogue.querySelector('main h2')||
      player.stats().frames!==seen)throw Error('Record did not suspend the player');
    await enter();
    if(JSON.stringify(player.get())!==JSON.stringify(before))throw Error('Record lost camera');
    findButton('Москва').click();
    player.set({minutes:685,date:'1896-07-14',pitch:.115,yaw:-.07});
    await drawn();
    return player.stats();
  });
  console.log('return',restored);assert.ok(restored.worst<=115);
  await snap('lane');
  await page.evaluate(async()=>{
    findButton('Звук улицы').click();
    await drawn();
    if(findButton('Звук улицы').getAttribute('aria-pressed')!=='true')throw Error('Audio did not activate');
    findButton('Звук улицы').click();
    panel.open('near-demidov');
    findButton('Прогулка по району · 3D · U',catalogue).click();
    await drawn();
    if(player.get().city!=='spb')throw Error('Missing catalogue link');
  });
  await page.evaluate(()=>panel.dispose());
  await page.reload();
  await page.setViewportSize({width:390,height:760});
  await boot('en');
  const mobile=await page.evaluate(async()=>{
    findButton('Bookmarks').click();
    ui.querySelector('.card .entry').click();
    await drawn();
    return {pose:player.get(),width:ui.querySelector('.world').scrollWidth};
  });
  assert.deepEqual(mobile.pose,result.saved);
  assert.equal(mobile.width,390);
  await snap('mobile');
  const canvas=page.locator('canvas');
  const yaw=mobile.pose.yaw;
  await page.mouse.move(185,408);await page.mouse.down();await page.mouse.move(215,416);await page.mouse.up();
  assert.notEqual(await page.evaluate(()=>player.get().yaw),yaw);
  assert.equal(await canvas.count(),1);
  await page.evaluate(async()=>{
    findButton('Bookmarks').click();findButton('Remove').click();
    if(ui.querySelector('.card .entry'))throw Error('Remove failed');
    findButton('Close').click();
    const button=findButton('Loop day, two minutes per second');
    player.set({minutes:1439});button.click();
    const start=performance.now();
    while(player.get().minutes===1439&&performance.now()-start<6000)await frame();
    button.click();
    if(player.get().minutes>100||player.get().date!=='1876-07-14')throw Error('Day loop');
    panel.dispose();
    if(document.querySelector('#app').childElementCount)throw Error('Player teardown');
  });
  assert.deepEqual(errors,[]);
  console.log('PASS · 6 city/year combinations, solar sync, keyboard, pointer, day loop, atlas return, bookmark reload, RU/EN, disposal');
  }
}finally{
  if(errors.length)console.error(errors.slice(0,3));
  await browser.close();
}
