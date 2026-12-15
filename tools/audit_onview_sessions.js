'use strict';
// Keep the meeting time and the selected performance distinct in every view.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const {OV_EVENTS}=require('./check_onview');
async function audit(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const base='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
  const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const errors=[],directory=process.env.OV_SHOTS;
  try{
    const context=await browser.newContext({reducedMotion:'reduce',colorScheme:'light',viewport:{width:390,height:844}});
    const p=await context.newPage();
    p.setDefaultTimeout(12000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.addInitScript(()=>{
      localStorage.setItem('subhasta.seen','true');
      Object.defineProperty(navigator,'share',{value:async data=>{window.sent=data;}});
    });
    await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    const get=s=>p.locator(s),click=s=>get(s).first().click();
    const code='spb-mariinsky.spb-mariinsky-2~art~4~2026-12-31T12:56~spb-magic-flute-mariinsky';
    const host=base+'walk/'+code,early='~s1:2-20261231-1300',late='~s1:2-20261231-1800';
    const radio='.ow-sessions input';
    const choose=async value=>click(radio+'[value="'+value+'"]');
    await p.goto(host);
    await p.waitForSelector(radio);
    await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    if(directory)fs.mkdirSync(directory,{recursive:true});
    let layouts=0;
    for(const lang of ['ru','en']){
      await p.goto(host);
      if(await p.getAttribute('html','lang')!==lang)await click('#langBtn');
      await p.waitForSelector('html[lang='+lang+'] .ow-sessions');
      assert.equal(await get(radio+':checked').inputValue(),'');
      assert.match(await get('[data-arrival=before-start]').textContent(),/18:00/);
      await get(radio).first().focus();
      await p.keyboard.press('ArrowRight');
      await p.waitForURL(host+early);
      const text=lang==='ru'?'Выбрано 13:00':'Selected 13:00';
      assert.equal(await get(radio+':focus').inputValue(),'13:00');
      const row=get('.ow-arrival[data-arrival=after-start]');
      assert((await row.innerText()).includes(text));
      assert.equal(await row.locator('time').textContent(),'13:01');
      await p.keyboard.press('ArrowRight');
      await p.waitForURL(host+late);
      assert.equal(await get(radio+':checked').inputValue(),'18:00');
      await choose('');
      await p.waitForURL(host);
      await choose('13:00');
      for(const theme of ['light','dark']){
        if(await p.evaluate(()=>document.documentElement.dataset.theme||'light')!==theme)await click('#themeBtn');
        await p.waitForSelector(radio+':checked');
        for(const width of [320,390,834,1440,1920]){
          await p.setViewportSize({width,height:width<=390?844:1030});
          await get('.ow-sessions').scrollIntoViewIfNeeded();
          const issues=await p.evaluate(()=>[...document.querySelectorAll('.ow-selected,.ow-sessions,.ow-sessions span,body')]
            .filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>[n.className,n.scrollWidth,n.clientWidth]));
          assert.deepEqual(issues,[],[lang,theme,width,JSON.stringify(issues)].join(' '));
          if(width===390){
            const problems=await p.evaluate(async()=>(await axe.run({include:['.ow-selected']})).violations
              .filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]));
            assert.deepEqual(problems,[]);
            if(directory)await get('.ow-selected').screenshot({path:directory+'/performance-'+lang+'-'+theme+'.jpg',quality:92});
          }
          layouts++;
        }
      }
      await p.setViewportSize({width:390,height:844});
      await click('[data-ow=share]');
      const sent=await p.evaluate(()=>window.sent);
      assert.equal(sent.url,base+'join/'+code+early);
      assert(sent.text.includes(text)&&!sent.text.includes('18:00'));
      const [cal]=await Promise.all([p.waitForEvent('download'),click('[data-ow=ical]')]);
      const file=fs.readFileSync(await cal.path(),'utf8').replaceAll('\r\n ','');
      assert(file.includes(text)&&file.includes('DTSTART:20261231T095600Z')&&file.includes(early+'@onview.subhasta'));
      await p.goto(sent.url);
      await p.waitForSelector('.ow-agreed');
      assert.equal(await get(radio).count(),0);
      assert((await get('.ow-agreed').textContent()).includes(text));
      await click('[data-ow=share]');
      assert((await p.evaluate(()=>window.sent.text)).includes('13:00'));
      await click('.ol-enter');
      await click('[data-ol-next]');
      await p.waitForSelector('#ol-arrival:not(:empty)');
      assert((await get('#ol-arrival').innerText()).includes(text));
      await click('#ol-route a');
      await p.waitForSelector('.ow-agreed');
      assert.equal(p.url(),sent.url);
    }
    await p.goto(host+early);
    await p.waitForSelector('.ow-sessions');
    await click('[data-ow=plus]');await click('[data-ow=plus]');
    await choose('18:00');
    await p.waitForSelector('dialog[open]');
    assert.match(await get('.ow-change').innerText(),/3 \/ 4/);
    assert.match(await get('.ow-diff').innerText(),/13:00[\s\S]*18:00/);
    assert.equal(p.url(),host+early);
    await p.keyboard.press('Escape');
    await p.waitForSelector(radio+':focus');
    assert.equal(await get(radio+':checked').inputValue(),'13:00');
    await click('[data-ow=plus]');
    await choose('18:00');
    await p.waitForSelector('dialog[open]');
    assert.match(await get('.ow-change').innerText(),/4 \/ 4/);
    await click('[data-fork]');
    await p.waitForURL(/~[0-9a-f]{16}~s1:2-20261231-1800$/);
    await p.waitForSelector(radio+'[value="18:00"]:checked');
    assert.match(await get('.ow-attend').innerText(),/1\s*\/\s*4/);
    await p.goto(host+early);
    await p.waitForSelector('[data-ow=share]:disabled');
    const tula='tul-oktava.tul-drama~art~4~2026-12-26T10:40~tul-space~p1:tul-prince';
    await p.goto(base+'walk/'+tula);
    await p.waitForSelector(radio+'[value="11:00"]');
    await choose('11:00');
    await p.waitForURL(base+'walk/'+tula+'~s1:2-20261226-1100');
    const bound=get('.ow-arrivals [data-bound=after-start]');
    assert.match(await bound.innerText(),/12:00.*12:08.*11:00/);
    assert.equal(await bound.locator('a').getAttribute('href'),OV_EVENTS.find(e=>e.id==='tul-space').url);
    await click('[data-ow=share]');
    const sent=await p.evaluate(()=>window.sent);
    assert.match(sent.text,/12:00.*12:08.*11:00/);
    const [exported]=await Promise.all([p.waitForEvent('download'),click('[data-ow=ical]')]);
    const data=fs.readFileSync(await exported.path(),'utf8').replaceAll('\r\n ','');
    assert.match(data,/12:00.*12:08.*11:00/);
    assert(data.includes('DTSTART:20261226T074000Z'));
    await p.goto(sent.url);
    await p.waitForSelector('.ow-agreed');
    assert.match(await bound.innerText(),/12:00.*12:08.*11:00/);
    if(directory)await get('.ow-arrivals').screenshot({path:directory+'/wait-en.jpg',quality:92});
    await click('#langBtn');
    await p.waitForSelector('html[lang=ru] .ow-agreed');
    if(directory)await get('.ow-arrivals').screenshot({path:directory+'/wait-ru.jpg',quality:92});
    await click('.ol-enter');
    await click('[data-ol-next]');
    await p.waitForSelector('#ol-arrival:not(:empty)');
    assert.match(await get('#ol-arrival').textContent(),/12:08.*11:00/);
    await click('#langBtn');
    await p.goto(sent.url.replace('/join/','/walk/'));
    await p.waitForSelector(radio+'[value="11:00"]:checked');
    await choose('14:00');
    assert.equal(await bound.count(),0);
    assert.match(await get('.ow-bound[data-bound=before-start]').first().textContent(),/12:08/);
    await choose('11:00');
    await p.reload();
    await p.waitForSelector(radio+'[value="11:00"]:checked');
    await get('#ow-when').fill('2026-12-27T10:40');
    await get('#ow-when').blur();
    await p.waitForURL(base+'walk/'+tula.replace('-26T','-27T'));
    assert.equal(await get(radio+':checked').inputValue(),'');
    assert.match(await get('.ow-notice').textContent(),/Arrival day changed/);
    await choose('14:00');
    await get('#ow-show-tul-drama').selectOption('tul-nutcracker');
    assert(!p.url().includes('~s1:'));
    assert.equal(await get(radio).count(),0);
    const marais='paris-carnavalet.par-hugo-vosges~art~4~2026-12-16T14:45~par-car-hat~p1:par-hugo-women';
    for(const lang of ['en','ru']){
      await p.goto(base+'walk/'+marais);
      await p.waitForSelector('[data-selected-event=par-car-hat]');
      if(!(await p.getAttribute('html','lang')).startsWith(lang))await click('#langBtn');
      await p.waitForSelector('html[lang|='+lang+'] [data-bound=after-start]');
      const note=get('.ow-arrival [data-bound=after-start]');
      assert.match(await note.textContent(),/15:00–16:00.*16:08/);
      const source=OV_EVENTS.find(e=>e.id==='par-car-hat').finishes['2026-12-16']['15:00'].url;
      assert.equal(await note.locator('a').getAttribute('href'),source);
      await click('[data-ow=share]');
      const share=await p.evaluate(()=>window.sent);
      assert.equal(share.url,base+'join/'+marais);
      assert.match(share.text,/15:00–16:00.*16:08/);
      const [ical]=await Promise.all([p.waitForEvent('download'),click('[data-ow=ical]')]);
      const ics=fs.readFileSync(await ical.path(),'utf8').replaceAll('\r\n ','');
      assert.match(ics,/15:00–16:00.*16:08/);
      assert(ics.includes('DTSTART:20261216T134500Z'));
      await p.goto(share.url);
      await note.waitFor();
      if(directory)await get('.ow-arrivals').screenshot({path:directory+'/finish-'+lang+'.jpg',quality:92});
      await click('.ol-enter');
      await click('[data-ol-next]');
      await p.waitForSelector('#ol-arrival:not(:empty)');
      assert.match(await get('#ol-arrival').textContent(),/16:08/);
    }
    const stage='spb-rimsky-korsakov.spb-samoilov~art~4~2026-12-23T15:40~spb-rimsky-colours~p1:spb-samoilov-wednesday';
    for(const lang of ['ru','en']){
      await p.goto(base+'join/'+stage);
      await p.waitForSelector('.ow-arrivals .ow-later');
      if(!(await p.getAttribute('html','lang')).startsWith(lang))await click('#langBtn');
      await p.waitForSelector('html[lang|='+lang+'] .ow-arrivals .ow-later');
      const panel=get('.ow-arrivals'),summary=panel.locator('summary');
      assert.equal(await panel.evaluate(el=>el.open),false);
      assert.match(await summary.innerText(),lang==='ru'?/Только пешком · 15:40 → 15:55/:/Walking only · 15:40 → 15:55/);
      assert.match(await summary.locator('.ow-later').innerText(),lang==='ru'?/не раньше 17:45/:/no earlier than 17:45/);
      for(const width of [320,390,834,1440]){
        await p.setViewportSize({width,height:844});
        assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        if(directory&&width===390)await panel.screenshot({path:directory+'/samoilov-'+lang+'.jpg',quality:93});
      }
      await summary.click();
      assert.match(await panel.locator('.ow-bound').textContent(),/16:00–17:30.*17:45/);
    }
    const overnight='spb-manege.spb-theatre-museum~art~4~2026-12-19T10:30~night-at-manege-2026~p1:spb-stage-magic';
    await p.goto(base+'walk/'+overnight);
    await p.waitForSelector('.ow-arrivals[open] .ow-later');
    assert.match(await get('.ow-later').innerText(),/20 December 2026.*10:34/);
    const wings='spb-samoilov.spb-sheremetev-palace~history~4~2026-12-27T14:40~spb-samoilov-ball~p1:spb-sheremetev-fir';
    await p.setViewportSize({width:390,height:844});
    for(const lang of ['en','ru']){
      await p.goto(base+'join/'+wings);
      const sel='[data-selected-event=spb-sheremetev-fir] .ov-door';
      await p.waitForSelector(sel);
      if(!(await p.getAttribute('html','lang')).startsWith(lang))await click('#langBtn');
      await p.waitForSelector('html[lang|='+lang+'] '+sel);
      const text=lang==='ru'?'Белый зал':'White Hall';
      assert((await get(sel).innerText()).includes(text));
      assert.equal(await get(sel+' a').getAttribute('href'),'https://theatremuseum.ru/event/2712ShDK');
      if(directory)await get('[data-selected-event=spb-sheremetev-fir]').screenshot({path:directory+'/entrance-'+lang+'.jpg',quality:93});
      await click('.ol-enter');
      await click('[data-ol-next]');
      await p.waitForSelector('.ol-facts .ov-door');
      assert((await get('.ol-facts .ov-door').innerText()).includes(text));
      await p.goto(base+'events/spb-dmitriev');
      await p.waitForSelector('#ov-feature .ov-door');
      assert(!(await get('#ov-feature .ov-door').innerText()).includes(text));
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · '+layouts+' performance layouts, RU/EN, axe, arrows, invitations, calendar, HUD, fork and reset');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
