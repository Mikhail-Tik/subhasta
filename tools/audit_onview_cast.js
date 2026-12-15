'use strict';
// All requests intercepted. The phone clock is in another time zone.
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
    const plan='#ov-day-plan',meet='#ov-meet-time',radio=plan+' input[type=radio]';
    const submit=()=>click(plan+' button');
    const choose=at=>click(radio+'[value="'+at+'"]');
    const day=async value=>{await get('#ov-event-day').fill(value);await get('#ov-event-day').blur();};
    const open=async(id,date)=>{
      await p.goto(root+'events/'+id,{waitUntil:'domcontentloaded'});
      await p.waitForSelector('#ov-event-day');
      await day(date);
      await p.waitForSelector(plan);
    };
    const widths=[320,390,834,1440];
    async function layout(id,lang){
      for(const theme of ['light','dark']){
        if((await get('html').getAttribute('data-theme')||'light')!==theme)await click('#themeBtn');
        for(const width of widths){
          await p.setViewportSize({width,height:width<390?690:900});
          // Synchronise the new viewport and responsive typography before reading geometry.
          await p.evaluate(async()=>{await document.fonts.ready;await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())));});
          assert.equal(await get('.ov-cast-list small').evaluate(e=>getComputedStyle(e).color),'rgb(212, 207, 198)');
          const bad=await p.evaluate(()=>[...document.querySelectorAll('body,.ov-head,.ov-head p,.ov-head h1,#ov-day-plan,#ov-day-plan *,.ov-cast,.ov-cast-list,.ov-cast-list *')]
            .filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>[n.id||n.tagName,n.scrollWidth,n.clientWidth]));
          assert.deepEqual(bad,[],id+'/'+lang+'/'+width+' '+JSON.stringify(bad));
          if(shots&&width===390)await get('.ov-cast').screenshot({path:shots+'/schedule-'+id+'-'+lang+'-'+theme+'.jpg',quality:92});
        }
      }
      await p.setViewportSize({width:390,height:844});
    }
    p.setDefaultTimeout(9000);
    p.setDefaultNavigationTimeout(30000);
    for (const [id,date,morning,late] of [['spb-mk-cinderella','2027-01-03','13:00','18:00'],['spb-arts-square-nutcracker','2026-12-26','13:00','18:00']]){
      await open(id,date);
      for (const lang of ['ru','en']){
        if(await get('html').getAttribute('lang')!==lang)await click('#langBtn');
        await p.waitForSelector('html[lang='+lang+'] .ov-cast[open]');
        const casts=get('[data-ov-cast]');
        assert.equal(await casts.count(),2);
        await choose(morning);
        assert.equal(await get('[data-ov-cast][aria-current="true"]').getAttribute('data-ov-cast'),date+'T'+morning);
        const chosen=await get('[data-ov-cast][aria-current="true"]').textContent();
        await choose(late);
        assert.equal(await get('[data-ov-cast][aria-current="true"]').getAttribute('data-ov-cast'),date+'T'+late);
        assert.notEqual(await get('[data-ov-cast][aria-current="true"]').textContent(),chosen);
        await layout(id,lang);
      }
    }
    await p.goto(root+'events/spb-arts-square-nutcracker',{waitUntil:'domcontentloaded'});
    await day('');
    await p.waitForSelector('.ov-cast');
    assert.equal(await get('[data-ov-cast]').count(),27);
    assert.deepEqual(errors,[]);
    console.log('PASS · 32 layouts including day filters and selected cast, 27 Nutcracker performances without date, no runtime exceptions');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1});
