'use strict';
const {server}=require('./audit_onview');
const {OV_EVENTS}=require('./check_onview');
const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
async function audit(){
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const origin='http://127.0.0.1:'+server.address().port;
  const base=origin+'/index.html#onview/';
  const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const directory=process.env.OV_SHOTS,errors=[];
  if(directory)fs.mkdirSync(directory,{recursive:true});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},colorScheme:'light',reducedMotion:'reduce'});
    await p.route(/^https?:\/\/(?!127\.0\.0\.1:)/,r=>r.abort());
    // Offline audit. Use the site's local font fallback, with all external requests blocked.
    await p.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:204,contentType:'text/css',body:''}));
    await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    await p.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(60000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    const get=s=>p.locator(s);
    const prog=id=>OV_EVENTS.find(e=>e.id===id);
    const art=prog('msk-letov'),club=prog('msk-ges2-collecting'),gallery=prog('spb-gart-native-soil');
    const selector=(root,e)=>root+' [data-terms="'+e.id+'"]';
    const walk=(e,day)=>e.venueId+'.'+(e===art?'msk-ges-2':e===club?'msk-voznesensky':'spb-manege')+'~art~4~'+day+'T13:30~';
    const calendar=async day=>{
      await get('#ov-event-day').fill(day);
      await get('#ov-event-day').dispatchEvent('change');
    };
    const reschedule=async at=>{
      await get('#ow-when').fill(at);
      await get('#ow-when').blur();
      await p.waitForFunction(time=>location.hash.includes(time),at);
    };
    await p.goto(base+'events/'+art.id);
    await p.waitForSelector('#ov-event-day');
    for(const [i,lang] of ['ru','en'].entries()){
      if(!(await p.getAttribute('html','lang')).startsWith(lang))await p.click('#langBtn');
      await p.waitForSelector('html[lang|='+lang+'] #v-onview');
      const check=async(root,e,active,linked=true)=>{
        const item=get(selector(root,e)).first();
        if(!active&&!e.access){
          assert.equal(await item.count(),0,root+' '+e.id+' stale conditions');
          return;
        }
        await item.waitFor({state:'attached'});
        const text=await item.textContent();
        assert.equal(text.includes(e.datedAccess.text[i]),active,root+' '+e.id+' '+text);
        if(e.access)assert(text.includes(e.access[i]));
        if(linked)assert.equal(await item.locator('a').getAttribute('href'),e.url);
        assert(await item.evaluate(el=>el.scrollWidth<=el.clientWidth+1),root+' '+e.id+' overflow');
      };
      for(const [e,date,other] of [[art,'2026-12-21','2026-12-22'],[club,'2026-12-18','2026-12-11'],[gallery,'2026-12-20','2027-01-02']]){
        await p.goto(base+'events/'+e.id);
        await get('#ov-feature .ov-event-lens[href$="/'+e.id+'"]').waitFor();
        for(const [day,show] of [[date,true],[other,false],[date,true]]){
          await calendar(day);
          await check('#ov-feature',e,show);
          await check('#ov-agenda',e,show,false);
        }
        await get('#ov-feature .ov-event-lens').click();
        await check('.ol-facts',e,true);
        await get('#ol-back').click();
        await p.waitForSelector('#ov-event-day');
        assert.equal(await get('#ov-event-day').inputValue(),date);
        if(e===art){
          await get('#ov-event-search').fill(e.datedAccess.text[i].split(' ').slice(0,5).join(' '));
          const hit=get('[data-ov-programme="'+e.id+'"]');
          await hit.waitFor({state:'attached'});
          await calendar(other);await hit.waitFor({state:'detached'});
          await calendar(date);await hit.waitFor({state:'attached'});
        }
        await p.goto(base+'walk/'+walk(e,date));
        const preview=get('.ow-terms').filter({has:get('[data-terms="'+e.id+'"]')});
        await preview.locator('summary').click();
        await check('.ow-terms[open]',e,true);
        await get('#ow-show-'+e.venueId).selectOption(e.id);
        await check('.ow-selected',e,true);
        await check('.ow-agenda',e,true,false);
        await reschedule(other+'T14:00');
        await check('.ow-selected',e,false);
        const hints=await get('#ow-show-'+e.venueId).getAttribute('aria-describedby')||'';
        assert.equal(hints.includes('ow-access-'+e.venueId),!!e.access);
        await reschedule(date+'T13:30');
        await check('.ow-selected',e,true);
        if(e===art){
          const options=get('.ow-find').first();
          if(!await options.evaluate(node=>node.open))await options.locator('summary').first().click();
          await get('[data-find=friends]').click();
          await get('#ow-first').selectOption('art');
          await get('#ow-second').selectOption('books');
          await get('[data-budget="30"]').click();
          if(await get('#ow-keep').count())await get('#ow-keep').selectOption(art.id);
          const picker=get('.ow-pick[data-pick-at="'+art.venueId+'"]').first();
          await picker.locator('summary').click();
          await check('.ow-pick[open]',art,true,false);
          await check('.ow-picked',art,true);
          const button=picker.locator('[data-choose-event="'+art.id+'"]');
          assert(await button.evaluate(b=>!!document.getElementById(b.getAttribute('aria-describedby'))?.querySelector('[data-terms]')));
        }
        await p.goto(base+'join/'+walk(e,date)+e.id);
        await p.waitForSelector('.ow-offer');
        for(const theme of ['light','dark']){
          if(((await p.getAttribute('html','data-theme'))||'light')!==theme)await p.click('#themeBtn');
          for(const width of [320,390,834,1440,1920]){
            await p.setViewportSize({width,height:900});
            await check('.ow-selected',e,true);
            assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
            if(directory&&width===390)await get('[data-selected-event="'+e.id+'"]').screenshot({path:directory+'/'+e.id+'-'+lang+'-'+theme+'.png'});
          }
        }
        await p.setViewportSize({width:390,height:844});
        await get('.ol-enter').click();
        await check('.ol-facts',e,true);
      }
      for(const [day,active] of [[20,true],[21,false]]){
        await p.goto(base+'join/msk-ges-2.msk-voznesensky~art~4~2026-12-'+day+'T23:59~~p1:'+art.id);
        await p.waitForSelector('.ow-offer');
        await get('[data-selected-event="'+art.id+'"]').waitFor();
        await check('.ow-selected',art,active);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · 3 terms, dates, search, calendar → lens, walk → guest → lens, overnight arrival and 60 layouts');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
