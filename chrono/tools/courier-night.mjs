// CHROME_PATH=/usr/bin/chromium node tools/courier-night.mjs 'http://127.0.0.1:5188/?still#courier' /path/to/report 1280
// The same guide, 120 Hz physics, real DOM actions. Draw only the frames
// being inspected. Timings are in scene seconds, not browser performance.
import { chromium } from 'playwright';
import { mkdirSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const [url,dir,format='1280',singleFile]=process.argv.slice(2);
const width=Number(format),mobile=width<1000;
const height=width===390?844:width===844?390:720;
const viewport={width,height};
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,env:{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'4'},
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-gpu','--disable-software-rasterizer','--use-gl=angle',
    '--use-angle=gl-egl','--disable-vulkan','--disable-dev-shm-usage','--disable-gpu-watchdog']});
const shots=[],errors=[];
mkdirSync(dir,{recursive:true});
try{
  const page=await browser.newPage({viewport,screen:viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  page.setDefaultTimeout(360000);
  page.on('pageerror',e=>{console.log(e);errors.push(e.message)});
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
  page.on('console',m=>{if(m.type()==='warning')console.log(m.text().slice(0,180));if(m.type()==='error'&&!m.text().includes('404')){console.log(m.text());errors.push(m.text().slice(0,400))}});
  await page.routeWebSocket('**/*',()=>{});
  await page.addInitScript(()=>{
    window.completions=[];
    window.addEventListener('urok-konec',ev=>window.completions.push(ev.detail));
  });
  // Serve a single response from the offline build and reject network dependencies.
  if(singleFile){
    await page.route('**/*',route=>{
      const r=route.request();
      if(r.isNavigationRequest()&&r.url().split('#')[0]===url.split('#')[0])
        return route.fulfill({path:singleFile,contentType:'text/html; charset=utf-8'});
      if(/^https?:/.test(r.url())){errors.push(r.url());return route.abort()}
      return route.continue();
    });
  }
  await page.goto(url);
  await page.waitForFunction(()=>window.__chrono?.journey);
  const tap=async selector=>{
    const button=page.locator(selector);
    if(mobile)await button.tap({timeout:135000});else await button.click({timeout:135000});
  };
  const snap=async name=>{
    await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
    const data=await page.evaluate(()=>{
      const a=window.__chrono,g=a.guide(),r=g.journey.ride;
      const rect=selector=>{const el=document.querySelector(selector);return !el||el.hidden?null:el.getBoundingClientRect()};
      const b=rect('.cg-bag'),overlap=[];
      if(b)for(const id of ['.cg-sign','.cg-talk','.cg-stroke','.cg-end','.cg-date']){
        const t=rect(id);
        if(t&&Math.min(b.bottom,t.bottom)>Math.max(b.top,t.top)&&Math.min(b.right,t.right)>Math.max(b.left,t.left))overlap.push(id);
      }
      return {time:+g.elapsed.toFixed(3),x:+r.x.toFixed(2),dialogue:g.dialogue.current?.actor,seen:g.journey.watch.seen,
        heard:g.dialogue.heard.size,served:r.water.served,deliver:+r.delivery.toFixed(2),ended:g.ended,overlap};
    });
    console.log(name,JSON.stringify(data));
    await page.screenshot({path:join(dir,width+'-'+name+'.jpg'),quality:96});
    shots.push({name,...data});
    if(data.overlap.length)errors.push(name+' сумка перекрывает '+data.overlap.join(', '));
    return data;
  };
  const wait=async step=>page.evaluate(step=>{
    const a=window.__chrono,g=a.guide(),j=g.journey,r=j.ride;
    const reached=()=>{
      switch(step){
        case 'fork':return g.hillTurn;
        case 'hill':return g.ahead;
        case 'take':return j.watch.line(r)==='Взять';
        case 'ask':return !!g.speaker;
        case 'reply':return !!g.dialogue.question;
        case 'second':return g.dialogue.age>4;
        case 'offer':return g.offering;
        case 'end':return g.ended;
        default:return r.x>=step;
      }
    };
    for(let i=0;i<10500&&!g.ended&&!reached();i++)g.advance(1/30);
    if(!reached())throw Error('Пропущено '+step+' у '+r.x);
    a.tour(0);
  },step);
  const tick=seconds=>page.evaluate(dt=>{window.__chrono.tour(dt)},seconds);
  const pose=async n=>page.waitForSelector('.cg-pouch[open] canvas[data-pose="'+n+'"]',{timeout:170000});
  await snap('start');
  await tap('.cg-bag');await pose(1);
  await snap('bag');
  await tap('.cp-main');await pose(2);await snap('paper');
  await tap('.cp-way');await tap('.cp-route nav button:nth-child(2)');await snap('notes');
  await tap('.cp-return:visible');await tap('.cp-main');await pose(1);
  await tap('.cp-gun');
  await page.waitForSelector('.cg-flint[open] [data-play]:enabled');
  await snap('gun');
  await tap('.cg-flint [data-play]');
  await page.waitForSelector('.cg-flint [data-play]:enabled',{timeout:150000});
  await snap('spent');
  await tap('.cg-flint [data-close]');
  assert.equal(await page.locator('.cg-pouch[open]').count(),1);
  await tap('.cp-close');
  await tap('.cg-sign');
  await tick(3.2);await wait(27);await snap('road');
  if(!mobile){
    await wait('fork');await snap('fork');
    await page.keyboard.down('ArrowRight');await wait('hill');await page.keyboard.up('ArrowRight');
    await wait('take');await snap('hill');await tap('.cg-sign');
    await tick(1);await tap('.cg-sign');await tick(1.7);
    await snap('glass');await page.keyboard.press('Equal');await tick(4.1);
    assert.ok((await snap('focus')).seen);await tap('.cg-sign');
  }
  for(let i=0;i<3;i++){
    if(i===1){await wait(445);await snap('bridge')}
    await wait('ask');await tap('.cg-talk');
    await wait('reply');await snap('talk'+i);
    await tap('.cg-talk');await wait('second');await snap('answer'+i);
    await tap('.cg-pass');await tick(1);
  }
  await wait('offer');const offer=await snap('gate');
  assert.equal(offer.heard,3);assert.equal(offer.served,true);
  await tap('.cg-sign');await tick(1.4);await snap('hand');
  await wait('end');assert.ok((await snap('end')).ended);
  const done=await page.evaluate(()=>window.completions);
  assert.equal(done.length,1);assert.equal(done[0].done,true);
  await tap('.cg-bag');await pose(1);await snap('empty');
  await tap('.cp-main');await snap('text');await tap('.cp-report summary');await snap('report');
  assert.ok(await page.evaluate(()=>{
    const entry=document.querySelector('.cp-report details');
    return entry.open&&entry.querySelector('blockquote').getBoundingClientRect().top<document.querySelector('.cp-report').getBoundingClientRect().bottom;
  }));
  await tap('.cp-report summary');await tap('.cp-return:visible');
  await tap('.cp-close');
  await tap('.cg-end button');await tick(.05);
  const start=await snap('again');
  assert.ok(!start.ended&&!start.served&&!start.heard&&start.time<1);
  assert.deepEqual(errors,[]);
  console.log('ok',JSON.stringify(done));
}finally{
  writeFileSync(join(dir,width+'.json'),JSON.stringify({width,height,shots,errors},null,2)+'\n');
  await browser.close();
}
