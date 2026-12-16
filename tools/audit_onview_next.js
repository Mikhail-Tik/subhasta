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
    const get=s=>p.locator(s),click=s=>get(s).first().click();
    const key=async(s,k='Enter')=>{await get(s).first().focus();await p.keyboard.press(k);};
    const clock=async(time,paint=true)=>{
      await p.clock.setFixedTime(new Date(time));
      if(paint)await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
    };
    const city=async(slug,time)=>{
      await clock(time,false);
      await p.goto(root+'events/'+slug,{waitUntil:'domcontentloaded'});
      await p.waitForSelector('#ov-next summary');
      if(!await get('#ov-next').evaluate(el=>el.open))await key('#ov-next summary','Space');
      await p.waitForSelector('.ov-next-total');
    };
    const panel='#ov-next',meet='#ov-meet-time',choice='[name=ov-slot]:checked';
    const tula='[data-ov-next="tul-prince~2026-12-26~14:00"]';
    const marais='[data-ov-next="par-car-frost~2026-12-24~14:30"]';
    const night='[data-ov-clock^="night-at-manege-2026~"]';
    let layouts=0;
    async function layout(id){
      for(const lang of ['ru','en']){
        if(await get('html').getAttribute('lang')!==lang)await click('#langBtn');
        await p.waitForSelector('html[lang='+lang+'] #ov-next[open] .ov-next-total');
        for(const theme of ['light','dark']){
          if((await get('html').getAttribute('data-theme')||'light')!==theme)await click('#themeBtn');
          for(const width of [320,390,834,1440]){
            await p.setViewportSize({width,height:width<390?690:900});
            // Synchronise the new viewport and responsive typography before reading geometry.
            await p.evaluate(async()=>{await document.fonts.ready;await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())));});
            const bad=await p.evaluate(()=>[...document.querySelectorAll('body,.ov-head,.ov-head p,.ov-head h1,#ov-next,#ov-next *')]
              .filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>[n.id||n.tagName,n.scrollWidth,n.clientWidth]));
            assert.deepEqual(bad,[],id+'/'+lang+'/'+width+' '+JSON.stringify(bad));
            if(shots&&(width===390||width===1440))await get(panel).screenshot({path:shots+'/clock-'+id+'-'+width+'-'+lang+'-'+theme+'.jpg',quality:93});
            layouts++;
          }
        }
      }
      await p.setViewportSize({width:390,height:844});
    }
    await city('tula','2026-12-26T09:01Z');
    assert.match(await get('.ov-next-now').innerText(),/12:01/);
    assert.equal(await get('[data-ov-next]').count(),3);
    assert.equal(await get('#ov-next [data-state=started]').count(),2);
    await layout('tula');
    await get('#ov-event-search').fill('Маленький принц');
    assert.equal(await get('[data-ov-next]').count(),1);
    await key(tula);
    await p.waitForSelector('#ov-day-plan:focus');
    assert.equal(await get('#ov-event-day').inputValue(),'2026-12-26');
    assert.equal(await get(choice).inputValue(),'14:00');
    assert.equal(await get('#ov-feature .ov-badge').innerText(),'Scheduled sessions');
    assert.equal(await get(meet).inputValue(),'');
    await get(meet).fill('13:40');
    await clock('2026-12-26T09:02Z');
    assert.equal(await get(meet).inputValue(),'13:40');
    await click('#langBtn');
    assert.equal(await get('#ov-event-day').inputValue(),'2026-12-26');
    assert.equal(await get('#ov-next[open]').count(),1);
    assert.equal(await get(choice).inputValue(),'14:00');
    assert.equal(await get(meet).inputValue(),'13:40');
    assert.equal(await get('#ov-feature .ov-badge').innerText(),'По расписанию');
    await click('#ov-day-plan button');
    await p.waitForSelector('#ow-when');
    assert(p.url().endsWith('~tul-prince~s1:1-20261226-1400'));
    await click('[data-ow=share]');
    const invite=await p.evaluate(()=>window.sent);
    assert(!invite.url.includes('clock')&&invite.url.includes('/join/'));
    await p.goBack();
    await p.waitForSelector('#ov-next[open] [data-ov-next]');
    assert.equal(await get('#ov-event-search').inputValue(),'Маленький принц');
    assert.equal(await get(meet).inputValue(),'13:40');
    assert.equal(await get(choice).inputValue(),'14:00');
    await get(tula).focus();
    await clock('2026-12-26T11:00Z',false);
    await p.keyboard.press('Enter');
    assert.equal(await get(tula).count(),0);
    assert.equal(await get('#ov-next summary:focus').count(),1);
    assert.equal(await get(meet).inputValue(),'13:40');
    await p.goto(invite.url);
    await p.waitForSelector('.ow-agreed');
    assert.match(await get('.ow-agreed').innerText(),/14:00/);
    assert.equal(await get('#ov-next,#ov-day-plan').count(),0);
    await city('paris','2026-12-24T10:15Z');
    await get('#ov-event-search').fill('Сказки о зимних праздниках');
    assert.equal(await get('#ov-next [data-state=ended]').count(),1);
    assert.equal(await get('#ov-next [data-state=running]').count(),1);
    assert.equal(await get('[data-ov-next]').count(),2);
    assert.equal(await get('#ov-next [data-state=running] a').count(),2);
    await layout('marais');
    await key(marais);
    assert.equal(await get(choice).inputValue(),'14:30');
    await get(meet).fill('14:05');
    await key('[data-ov-next="par-car-frost~2026-12-24~15:30"]');
    assert.equal(await get(choice).inputValue(),'15:30');
    assert.equal(await get(meet).inputValue(),'14:05');
    await get('#ov-event-day').fill('2026-12-23');
    assert.equal(await get('[data-ov-next]').count(),0);
    assert.equal(await get('#ov-next [data-state=ended]').count(),1);
    await city('saint-petersburg','2026-12-19T20:59Z');
    assert.equal(await get(night).getAttribute('data-state'),'running');
    await clock('2026-12-19T21:00Z');
    assert.equal(await get(night).getAttribute('data-state'),'running');
    assert.equal(await get(night+' button').count(),0);
    await clock('2026-12-20T06:59Z');
    assert.equal(await get(night).getAttribute('data-state'),'running');
    await clock('2026-12-20T07:00Z');
    assert.equal(await get(night).getAttribute('data-state'),'ended');
    await get('#ov-event-city').selectOption('Paris');
    assert.match(await get('.ov-next-now').innerText(),/08:00/);
    await get('#ov-event-city').selectOption('');
    assert.equal(await get(panel).isVisible(),false);
    await get('#ov-event-city').selectOption('Tula');
    assert.equal(await get(panel).isVisible(),true);
    await click('[data-ov-live]');
    assert.equal(await get(panel).isVisible(),false);
    assert.deepEqual(errors,[]);
    console.log('PASS ·',layouts,'layouts, local times, keyboard, stale start, return, guest, exact end and overnight');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;});
