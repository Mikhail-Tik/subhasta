'use strict';
// Access and participation terms come from the programme itself, even
// where the published session time lives on another page.
const {server}=require('./audit_onview');
const {OV_EVENTS,ovVisitOptions}=require('./check_onview');
const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
async function audit(){
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const base='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
  const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const out=process.env.OV_SHOTS,errors=[];
  if(out)fs.mkdirSync(out,{recursive:true});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},colorScheme:'light',reducedMotion:'reduce'});
    await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    await p.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    const get=s=>p.locator(s);
    const all=OV_EVENTS.filter(e=>e.access);
    const primary=all.find(e=>e.id==='msk-nations-don');
    assert(primary&&primary.url!==primary.startUrls?.[primary.from]);
    const walk='msk-theatre-of-nations.msk-mhat-chekhov~art~4~2027-01-17T16:00~';
    const selector=(root,id)=>root+' [data-terms="'+id+'"]';
    async function check(root,e,i){
      const sel=selector(root,e.id);
      await p.waitForSelector(sel);
      const note=get(sel).first();
      assert((await note.textContent()).includes(e.access[i]),e.id);
      assert.equal(await note.locator('a').getAttribute('href'),e.url,e.id);
      assert(await note.evaluate(el=>el.scrollWidth<=el.clientWidth+1),e.id);
    }
    await p.goto(base+'events/'+primary.id);
    for(const [i,lang] of ['ru','en'].entries()){
      if(!(await p.getAttribute('html','lang')).startsWith(lang))await p.click('#langBtn');
      await p.waitForSelector('html[lang|='+lang+'] #v-onview');
      for(const e of all){
        await p.goto(base+'events/'+e.id);
        await check('#ov-feature',e,i);
        if(e.bySchedule)assert(!ovVisitOptions(e.venueId,e.from).some(x=>x.id===e.id));
      }
      // Three notices fill most of a small phone. A selection collapses
      // the list and must keep both the terms and keyboard focus in view.
      const item=all.find(e=>e.id==='spb-fontanny-house');
      const choice=get('#ow-show-spb-sheremetev-palace');
      await p.setViewportSize({width:320,height:568});
      await p.goto(base+'walk/spb-sheremetev-palace.spb-dom-radio-nevsky~art~4~2026-12-16T10:00~');
      const preview=get('.ow-terms').filter({has:get('[data-terms="'+item.id+'"]')});
      const toggle=preview.locator('summary');
      await toggle.press('Enter');
      await check('.ow-terms[open]',item,i);
      assert((await toggle.boundingBox()).height>=44);
      assert.equal(await choice.getAttribute('aria-describedby'),await toggle.getAttribute('id'));
      await choice.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await choice.focus();
      await choice.selectOption(item.id);
      await check('.ow-selected',item,i);
      await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
      const notice=get(selector('.ow-selected',item.id));
      const bounds=await notice.boundingBox(),field=await choice.boundingBox();
      const mast=await get('.mast').boundingBox();
      assert(bounds.y>=mast.y+mast.height&&bounds.y+bounds.height<=568);
      assert(field.y>=mast.y+mast.height&&field.y+field.height<=568);
      assert((await notice.locator('a').boundingBox()).height>=44);
      assert(await choice.evaluate(el=>document.activeElement===el&&el.getAttribute('aria-describedby').split(' ')
        .some(id=>document.getElementById(id)?.querySelector('[data-terms]'))));
      await p.keyboard.press('Shift+Tab');
      assert(await get('.ow-terms summary').first().evaluate(el=>document.activeElement===el));
      await p.keyboard.press('Tab');
      assert(await choice.evaluate(el=>document.activeElement===el));
      await p.setViewportSize({width:390,height:844});
      await p.goto(base+'walk/'+walk);
      const open=get('.ow-terms').filter({has:get('[data-terms="'+primary.id+'"]')});
      await open.locator('summary').click();
      await check('.ow-terms[open]',primary,i);
      await get('[data-show-at="msk-theatre-of-nations"]').selectOption(primary.id);
      await check('.ow-selected',primary,i);
      await p.goto(base+'join/'+walk+primary.id);
      await p.waitForSelector('.ow-offer');
      for(const theme of ['dark','light']){
        if(((await p.getAttribute('html','data-theme'))||'light')!==theme)await p.click('#themeBtn');
        for(const width of [320,390,834,1440,1920]){
          await p.setViewportSize({width,height:900});
          await check('.ow-selected',primary,i);
          assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
          if(out&&width===390)await get('[data-selected-event="'+primary.id+'"]').screenshot({path:out+'/terms-'+lang+'-'+theme+'.jpg',quality:94});
        }
      }
      await p.click('.ol-enter');
      await check('.ol-facts',primary,i);
      const shoes=all.find(e=>e.id==='ekb-architecture-code');
      assert(shoes);
      await p.setViewportSize({width:390,height:844});
      await p.goto(base+'join/ekb-yeltsin.ekb-fine-arts~art~4~2026-12-19T09:30~~p1:'+shoes.id);
      await p.waitForSelector('.ow-offer');
      await check('.ow-selected',shoes,i);
      const card=get('[data-selected-event="'+shoes.id+'"]');
      assert.match(await card.innerText(),/сменную обувь|indoor shoes/i);
      if(out)await card.screenshot({path:out+'/terms-ekb-'+lang+'.jpg',quality:94});
    }
    assert.deepEqual(errors,[]);
    console.log('PASS ·',all.length*2,'programme notes, pre-selection, guest, plan, field and 20 layouts');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
