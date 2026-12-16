'use strict';
// Offline keyboard journeys, with a deliberately late first language response.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root='http://127.0.0.1:43140/index.html',events=root+'#onview/events/';
const html=fs.readFileSync(path.resolve(__dirname,'../docs/index.html')),shots=process.env.OV_SHOTS;
async function audit(){
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const errors=[];
  if(shots)fs.mkdirSync(shots,{recursive:true});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
    p.setDefaultTimeout(30000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    let release,pack=new Promise(resolve=>{release=resolve;});
    await p.route('**/*',async r=>{
      const dest=r.request().url().split('#')[0];
      if(dest===root)return r.fulfill({body:html,contentType:'text/html;charset=utf-8'});
      if(dest.includes('/i18n/ru.json'))await pack;
      return dest.endsWith('.json')?r.fulfill({body:'{}',contentType:'application/json'}):r.fulfill({status:204});
    });
    await p.addInitScript(()=>{localStorage.setItem('subhasta.seen','true');localStorage.setItem('subhasta.lang','ru');});
    await p.clock.setFixedTime(new Date('2026-12-15T10:01:00Z'));
    const get=s=>p.locator(s),paint=()=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(ok)))));
    const title='#ov-feature h2',walk='#ov-feature .ov-address .ov-walk-link',search='#ov-event-search';
    const archive='exhibition-hockney-pool',active='pushkin-fayet';
    const visible=async s=>{
      await get(s+':focus').waitFor();await paint();
      assert(await get(s).evaluate(el=>{
        const r=el.getBoundingClientRect(),mast=document.querySelector('.mast').getBoundingClientRect();
        return document.activeElement===el&&r.top>=mast.bottom&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth;
      }),s+' is visible with keyboard focus');
    };
    const open=async id=>{
      await p.goto(events+id,{waitUntil:'domcontentloaded'});
      await get(walk+'[href$="~'+id+'"]').waitFor();
      await visible(title);
      assert.equal(await get(title).getAttribute('aria-describedby'),'ov-programme-dates ov-programme-venue');
    };
    const back=async s=>{
      await p.waitForSelector('#ow-size');await p.goBack();await visible(s);
    };
    await open(archive);
    release();await get('html[lang=ru] '+title).waitFor();await visible(title);
    for(const lang of ['ru','en']){
      if(!(await p.getAttribute('html','lang')).startsWith(lang))await get('#langBtn').click();
      await get('html[lang|='+lang+'] '+title).waitFor();
      for(const [width,height] of [[320,680],[390,844],[834,900],[1440,960]]){
        await p.setViewportSize({width,height});
        for(const id of [active,archive]){
          await open(id);
          if(width===390&&shots)await p.screenshot({path:shots+'/'+lang+'-'+id+'.jpg',quality:91});
          await p.keyboard.press('Tab');await visible(walk);
          assert(await get(walk).evaluate(el=>el.getBoundingClientRect().height>=44));
          if(width===390){
            await p.keyboard.press('Enter');await back(walk);
            assert.equal(p.url(),events+id);
          }
        }
      }
      console.log(lang,'PASS · direct links, Tab, Enter and Back, archive and current events at four widths');
    }
    await p.setViewportSize({width:390,height:844});
    await open(active);
    await get('#ov-feature .ov-event-lens').press('Enter');
    await get('#ol-heading:focus').waitFor();
    await get('#ol-back').press('Enter');
    await visible('#ov-feature .ov-event-lens');
    await p.goto(events+'tula');await get('#ov-event-day').waitFor();await paint();
    assert.equal(await get(title+':focus').count(),0);
    await get('#ov-event-day').fill('2026-12-26');await get('#ov-event-day').blur();
    await get(search).fill('Little Prince');
    const radio='#ov-day-plan [value="14:00"]',submit='#ov-day-plan button[type=submit]';
    await get(radio).check();await get('#ov-meet-time').fill('13:20');
    await get(submit).press('Enter');await back(submit);
    assert.equal(await get(search).inputValue(),'Little Prince');
    assert.equal(await get('#ov-event-day').inputValue(),'2026-12-26');
    assert.equal(await get('#ov-meet-time').inputValue(),'13:20');assert(await get(radio).isChecked());
    const undated='#ov-day-plan .ov-walk-link';
    await get(undated).press('Enter');await back(undated);
    assert.equal(await get('#ov-meet-time').inputValue(),'13:20');assert(await get(radio).isChecked());
    await p.evaluate(()=>localStorage.setItem('subhasta.lang','ru'));
    pack=new Promise(resolve=>{release=resolve;});
    await p.reload({waitUntil:'domcontentloaded'});await get(search).fill('Little Prince');
    await get(search).evaluate(el=>el.setSelectionRange(2,5));
    release();await get('html[lang=ru] '+search).waitFor();await visible(search);
    assert.deepEqual(await get(search).evaluate(el=>[el.value,el.selectionStart,el.selectionEnd]),['Little Prince',2,5]);
    assert.deepEqual(errors,[]);
    console.log('PASS · City Lens, city calendar, dated and undated actions, delayed language and search caret');
  }finally{await browser.close();}
}
if(require.main===module)audit().catch(e=>{console.error(e);process.exitCode=1;});
