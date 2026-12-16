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
    // Keep short action deadlines, but allow the full static bundle to load during parallel audits.
    p.setDefaultNavigationTimeout(30000);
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
      // Repertoire changes can put a shorter pair ahead of the two
      // buildings under test. Require the exact pair of programme choices.
      const panel=ids.reduce((scope,id)=>scope.filter({has:get('[data-choose-event="'+id+'"]')}),get('.ow-pair'));
      assert.equal(await panel.count(),1,route+' has both museum stops');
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
    const timed='msk-tretyakov-kadashi.msk-tretyakov-lavrushinsky.msk-tretyakov-engineering~art~4~2026-12-26T';
    const programme='~~p1:tretyakov-icon-symbolism-2026.tretyakov-polenov-2026.tretyakov-bakst-2026';
    const risks=get('.ow-arrival[data-risk]');
    const late=timed+'19:59'+programme;
    await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    for(const lang of ['ru','en']){
      if(await p.getAttribute('html','lang')!==lang)await click('#langBtn');
      await p.waitForSelector('html[lang='+lang+'] .ow');
      await p.goto(base+'walk/'+late);
      await p.waitForSelector('.ow-arrivals[open] [data-arrival="after-last-entry"]');
      assert.deepEqual(await risks.locator('time').allTextContents(),['20:02','20:04']);
      assert.equal(await risks.locator('a').count(),2);
      assert((await risks.allTextContents()).every(text=>text.includes('20:00')));
      await click('[data-ow=share]');
      const sent=await p.evaluate(()=>window.sent);
      assert.equal(sent.url,base+'join/'+late);
      const [file]=await Promise.all([p.waitForEvent('download'),click('[data-ow=ical]')]);
      const ical=fs.readFileSync(await file.path(),'utf8').replaceAll('\r\n ','');
      for(const when of ['20:00','20:02','20:04'])assert(sent.text.includes(when)&&ical.includes(when));
      for(const width of [1920,1440,834,390,320]){
        await p.setViewportSize({width,height:1100});
        assert(await get('.ow-ticket').evaluate(el=>[el,...el.querySelectorAll('.ow-arrivals, .ow-arrival, time')].every(n=>n.scrollWidth<=n.clientWidth+1)));
        if(directory&&[1440,390].includes(width)){
          await get('.ow-ticket').screenshot({path:directory+'/last-entry-'+lang+'-'+width+'.jpg',quality:92});
        }
      }
      assert.deepEqual(await p.evaluate(async()=>(await axe.run({include:['.ow-arrivals']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id)),[]);
      await p.goto(sent.url);
      await p.waitForSelector('.ow-offer');
      assert.equal(await risks.count(),2);
      await p.setViewportSize({width:390,height:844});
      await click('.ol-enter');await click('[data-ol-next]');
      await p.waitForSelector('#ol-arrival');
      assert.match(await get('#ol-arrival').textContent(),/20:02.*20:00/);
      await p.waitForFunction(()=>document.querySelector('#ol-arrival').getBoundingClientRect().bottom<innerHeight);
      if(directory)await p.screenshot({path:directory+'/entry-hud-'+lang+'.jpg',quality:91});
      await p.goto(base+'walk/'+timed+'21:15'+programme);
      await p.waitForSelector('[data-arrival="after-close"]');
      assert.equal(await risks.count(),3);
      await p.goto(base+'walk/'+timed+'12:00'+programme);
      await p.waitForSelector('[data-arrival="within-hours"]',{state:'attached'});
      assert.equal(await risks.count(),0);
      assert.equal(await get('.ow-arrivals[open]').count(),0);
    }
    const night='msk-pushkin-gallery.msk-scriabin~books~4~2026-12-26T23:55~pushkin-food';
    for(const id of ['msk-berezovsky-pupils','msk-scriabin-candles']){
      await p.goto(base+'walk/'+night+'~p1:'+id);
      await p.waitForSelector('[data-selected-event="'+id+'"]');
      const missed=id==='msk-berezovsky-pupils';
      await click('[data-ow=share]');
      const sent=await p.evaluate(()=>window.sent);
      assert(sent.text.includes('27 December 2026 · 00:14'));
      const [file]=await Promise.all([p.waitForEvent('download'),click('[data-ow=ical]')]);
      assert(fs.readFileSync(await file.path(),'utf8').replaceAll('\r\n ','').includes('27 December 2026 · 00:14'));
      assert.equal(await get('.ow-selected .ow-unconfirmed').count(),Number(missed));
      await click('.ol-enter');await click('[data-ol-next]');
      const note=get('#ol-place .ol-facts a[href$="/'+id+'"]').first().locator('..');
      assert.match(await note.innerText(),/27 December 2026/);
      assert.equal((await note.innerText()).includes('Session unconfirmed.'),missed);
    }
    await p.goto(base+'walk/'+night);
    await p.waitForSelector('#ow-pin',{state:'attached'});
    const pane=get('.ow-find').first();
    if(!await pane.evaluate(el=>el.open))await pane.locator('summary').first().click();
    await click('[data-find=friends]');
    await get('#ow-first').selectOption('books');
    await get('#ow-second').selectOption('history');
    await click('[data-budget="30"]');
    const stop=get('[data-pick-at="msk-scriabin"]');
    for(let n=0;n<10&&!await stop.count();n++)await click('[data-ow-page="3"]:enabled');
    assert.equal(await stop.getAttribute('data-pick-day'),'2026-12-27');
    assert.equal(await stop.locator('[data-choose-event="msk-berezovsky-pupils"]').count(),0);
    assert.equal(await stop.locator('[data-choose-event="msk-scriabin-candles"]').count(),1);
    await p.setViewportSize({width:320,height:680});
    await p.goto(base+'walk/'+timed.replace('12-26','12-31')+'23:57~');
    await p.waitForSelector('.ow-arrival time[datetime="2027-01-01T00:00"]',{state:'attached'});
    if(!await get('.ow-arrivals').evaluate(el=>el.open))await click('.ow-arrivals summary');
    assert.deepEqual(await get('.ow-arrival time').allTextContents(),['23:57','00:00','00:02']);
    assert((await get('.ow-arrival').nth(1).textContent()).includes('1 January 2027'));
    assert(await get('.ow-arrival').evaluateAll(els=>els.every(el=>el.scrollWidth<=el.clientWidth+2)));
    // The time in the link is the meeting, while the second programme
    // starts at 17:00 and the walk to the second venue takes 19 minutes.
    await p.setViewportSize({width:390,height:844});
    for(const lang of ['ru','en']){
      if(await p.getAttribute('html','lang')!==lang)await click('#langBtn');
      const label=lang==='ru'?'После начала в 17:00':'Already started at 17:00';
      const example=base+'walk/msk-pushkin-gallery.msk-scriabin~books~4~2026-12-26T16:45~pushkin-food~p1:msk-berezovsky-pupils';
      await p.goto(example);
      await p.waitForSelector('.ow-arrival[data-arrival="after-start"]');
      const late=get('.ow-arrival[data-arrival="after-start"]');
      assert((await late.innerText()).includes(label));
      assert.equal(await late.locator('time').innerText(),'17:04');
      assert.equal(await late.locator('a').getAttribute('href'),OV_EVENTS.find(e=>e.id==='msk-berezovsky-pupils').url);
      await click('[data-ow=share]');
      const guest=await p.evaluate(()=>window.sent);
      assert(guest.text.includes(label));
      const [calendar]=await Promise.all([p.waitForEvent('download'),click('[data-ow=ical]')]);
      const file=fs.readFileSync(await calendar.path(),'utf8').replaceAll('\r\n ','');
      assert(file.includes(label)&&file.includes('DTSTART:20261226T134500Z'));
      await p.goto(guest.url);
      await p.waitForSelector('.ow-arrival[data-arrival="after-start"]');
      assert((await late.innerText()).includes(label));
      await click('.ol-enter');await click('[data-ol-next]');
      await p.waitForSelector('#ol-arrival:not(:empty)');
      assert((await get('#ol-arrival').innerText()).includes(label));
      if(directory)await get('.ol-reticle').screenshot({path:directory+'/concert-'+lang+'.jpg',quality:92});
      await p.goto(base+'events/spb-magic-flute-mariinsky');
      await p.waitForSelector('#ov-feature .ov-dates');
      assert.match(await get('#ov-feature .ov-dates').innerText(),/13:00 \/ 18:00/);
      await p.goto(base+'walk/spb-mariinsky-2.spb-mariinsky~art~4~2026-12-31T13:01~spb-magic-flute-mariinsky');
      await p.waitForSelector('[data-arrival="before-start"]',{state:'attached'});
      assert.match(await get('[data-arrival="before-start"]').first().textContent(),/18:00/);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · four programme pairs, invitation, QR view, calendar, guest, copy, reload, lens, dates, order, removal and malformed codes');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
