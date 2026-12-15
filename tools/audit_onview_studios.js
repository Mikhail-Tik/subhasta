'use strict';
// All requests intercepted. The device clock is deliberately outside both cities.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
async function audit(){
  const base='https://example.invalid/index.html',root=base+'#onview/';
  const app=fs.readFileSync('docs/index.html','utf8'),ru=fs.readFileSync('docs/i18n/ru.json','utf8');
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const shots=process.env.OV_SHOTS,errors=[];
  if(shots)fs.mkdirSync(shots,{recursive:true});
  try{
    const p=await browser.newPage({reducedMotion:'reduce',timezoneId:'Pacific/Honolulu',serviceWorkers:'block',viewport:{width:390,height:844}});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
    await p.route('**/*',route=>{
      const dest=route.request().url().split('#')[0];
      if(dest===base)return route.fulfill({contentType:'text/html;charset=utf-8',body:app});
      if(dest==='https://example.invalid/i18n/ru.json')return route.fulfill({contentType:'application/json',body:ru});
      return route.fulfill({status:204,body:''});
    });
    await p.addInitScript(()=>{
      localStorage.setItem('subhasta.seen','true');localStorage.setItem('subhasta.lang','ru');
      Object.defineProperty(navigator,'share',{value:async data=>{window.sent=data;}});
    });
    await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    const get=s=>p.locator(s),click=s=>get(s).first().click();
    const entries=['msk-zotov-animation','spb-hermitage-sirotkin','msk-mhat-eight-women','spb-colab-lounge'];
    for (const id of entries){
      await p.goto(root+'events/'+id,{waitUntil:'domcontentloaded'});
      await p.waitForFunction(id=>document.querySelector('[data-ov-programme="'+id+'"]')?.getAttribute('aria-pressed')==='true',id,{timeout:15000});
      for (const lang of ['ru','en']){
        if(await get('html').getAttribute('lang')!==lang)await click('#langBtn');
        await p.waitForSelector('html[lang='+lang+'] #ov-feature h2');
        for(const theme of ['light','dark']){
          if((await get('html').getAttribute('data-theme')||'light')!==theme)await click('#themeBtn');
          for(const width of [390,834,1440,1920]){
            await p.setViewportSize({width,height:width<480?844:1000});
            await p.evaluate(async()=>{await document.fonts.ready;await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())));});
            const bad=await p.evaluate(()=>[...document.querySelectorAll('body,.ov-head,#ov-feature,#ov-feature *,#ov-agenda')]
              .filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>[n.id||n.tagName,n.scrollWidth,n.clientWidth]));
            assert.deepEqual(bad,[],id+'/'+lang+'/'+width+' '+JSON.stringify(bad));
            if(shots&&width===390&&theme==='light')await get('#ov-feature').screenshot({path:shots+'/'+id+'-'+lang+'.jpg',quality:92});
          }
        }
      }
      console.log(id,'ok')
    }
    assert.deepEqual(errors,[]);
    console.log('PASS 64 offline calendar layouts, no console errors');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1});
