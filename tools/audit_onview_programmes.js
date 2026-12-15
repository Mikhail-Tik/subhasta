'use strict';
// Two real listings, one guest link. Never send a message outside the test.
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
    p.setDefaultTimeout(8000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.addInitScript(()=>{
      localStorage.setItem('subhasta.seen','true');
      Object.defineProperty(navigator,'share',{value:async data=>{window.sent=data;}});
    });
    await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    const get=s=>p.locator(s),click=s=>get(s).first().click();
    const selected=()=>get('[data-selected-event]').evaluateAll(rows=>rows.map(x=>x.dataset.selectedEvent));
    let count=0;
    for(const ids of [
      ['tretyakov-bakst-2026','tretyakov-polenov-2026'],
      ['ru-great-women-mikhailovsky','ru-kandinsky-160-benois'],
      ['pushkin-food','msk-catiere'],['spb-smirnov','spb-gart-native-soil']
    ]){
      const records=ids.map(id=>OV_EVENTS.find(e=>e.id===id));
      const stops=records.map(e=>e.venueId);
      const prefix=stops.join('.')+'~art~5~2026-12-26T12:00~';
      await p.goto(base+'walk/'+prefix);
      await p.waitForSelector('#ow-show-'+stops[0]);
      const choose=async i=>get('#ow-show-'+stops[i]).selectOption(ids[i]);
      await choose(1);await choose(0);
      assert.deepEqual(await selected(),ids);
      const code=prefix+'~p1:'+ids.join('.');
      assert.equal(p.url(),base+'walk/'+code);
      await p.reload();
      await p.waitForSelector('[data-selected-event]');
      assert.deepEqual(await selected(),ids);
      await click('[data-ow=save]');
      await click('[data-ow=share]');
      if(count===3){
        assert.equal(await get('.ow-event-check [data-check-event]').count(),2);
        assert.equal(await get('#ow-quiz-score').count(),0);
        await click('[data-check-event="spb-smirnov"] [data-check-choice="0"]');
        assert.equal(await get('[data-check-event="spb-smirnov"] .right').count(),1);
        await p.reload();
        await p.waitForSelector('[data-check-event="spb-smirnov"] .right');
        assert.equal(await get('#ow-score').textContent(),'0 / 3');
        await click('[data-ow=share]');
      }
      const sent=await p.evaluate(()=>window.sent);
      assert.equal(sent.url,base+'join/'+code);
      for(const e of records)assert(e.title.some(t=>sent.text.includes(t)));
      const [file]=await Promise.all([p.waitForEvent('download'),click('[data-ow=ical]')]);
      const text=fs.readFileSync(await file.path(),'utf8').replaceAll('\r\n ','');
      assert(text.includes(sent.url));
      for(const e of records)assert(e.title.some(title=>text.replaceAll('\\,',',').replaceAll('\\;',';').includes(title)));
      if(directory){
        await click('[data-ow=postcard]');await click('.ow-zoom-qr');
        await get('#ow-scan').screenshot({path:directory+'/pair-'+count+'.png'});
        fs.writeFileSync(directory+'/pair-'+count+'.txt',sent.url);
      }
      await p.goto(sent.url);
      await p.waitForSelector('.ow-offer');
      assert.deepEqual(await selected(),ids);
      assert.equal(await get('[data-show-at]').count(),0);
      await click('.ol-enter');
      await p.waitForSelector('.ol-facts [href$="/'+ids[0]+'"]');
      if(count===3){
        await click('.ol-listing summary');
        assert.equal(await get('#ol-tip [data-check-event="spb-smirnov"] .right').count(),1);
        assert.equal(await get('#ol-tip [data-check-event="spb-gart-native-soil"]').count(),0);
      }
      await click('[data-ol-next]');
      if(count===3){
        await click('.ol-listing summary');
        assert.equal(await get('#ol-tip [data-check-event="spb-gart-native-soil"]').count(),1);
        assert.equal(await get('#ol-tip [data-check-event="spb-smirnov"]').count(),0);
        if(directory)await get('#ol-tip').screenshot({path:directory+'/listing-quiz.jpg',quality:90});
      }
      await p.waitForSelector('.ol-facts [href$="/'+ids[1]+'"]');
      await p.reload();
      await p.waitForSelector('.ol-facts [href$="/'+ids[1]+'"]');
      await click('#ol-route a');
      await p.waitForSelector('.ow-offer');
      assert.equal(p.url(),sent.url);
      await click('.ow-bar a[href*="/walk/"]');
      await p.waitForSelector('#ow-size');
      assert.match(p.url(),/~[a-f0-9]{16}~p1:/);
      assert.deepEqual(await selected(),ids);
      await click('[data-ow=share]');
      assert.equal(await p.evaluate(()=>window.sent.url),sent.url);
      await click('[data-ow=up]');
      assert.deepEqual(await selected(),ids.slice().reverse());
      assert(p.url().endsWith('~p1:'+ids.slice().reverse().join('.')));
      await click('[data-ow=up]');
      if(count>=2){
        await get('#ow-when').fill(count===2?'2027-01-01T13:00':'2026-12-27T13:00');
        await get('#ow-when').blur();
        assert.deepEqual(await selected(),ids);
        assert.equal(await get('.ow-selected .ow-unconfirmed').count(),1);
      }
      await get('#ow-show-'+stops[1]).selectOption('');
      assert.deepEqual(await selected(),[ids[0]]);
      await get('#ow-show-'+stops[0]).selectOption('');
      assert(!p.url().includes('~p1:'));
      if(!count){
        for(const invalid of [ids[0]+'.'+ids[0],ids[1]+'.'+ids[0],'pushkin-food',ids[0]+'.missing',ids[1]+'.tretyakov-collectors-choice-2026','https://example.org','']){
          await p.goto(base+'join/'+prefix+'~p1:'+invalid);
          await p.waitForSelector('.ow [role=alert]');
          assert.equal(await get('.ow-offer').count(),0);
        }
      }
      count++;
    }
    await click('#langBtn');
    await p.waitForSelector('html[lang=ru] .ow');
    for(const [route,ids] of [
      ['volkhonka',['tretyakov-bakst-2026','tretyakov-polenov-2026']],
      ['spb-fontanka',['ru-great-women-mikhailovsky','ru-kandinsky-160-benois']]
    ]){
      await p.goto(base+'plan/'+route);
      await p.waitForSelector('#ow-when');
      await get('#ow-when').fill('2026-12-26T12:00');
      await get('#ow-when').blur();
      await click('.ow-find summary');await click('[data-find=friends]');
      await get('#ow-first').selectOption('art');await get('#ow-second').selectOption('books');
      const source=p.url();
      const panel=get('.ow-pair').first();
      for(const [i,id] of ids.entries()){
        const pick=panel.locator('.ow-pick').nth(i);
        await pick.locator('summary').click();
        const button=pick.locator('[data-choose-event="'+id+'"]');
        assert.equal(await button.getAttribute('aria-pressed'),'false');
        const e=OV_EVENTS.find(event=>event.id===id);
        assert.equal(await pick.locator('a[href="'+e.url+'"]').count(),1);
        await button.click();
        assert.equal(await button.getAttribute('aria-pressed'),'true');
        assert.equal(p.url(),source);
      }
      assert.equal(await panel.locator('.ow-picked small').count(),2);
      const link=panel.locator('a[data-friend-pair]');
      assert((await link.getAttribute('href')).endsWith('~p1:'+ids.join('.')));
      if(directory){
        await p.setViewportSize({width:1440,height:1800});
        await p.evaluate(()=>window.scrollTo(0,0));
        await get('.ow-find').first().screenshot({path:directory+'/'+route+'.jpg',quality:90});
        await p.setViewportSize({width:390,height:1850});
        await panel.screenshot({path:directory+'/'+route+'-phone.jpg',quality:90});
      }
      await panel.locator('.ow-pick summary').first().click();
      assert(await panel.locator('.ow-picked small').first().isVisible());
      await p.setViewportSize({width:390,height:844});
      await link.click();await p.waitForSelector('[data-selected-event]');
      assert.deepEqual(await selected(),ids);
      await p.goBack();await p.waitForSelector('.ow-picked small');
      assert.equal(await panel.locator('.ow-picked small').count(),2);
      await panel.locator('.ow-pick summary').first().click();
      await panel.locator('[data-choose-event="'+ids[0]+'"]').click();
      assert((await link.getAttribute('href')).endsWith('~p1:'+ids[1]));
    }
    const stem='msk-pushkin-gallery.msk-pushkin-museum~art~2~2026-12-26T12:00~';
    const exported=async()=>{
      const [file]=await Promise.all([p.waitForEvent('download'),click('[data-ow=ical]')]);
      const raw=fs.readFileSync(await file.path(),'utf8');
      assert(raw.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
      assert(!raw.includes('DTEND:'));
      const text=raw.replaceAll('\r\n ','').replaceAll('\\,',',').replaceAll('\\;',';');
      assert(text.includes('DTSTART:20261226T090000Z'));
      return {uid:text.match(/^UID:.+$/m)[0],description:text.match(/^DESCRIPTION:.+$/m)[0].split('http://')[0]};
    };
    const food=OV_EVENTS.find(e=>e.id==='pushkin-food');
    for(const lang of ['en','ru']){
      if(await p.getAttribute('html','lang')!==lang)await click('#langBtn');
      const outputs=[];
      for(const suffix of ['pushkin-food','~p1:pushkin-food']){
        await p.goto(base+'walk/'+stem+suffix);
        await p.waitForSelector('[data-selected-event="pushkin-food"]');
        const record=await exported();
        const title=food.title[lang==='ru'?0:1];
        assert.equal(record.description.split(title).length,2);
        assert.match(record.description,/билеты|tickets/);
        outputs.push(record);
        await click('[data-ow=share]');
        assert.equal(await p.evaluate(t=>window.sent.text.split(t).length,title),2);
      }
      assert.deepEqual(outputs[0],outputs[1]);
    }
    const theme='ru-monet-luncheon-pushkin',original=base+'walk/'+stem+theme+'~p1:pushkin-food.pushkin-japonism';
    await p.goto(original);
    await p.waitForSelector('.ow-subject a[href$="/'+theme+'"]');
    await click('[data-ow=save]');
    await p.goto(base+'events/msk-catiere');
    await click('#ov-feature .ow-extend summary');
    await click('#ov-feature .ow-extend a[href*="'+theme+'"]');
    await p.waitForSelector('.ow-subject a[href$="/'+theme+'"]');
    assert.deepEqual(await selected(),['pushkin-food','pushkin-japonism','msk-catiere']);
    assert.equal(await get('.ow-saved a[href*="'+theme+'"]').first().evaluate(a=>a.href),original);
    const expanded=await exported();
    assert.match(expanded.description,/без гарантии показа.*Моне/);
    const headings=(await selected()).map(id=>OV_EVENTS.find(e=>e.id===id).title[0]);
    let last=-1;
    for(const title of headings){
      const at=expanded.description.indexOf(title);
      assert(at>last,title);last=at;
    }
    await click('[data-ow=share]');
    const expandedInvite=await p.evaluate(()=>window.sent);
    assert.match(expandedInvite.text,/без гарантии показа.*Моне/);
    assert(expandedInvite.url.endsWith(theme+'~p1:pushkin-food.pushkin-japonism.msk-catiere'));
    await p.goto(expandedInvite.url);await p.waitForSelector('.ow-offer');
    assert.equal(await get('.ow-subject a[href$="/'+theme+'"]').count(),1);
    assert.equal((await exported()).uid,expanded.uid);
    // A full group has answered an earlier plan, not the proposed edit.
    const filled=base+'walk/'+stem+'pushkin-food~p1:pushkin-japonism';
    await p.goto(filled);await p.waitForSelector('[data-selected-event="pushkin-food"]');
    await click('[data-ow=save]');await click('[data-ow=plus]');
    const editor='#ow-show-msk-pushkin-gallery';
    const other=await context.newPage();
    await other.goto(filled);await other.waitForSelector('[data-ow=share]:disabled');
    await get(editor).selectOption('pushkin-fayet');
    await p.waitForSelector('.ow-change[open]');
    assert.equal(p.url(),filled);
    assert.match(await get('.ow-change').innerText(),/2 \/ 2/);
    assert(await get('[data-ow=postcard]').isDisabled());
    assert(await get('[data-ow=share]').isDisabled());
    assert.equal(await get('.ow-change').evaluate(d=>d.scrollWidth<=d.clientWidth),true);
    assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-keep')),true);
    if(directory)await get('.ow-change').screenshot({path:directory+'/meeting.jpg',quality:92});
    await p.evaluate(()=>{window.received=new Promise(done=>window.addEventListener('storage',()=>done(true),{once:true}));});
    await other.locator('[data-ow=task]').first().click();
    await p.evaluate(()=>window.received);
    assert(await get('.ow-change[open]').isVisible());
    assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-keep')),true);
    await p.keyboard.press('Escape');await p.waitForSelector('.ow-change',{state:'detached'});
    assert.equal(await get('[data-ow=task]').first().getAttribute('aria-pressed'),'true');
    assert.equal(await get(editor).inputValue(),'pushkin-food');
    assert.equal(await get('.ow-attend output').textContent(),'2 / 2');
    await get('#ow-when').fill('2026-12-27T12:00');
    await click('[data-keep]');await p.waitForSelector('.ow-change',{state:'detached'});
    assert.equal(await get('#ow-when').inputValue(),'2026-12-26T12:00');
    await get(editor).selectOption('pushkin-fayet');
    await click('[data-fork]');
    await p.waitForSelector('[data-selected-event="pushkin-fayet"]');
    assert.match(p.url(),/~pushkin-fayet~[0-9a-f]{16}~p1:/);
    assert.equal(await get('.ow-attend output').textContent(),'1 / 2');
    assert(await get('[data-ow=share]').isEnabled());
    await click('[data-ow=postcard]');await p.waitForSelector('.ow-zoom-qr');
    assert.equal(await other.locator('.ow-attend output').textContent(),'2 / 2');
    assert(await other.locator('[data-ow=postcard]').isDisabled());
    await other.close();
    await p.goBack();await p.waitForSelector('[data-ow=share]:disabled');
    assert.equal(p.url(),filled);
    assert.equal(await get('.ow-attend output').textContent(),'2 / 2');
    const long='msk-pushkin-gallery.msk-pushkin-museum.msk-mamm.msk-tretyakov-lavrushinsky~art~2~2026-12-26T12:00~pushkin-food~p1:pushkin-japonism.msk-automobile.tretyakov-polenov-2026';
    await p.goto(base+'walk/'+long);
    await p.waitForSelector('[data-selected-event="msk-automobile"]');
    await click('[data-ow=plus]');
    for(const [width,height] of [[320,680],[390,844],[1366,768]]){
      await p.setViewportSize({width,height});
      await click('[data-ow=up]');
      await p.waitForSelector('.ow-change[open]');
      assert(await get('.ow-change').evaluate(dialog=>dialog.scrollTop===0&&
        dialog.querySelector('h2').getBoundingClientRect().top>=0&&
        dialog.querySelector('[data-fork]').getBoundingClientRect().bottom<=innerHeight));
      await click('[data-keep]');
      await p.waitForSelector('.ow-change',{state:'detached'});
    }
    // One archive can support two questions. Replaying a route must not clear the listing.
    await p.goto(base+'walk/spb-marina-gisich.spb-mariinsky.spb-mariinsky-2~art~4~2026-12-26T12:00~~p1:gisich-ragimov-dream');
    await p.waitForSelector('[data-check-event="gisich-ragimov-dream"]');
    const routeQuestion=get('[data-question="0"]'),single=get('[data-check-event="gisich-ragimov-dream"]');
    assert.notEqual(await routeQuestion.locator('h4').textContent(),await single.locator('h4').textContent());
    await click('[data-question="0"] [data-answer="0"]');
    await click('[data-check-event="gisich-ragimov-dream"] [data-check-choice="1"]');
    await click('#ow-retry');
    assert.equal(await single.locator('[aria-pressed=true]').count(),1);
    assert.equal(await routeQuestion.locator('[aria-pressed=true]').count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS · four programme pairs, invitation, QR view, calendar, guest, copy, reload, lens, dates, order, removal and malformed codes');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
