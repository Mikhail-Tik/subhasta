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
          const bad=await p.evaluate(()=>[...document.querySelectorAll('body,.ov-head,.ov-head p,.ov-head h1,#ov-day-plan,#ov-day-plan *')]
            .filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>[n.id||n.tagName,n.scrollWidth,n.clientWidth]));
          assert.deepEqual(bad,[],id+'/'+lang+'/'+width+' '+JSON.stringify(bad));
          if(shots&&width===390&&theme==='light')await get(plan).screenshot({path:shots+'/schedule-'+id+'-'+lang+'.jpg',quality:92});
        }
      }
      await p.setViewportSize({width:390,height:844});
    }
    async function exportCheck(when,code,id,start,finish,utc){
      await submit();
      await p.waitForSelector('#ow-when');
      assert.equal(await get('#ow-when').inputValue(),when);
      assert(p.url().endsWith(code),p.url());
      assert.equal(await get('.ow-sessions input:checked').inputValue(),start);
      await click('[data-ow=share]');
      const data=await p.evaluate(()=>window.sent);
      assert.equal(data.url,p.url().replace('/walk/','/join/'));
      assert(data.text.includes(finish)&&data.text.includes(when.slice(-5)));
      assert(!data.text.includes('2027'));
      const [d]=await Promise.all([p.waitForEvent('download'),click('[data-ow=ical]')]);
      const ics=fs.readFileSync(await d.path(),'utf8').replaceAll('\r\n ','');
      assert(ics.includes('DTSTART:'+utc)&&ics.includes(finish)&&ics.includes(data.url));
      await p.goBack();
      await p.waitForSelector(plan);
      assert.equal(await get('#ov-event-day').inputValue(),when.slice(0,10));
      if(id==='tul-prince')assert.equal(await get('#ov-event-search').inputValue(),'Маленький принц');
      assert.equal(await get(meet).inputValue(),when.slice(-5));
      assert.equal(await get(radio+':checked').inputValue(),start);
      await p.goto(data.url);
      await p.waitForSelector('.ow-agreed');
      assert((await get('.ow-agreed').innerText()).includes(finish));
      assert.equal(await get('.ow-sessions,#ov-day-plan,#ow-when').count(),0);
      await click('.ol-enter');
      await p.waitForSelector('#ol-arrival:not(:empty)');
      assert((await get('#ol-arrival').innerText()).includes(start));
      await click('#ol-route a');
      await p.waitForSelector('.ow-agreed');
      assert.equal(p.url(),data.url);
      console.log('PASS',id,when,finish,utc);
    }
    for(const lang of ['ru','en']){
      await p.goto(root+'events/tula',{waitUntil:'domcontentloaded'});
      await p.waitForSelector('#ov-event-day');
      await day('2026-12-26');
      await get('#ov-event-search').fill('Маленький принц');
      await p.waitForSelector('#ov-feature [data-ov-venue=tul-drama]');
      await p.waitForSelector(plan);
      if(await get('html').getAttribute('lang')!==lang)await click('#langBtn');
      await p.waitForSelector('html[lang='+lang+'] '+plan);
      assert.equal(await get(meet).inputValue(),'');
      assert.equal(await get(radio+':checked').count(),0);
      await submit();assert(await get('#ov-day-note').innerText());
      await choose('11:00');assert.equal(await get(meet).inputValue(),'');
      await submit();assert(await get('#ov-day-note').innerText());
      await get(meet).fill('13:40');
      assert.match(await get('#ov-day-note').innerText(),/11:00/);
      await choose('14:00');assert.equal(await get(meet).inputValue(),'13:40');
      await click('#langBtn');
      await p.waitForSelector('html[lang='+(lang==='ru'?'en':'ru')+'] '+plan);
      assert.equal(await get(radio+':checked').inputValue(),'14:00');
      assert.equal(await get(meet).inputValue(),'13:40');
      await click('#langBtn');
      await p.waitForSelector('html[lang='+lang+'] '+plan);
      assert.match(await get('#ov-day-note').innerText(),/13:40.*20/);
      await layout('tula',lang);
      await exportCheck('2026-12-26T13:40','~tul-prince~s1:1-20261226-1400','tul-prince','14:00','14:00','20261226T104000Z');
      await open('par-car-frost','2026-12-24');
      await click('[data-ov-meet=par-car-frost]');
      assert.equal(await get(radio).count(),4);
      await choose('14:30');await get(meet).fill('14:05');
      assert.match(await get('.ov-day-proof span a').getAttribute('href'),/agenda1280-1798119000/);
      await day('2026-12-23');
      assert.equal(await get(meet).inputValue(),'');
      assert.equal(await get(radio).count(),0);
      assert.match(await get(plan).innerText(),/10:00–11:00/);
      await day('2026-12-24');
      assert.equal(await get(radio+':checked').count(),0);
      await choose('14:30');await get(meet).fill('14:05');
      assert.match(await get('#ov-day-note').innerText(),/14:05.*25/);
      await layout('marais',lang);
      await exportCheck('2026-12-24T14:05','~par-car-frost~s1:1-20261224-1430','par-car-frost','14:30','14:30–15:30','20261224T130500Z');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · 32 layouts, agenda and feature, guest, viewfinder, date, language, browser Back and calendar');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;});
