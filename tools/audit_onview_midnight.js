'use strict';
// Local build only. The device stays on Pacific time. Simulate lifecycle
// notifications, including a persisted page, without relying on tab throttling.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
async function audit(){
  const base='https://example.invalid/index.html',root=base+'#onview/';
  const app=fs.readFileSync('docs/index.html','utf8'),ru=fs.readFileSync('docs/i18n/ru.json','utf8');
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  try{
    const p=await browser.newPage({timezoneId:'America/Los_Angeles',locale:'en-US',reducedMotion:'reduce',
      viewport:{width:390,height:844},serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.route('**/*',route=>{
      const file=route.request().url().split('#')[0];
      if(file===base)return route.fulfill({contentType:'text/html;charset=utf-8',body:app});
      if(file==='https://example.invalid/i18n/ru.json')return route.fulfill({contentType:'application/json',body:ru});
      return route.fulfill({status:204,body:''});
    });
    await p.addInitScript(()=>{
      localStorage.setItem('subhasta.seen','true');localStorage.setItem('subhasta.lang','en');
      let hidden=false;
      Object.defineProperty(document,'hidden',{get:()=>hidden});
      window.changeTab=away=>{hidden=away;document.dispatchEvent(new Event('visibilitychange'));};
    });
    const get=s=>p.locator(s).first(),tap=s=>get(s).press('Enter');
    const time=iso=>p.clock.setFixedTime(new Date(iso));
    const go=async(path,sel)=>{await p.goto(root+path);await p.waitForSelector(sel,{state:'attached'});};
    const tab=away=>p.evaluate(v=>window.changeTab(v),away);
    const restore=type=>p.evaluate(v=>window.dispatchEvent(new PageTransitionEvent(v,{persisted:true})),type);
    const night=async iso=>{await tab(true);await time(iso);await tab(false);};
    await time('2026-12-26T20:59:30Z');
    await go('events/msk-lugansky-brahms','#ov-feature .ov-badge.current');
    await tap('#ov-next summary');
    await p.waitForSelector('.ov-next-total');
    const clock=()=>get('.ov-next-now').textContent();
    assert.match(await clock(),/23:59/);
    await get('#ov-event-search').focus();
    await night('2026-12-26T21:00:30Z');
    assert.match(await clock(),/00:00/);
    assert.equal(await p.locator('#ov-feature .ov-badge.ended').count(),1);
    assert.equal(await p.locator('#ov-event-search:focus').count(),1);
    assert.equal(await p.locator('#ov-agenda li:has([data-ov-programme="msk-lugansky-brahms"]) .ov-badge.ended').count(),1);
    console.log('Moscow clock, calendar selection, row and search focus passed');
    const work='ru-polenov-moscow-courtyard',step='[data-ov-event=show]';
    for(const [id,midnight] of [[work,'2027-01-17T21:00Z'],['hockney-pool','2025-09-01T22:00Z'],['rembrandt-arms-akimbo','2026-10-05T04:00Z']]){
      const cut=Date.parse(midnight);
      await time(cut-30000);
      await go(id,'#ov-record .ov-badge.current');
      await tap(step);
      await p.evaluate(()=>{window.globe=document.querySelector('#ov-record canvas');});
      await restore('pagehide');await time(cut+30000);await restore('pageshow');
      assert.equal(await p.locator('#ov-record .ov-badge.ended').count(),1);
      assert.match(await get('.ov-docs .ov-range + small').textContent(),/Exhibition ended/);
      assert.match(await get('.ov-evidence').textContent(),/Exhibition ended/);
      assert.equal(await p.locator(step+'[aria-pressed=true]:focus').count(),1);
      assert(await p.evaluate(()=>window.globe===document.querySelector('#ov-record canvas')));
      if(id===work)assert.match(await get('[data-start-kind=show] .ov-walk-link').textContent(),/Past display/);
    }
    // With the page visible, the alarm must fire without a focus or tab event.
    await time('2027-01-17T20:59:30Z');
    const row='[data-ov-work="'+work+'"]';
    await go('russia/moscow',row);
    await tap('[data-ov-mode="1"]');
    await get('#ov-q').fill('Polenov');
    await get(row).focus();
    await time('2027-01-17T20:59:58Z');await tab(false);
    await time('2027-01-17T21:00:01Z');
    await p.waitForSelector(row+':focus .ov-badge.ended',{state:'attached',timeout:8000});
    await night('2027-01-17T20:59:30Z');
    await tap('[data-ov-filter=current]');await get('#ov-q').focus();
    assert.equal(await p.locator(row).count(),1);
    await night('2027-01-17T21:00:30Z');
    assert.equal(await p.locator(row).count(),0);
    assert.equal(await get('#ov-q:focus').inputValue(),'Polenov');
    console.log('Moscow, Paris and Toronto records, catalogue alarm, focus and active filter passed');
    await time('2026-12-25T20:59:30Z');
    await go('events/tul-prince','#ov-event-day');
    await get('#ov-event-day').fill('2026-12-26');
    const slot='[name=ov-slot][value="14:00"]';
    await get(slot).check();await get('#ov-meet-time').fill('13:40');await get('#ov-meet-time').focus();
    await night('2026-12-25T21:00:30Z');
    assert(await get(slot).isChecked());
    assert.equal(await get('#ov-meet-time:focus').inputValue(),'13:40');
    await night('2026-12-26T21:00:30Z');
    assert.equal(await p.locator('#ov-day-plan').count(),0);
    assert.equal(await p.locator('#ov-event-day:focus').count(),1);
    await tap('#langBtn');await p.waitForSelector('html[lang|=ru] #ov-feature');
    await time('2026-12-26T20:59:30Z');await go('events/msk-lugansky-brahms','#ov-feature .ov-badge.current');
    await night('2026-12-26T21:00:30Z');
    assert.equal(await p.locator('#ov-feature .ov-badge.ended').count(),1);
    console.log('Dated meeting, expired session, fallback focus and Russian UI passed');
    await time('2026-12-25T20:59:30Z');
    await go('join/kzn-hermitage.kzn-annunciation~history~4~2026-12-26T12:00~kzn-nicholas~p1:kzn-meeting-place','.ol-enter');
    await tap('.ow-jumps [data-ow=fresh]');
    await tap('[data-question="0"] [data-answer="1"]');
    await p.evaluate(()=>{window.round=document.querySelector('#ow-round');});
    await night('2026-12-25T21:00:30Z');
    assert(await p.evaluate(()=>window.round===document.querySelector('#ow-round')));
    assert.match(await get('#ow-quiz-score').innerText(),/^1 \/ 3/);
    await tap('.ol-enter');await p.waitForSelector('#ol-heading');
    await get('#ol-heading').fill('137');await p.evaluate(()=>{window.hud=document.querySelector('#ol-heading');});
    const hash=p.url();await night('2026-12-26T21:00:30Z');
    assert.equal(p.url(),hash);assert(await p.evaluate(()=>window.hud===document.querySelector('#ol-heading')));
    assert.equal(await get('#ol-heading').inputValue(),'137');
    assert.equal(await p.locator('#ol-tip [data-question="0"] .right').count(),1);
    assert.deepEqual(errors,[]);
    console.log('Private round, answered question, manual HUD and console passed');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;});
