'use strict';
// Traverse the programmes offered to pairs of friends in the winter sample.
// One row per programme in the UI even when the route also has a quiz.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {server}=require('./audit_onview');
const {OV_FOOT,ovQuizRoute,OV_LENSES,OV_QUIZZES,OV_EVENT_QUESTIONS,OV_EVENTS,ovFriendPairs,ovVisitOptions}=require('./check_onview');
const events=new Map(OV_EVENTS.map(e=>[e.id,e]));
const questions=new Map();
for(const q of [...Object.values(OV_QUIZZES).flat(),...OV_EVENT_QUESTIONS]){
  if(!q.routeOnly&&q.events?.length===1&&!q.works.length&&!questions.has(q.events[0]))questions.set(q.events[0],q);
}
function samples(){
  const seen=new Set(),plans=[];
  for(let i=0;i<16;i++){
    const day=new Date(Date.UTC(2026,11,26+i)).toISOString().slice(0,10);
    for(const city of ['Moscow','Saint Petersburg','Kazan','Nizhny Novgorod','Perm','Yekaterinburg','Novosibirsk','Venice','Tula','Paris']){
      const pairs=new Set(OV_LENSES.flatMap(a=>OV_LENSES.flatMap(b=>
        ovFriendPairs(city,a.lensId,b.lensId,day,30,undefined,true).pairs.map(p=>p.stops.join('.')))));
      for(const pair of pairs){
        const [left,right]=pair.split('.').map(id=>ovVisitOptions(id,day));
        for(const a of left)for(const b of right){
          const ids=[a.id,b.id];
          if(ids.every(id=>seen.has(id)))continue;
          const code=pair+'~art~4~'+day+'T12:00~~p1:'+ids.join('.');
          plans.push({code,ids});
          ids.forEach(id=>seen.add(id));
        }
      }
    }
  }
  // Test each Marais listing once, including the two archived evening
  // lectures whose dates fall outside the winter friends window.
  for(const e of OV_EVENTS.filter(e=>/^par-(car|hugo|cog)-/.test(e.id))){
    if(seen.has(e.id))continue;
    const other=e.venueId==='paris-carnavalet'?'par-carnavalet-orangerie':'paris-carnavalet';
    const code=e.venueId+'.'+other+'~art~4~'+e.from+'T09:30~~p1:'+e.id;
    plans.push({code,ids:[e.id]});
    seen.add(e.id);
  }
  // All Chelyabinsk listings, including the gallery archive.
  for(const e of OV_EVENTS.filter(e=>e.id.startsWith('chel-'))){
    if(seen.has(e.id))continue;
    const other=e.venueId==='chelyabinsk-opera'?'chelyabinsk-art-gallery':'chelyabinsk-opera';
    const code=e.venueId+'.'+other+'~art~4~'+e.from+'T09:30~~p1:'+e.id;
    plans.push({code,ids:[e.id]});
    seen.add(e.id);
  }
  // Include programmes before the winter break and the final January session.
  const local=OV_EVENTS.filter(e=>e.venueId==='ekb-yeltsin'&&questions.has(e.id));
  for(const e of local){
    if(seen.has(e.id))continue;
    const code='ekb-yeltsin.ekb-fine-arts~art~4~'+e.from+'T09:30~~p1:'+e.id;
    plans.push({code,ids:[e.id]});
    seen.add(e.id);
  }
  // Include the archive and dated performances beyond the holiday sample.
  const petersburg=["spb-rimsky-balakirev","spb-rimsky-festive-walk","spb-rimsky-christmas-angels","spb-dmitriev-chukovsky","spb-italian-community","spb-ice-sound","spb-m2-christmas-tale","spb-m2-aida","spb-m2-dead-souls","spb-m2-butterfly","spb-m2-boris","spb-hall-france","spb-hall-firebird","spb-hall-taurida","spb-hall-brahms","spb-hall-britten","spb-anna-trauma","spb-anna-water","spb-anna-trap","spb-anna-lost-adults","spb-anna-time-of-earth","spb-anna-seventh-heaven","spb-anna-open-storage","spb-anna-surprise","spb-anna-fox-fire","spb-anna-memory"];
  for(const id of petersburg){
    if(seen.has(id))continue;
    const e=events.get(id),a=e.venueId;
    const b=Object.keys(OV_FOOT[a]).find(x=>x!==a);
    const code=a+'.'+b+'~art~4~'+e.from+'T09:30~~p1:'+id;
    plans.push({code,ids:[id]});seen.add(id);
  }
  return plans;
}
async function datedRecords(page,base){
  const show='spb-sheremetev-fir',record=events.get(show),other='spb-dmitriev';
  const url26=record.startUrls['2026-12-26'],url27=record.startUrls['2026-12-27'];
  const prefix=base.replace('/walk/','/join/')+'spb-samoilov.spb-sheremetev-palace~history~4~2026-12-';
  assert.notEqual(url26,url27);
  const proof=async(selector,expected,n=1)=>{
    const list=page.locator(selector);
    assert.deepEqual(await list.evaluateAll(rows=>rows.map(a=>a.href)),Array(n).fill(expected),selector);
  };
  // Crossing midnight uses the date of arrival. Another programme at the
  // same venue and an unselected show keep the editorial source.
  for(const [at,id,url] of [['27T14:40',show,url27],['26T14:40',show,url26],
    ['26T23:55',show,url27],['27T14:40',other,url26],['27T14:40','',url26]]){
    const guest=prefix+at+'~spb-samoilov-ball'+(id?'~p1:'+id:'');
    await page.goto(guest);
    await page.waitForSelector('[data-question="2"]');
    assert.equal(page.url(),guest);
    await proof('[data-question] a[href$="ShDK"]',url,2);
    await proof('.ow-agenda a[href$="ShDK"]',url);
    if(id===show){
      await proof('[data-selected-event="'+show+'"] a[href$="ShDK"]',url,2);
      await proof('[data-check-event="'+show+'"] a[href$="ShDK"]',url);
    }else assert.equal(await page.locator('[data-check-event="'+show+'"]').count(),0);
    if(at==='27T14:40'&&id===show){
      await page.click('.ol-enter');
      await page.click('[data-ol-next]');
      await page.waitForSelector('#ol-tip [data-question="2"]',{state:'attached'});
      await proof('#ol-tip [data-question] a[href$="ShDK"]',url,2);
      await proof('#ol-tip [data-check-event="'+show+'"] a[href$="ShDK"]',url);
    }
  }
  // The Theatre of Nations calendar proves the start, not the game clue.
  const cab=events.get('msk-cabaret');
  await page.goto(base+'msk-theatre-of-nations.msk-pushkin-museum~art~4~2026-12-27T14:00~msk-cabaret');
  await page.waitForSelector('[data-check-event="msk-cabaret"]');
  await proof('[data-check-event="msk-cabaret"] a[href^="https:"]',cab.url);
  assert.equal(await page.locator('.ow-arrivals a[href*="theatreofnations.ru/events/"]').first().getAttribute('href'),cab.startUrls['2026-12-27']);
}
async function audit(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+'/index.html#onview/walk/';
  const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const errors=[],plans=samples();
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const page=await context.newPage();
    page.setDefaultTimeout(8000);
    page.setDefaultNavigationTimeout(30000);
    await page.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    await page.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    const get=s=>page.locator(s);
    await page.goto(base+plans[0].code);
    await page.waitForSelector('.ow-attend');
    // Independent answers for the two musical apartments. Opening the
    // journal must not turn a shared meeting into a new host plan.
    const first='spb-rimsky-colours',second='spb-samoilov-wednesday';
    const invite=base.replace('/walk/','/join/')+'spb-rimsky-korsakov.spb-samoilov~art~4~2026-12-23T15:40~'+first+'~p1:'+second;
    const win='[data-listing-award="saint-petersburg"]';
    const choice=(p,id)=>p.locator('[data-check-event="'+id+'"] [data-check-choice="'+questions.get(id).correct+'"]');
    const unchanged=async()=>{
      assert.deepEqual(await get('.ow-totals b').allTextContents(),['0','0','0','0']);
      assert.equal(await get('.ow-stamp').count(),0);
      assert.equal(page.url(),invite);
    };
    await page.goto(invite);
    await choice(page,first).click();
    await page.click('[data-open-listings]');
    assert.equal(await get(win).count(),0);
    await unchanged();
    await choice(page,second).click();
    await page.waitForSelector(win);
    await unchanged();
    await page.reload();await page.waitForSelector('[data-open-listings]');
    for(const lang of ['ru','en']){
      if(await page.getAttribute('html','lang')!==lang)await page.click('#langBtn');
      // A language change may replace the complete walk asynchronously.
      await page.waitForSelector('html[lang='+lang+'] [data-open-listings]');
      await page.waitForFunction(()=>document.querySelector('[data-open-listings]')?.textContent.includes('2/2'));
      await page.click('[data-open-listings]');
      await page.waitForSelector(win);
      assert.equal(await get(win).count(),1);
      for(const id of [first,second]){
        const source=get(win+' [data-listing-source="'+id+'"] a');
        assert.equal(await source.getAttribute('href'),events.get(id).url);
        assert((await source.textContent()).includes(events.get(id).title[lang==='ru'?0:1]));
      }
      assert(await get('.ow-listing-diary').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      if(process.env.OV_SHOTS){
        require('node:fs').mkdirSync(process.env.OV_SHOTS,{recursive:true});
        await get('.ow-listing-diary').screenshot({path:process.env.OV_SHOTS+'/diary-'+lang+'.jpg',quality:92});
      }
      await page.click('[data-listing-return]');
      assert(await get('.ow-event-check').evaluate(el=>el===document.activeElement));
      await unchanged();
    }
    const peer=await context.newPage();
    try{
      await peer.goto(invite);
      await choice(peer,second).click();
      await get(win).waitFor({state:'detached'});
      await unchanged();
      await choice(peer,second).click();
      await page.waitForSelector(win);
      await peer.evaluate(id=>localStorage.removeItem('subhasta.ov.walks.v1.listing.'+id),second);
      await get(win).waitFor({state:'detached'});
      await unchanged();
    }finally{await peer.close();}
    await choice(page,first).click();
    let total=0,shared=0,mixed=0;
    for(const lang of ['ru','en']){
      if(await page.getAttribute('html','lang')!==lang)await page.click('#langBtn');
      await page.waitForSelector('html[lang='+lang+']');
      const done=new Set(),index=lang==='ru'?0:1;
      await datedRecords(page,base);
      // The two 'Listings · 1' disclosures need different accessible names.
      await page.goto(base+'venice-rezzonico.venice-accademia~art~4~2026-12-26T11:00~venice-rubelli');
      await page.waitForSelector('#ow-pin',{state:'attached'});
      await get('.ow-find:not(.ow-agenda)').evaluate(el=>el.open=true);
      await page.click('[data-budget="15"]');
      await page.click('[data-find="friends"]');
      await get('#ow-first').selectOption('art');
      await get('#ow-second').selectOption('history');
      const pair=get('.ow-pair').filter({has:get('[data-pick-at="venice-guggenheim"]')});
      const names=await pair.locator('.ow-pick summary').evaluateAll(nodes=>nodes.map(s=>{
        const venue=s.closest('.ow-pick').parentElement.querySelector('span').textContent;
        return [s.getAttribute('aria-label'),s.textContent+' · '+venue];
      }));
      assert.equal(names.length,2);
      for(const [name,expected] of names)assert.equal(name,expected);
      assert.notEqual(names[0][0],names[1][0]);
      for(const {code,ids} of plans){
        await page.goto(base+code);
        await page.waitForFunction(pair=>[...document.querySelectorAll('[data-selected-event]')].map(e=>e.dataset.selectedEvent).join('.')===pair,ids.join('.'));
        for(const id of ids){
          if(done.has(id))continue;
          if(id==='chel-carmen'&&process.env.OV_SHOTS){
            require('node:fs').mkdirSync(process.env.OV_SHOTS,{recursive:true});
            await get('[data-selected-event="chel-carmen"]').screenshot({path:process.env.OV_SHOTS+'/carmen-'+lang+'.jpg',quality:93});
          }
          if(id==='ekb-clown-cabaret'&&process.env.OV_SHOTS){
            require('node:fs').mkdirSync(process.env.OV_SHOTS,{recursive:true});
            await get('[data-selected-event="ekb-clown-cabaret"]').screenshot({path:process.env.OV_SHOTS+'/ekb-clown-'+lang+'.jpg',quality:93});
          }
          if(id==='spb-m2-aida'){
            const card=get('[data-selected-event="spb-m2-aida"]');
            const evidence=card.locator('a[href^="https://spbcult.ru/"]');
            assert.equal(await evidence.count(),2);
            assert.match(await evidence.first().innerText(),/Культуры Петербурга|St Petersburg city listings/);
            if(process.env.OV_SHOTS)await card.screenshot({path:process.env.OV_SHOTS+'/spb-aida-'+lang+'.jpg',quality:93});
          }
          const q=questions.get(id);
          assert(q,id);
          const core=ovQuizRoute(code.split('~')[0].split('.'));
          const idx=core?OV_QUIZZES[core.routeId].indexOf(q):-1;
          const listing=get('[data-check-event="'+id+'"]');
          // A document already shown by the route is intentionally printed once.
          const row=idx<0?listing:get('[data-question="'+idx+'"]');
          if(idx>=0){
            assert.equal(await listing.count(),0,id);
            shared++;
          }
          const key=idx<0?'data-check-choice':'data-answer';
          assert.equal(await row.count(),1,id);
          assert.equal(await row.locator('h4').textContent(),q.question[index]);
          const group=row.getByRole('group',{name:q.question[index],exact:true});
          assert.equal(await group.getByRole('button').count(),q.choices.length,id);
          assert.equal(await row.locator('.ow-quiz-doc a').first().getAttribute('href'),events.get(id).url);
          for(const choice of [(q.correct+1)%q.choices.length,q.correct]){
            await row.locator('['+key+'="'+choice+'"]').click();
            assert.equal(await row.locator('.right').count(),Number(choice===q.correct),id);
            assert((await row.locator('[role=status]').textContent()).includes(q.why[index]));
          }
          assert(await row.evaluate(e=>e.scrollWidth<=e.clientWidth+2),id);
          done.add(id);
        }
        if(code.startsWith('msk-ovcharenko-winzavod.')){
          mixed++;
          await page.click('[data-question="0"] [data-answer="0"]');
          assert.equal(await get('[data-check-event] .right').count(),2);
          await page.click('#ow-retry');
          assert.equal(await get('[data-check-event] .right').count(),2);
          await page.click('.ol-enter');
          await page.waitForSelector('#ol-tip .ol-listing');
          assert.equal(await get('#ol-tip [data-check-event="'+ids[0]+'"] .right').count(),1);
          assert.equal(await get('#ol-tip .ol-quiz:not(.ol-listing)').count(),1);
          await page.click('[data-ol-next]');
          assert.equal(await get('#ol-tip [data-check-event="'+ids[1]+'"] .right').count(),1);
          await page.goto(base+code);
          await page.waitForSelector('[data-selected-event]');
        }
      }
      assert([...done].filter(id=>/^par-(car|hugo|cog)-/.test(id)).length>=39);
      assert(done.size>=125);total+=done.size;
      const orangery=events.get('par-car-construction'),door='par-carnavalet-orangerie';
      await page.goto(base.replace('/walk/','/events/')+orangery.id);
      await page.waitForSelector('#ov-feature [data-ov-venue="'+door+'"]');
      assert.match(await get('#ov-feature .ov-dates').innerText(),/19:00/);
      assert.match(await get('#ov-feature .ov-address').first().innerText(),/14/);
      assert.equal(await get('#ov-feature .ov-end a').first().getAttribute('href'),orangery.url);
      assert.match(await get('#ov-feature .ov-walk-link').first().getAttribute('href'),/par-carnavalet-orangerie~par-car-construction/);
      if(process.env.OV_SHOTS){
        require('node:fs').mkdirSync(process.env.OV_SHOTS,{recursive:true});
        await get('#ov-feature').screenshot({path:process.env.OV_SHOTS+'/orangerie-'+lang+'.jpg',quality:92});
      }
      for(const e of OV_EVENTS.filter(item=>item.scheduleEntry)){
        await page.goto(base.replace('/walk/','/events/')+e.id);
        await page.waitForFunction(text=>document.querySelector('.ov-dated-listing [lang]')?.textContent===text,e.scheduleEntry.text);
        await page.click('.ov-dated-listing summary');
        assert.equal(await get('.ov-dated-listing [lang]').getAttribute('lang'),e.scheduleEntry.lang);
        assert.equal(await get('#ov-feature .ov-end a').nth(1).getAttribute('href'),e.dateUrl);
      }
    }
    assert(shared>=2&&mixed>=2);
    // A projected checklist and an archived show can both refer to a sheet.
    const listed=events.get('met-2028-cassatt'),root=base.replace('/walk/','/');
    const work=require('./check_onview').OV_COLLECTION.find(w=>w.id==='met-436139');
    await page.goto(root+'events/'+listed.id);
    await page.waitForSelector('#ov-feature .ov-links a[href="#onview/'+work.id+'"]',{state:'attached'});
    const badge=get('#ov-feature .ov-badge');
    assert.equal(await badge.innerText().then(s=>s.toLowerCase()),'provisional checklist');
    await page.click('#ov-feature .ov-artlist summary');
    assert.equal(await get('#ov-feature .ov-links a').count(),listed.workIds.length);
    for(const id of listed.workIds)assert.equal(await get('#ov-feature .ov-links a[href="#onview/'+id+'"]').count(),1);
    await page.click('#ov-feature .ov-links a[href="#onview/'+work.id+'"]');
    const row=get('.ov-history .ov-stop').filter({has:get('a[href="#onview/events/'+listed.id+'"]')});
    await row.waitFor();
    assert.equal(await row.locator('.ov-badge').count(),1);
    assert.equal(await row.locator('[data-ov-visit]').count(),0);
    assert.equal(await row.evaluate(r=>r.previousElementSibling?.classList.contains('ov-unknown')),false);
    assert.equal(await row.locator('a[href^="https://"]').first().getAttribute('href'),work.collection.url);
    if(process.env.OV_SHOTS){
      require('node:fs').mkdirSync(process.env.OV_SHOTS,{recursive:true});
      await page.setViewportSize({width:1440,height:1800});
      await get('.ov-history').screenshot({path:process.env.OV_SHOTS+'/checklist.jpg',quality:91});
    }
    await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:async data=>{window.testInvitation=data;}}));
    await row.locator('a[href^="#onview/events/"]').click();
    await page.click('#ov-feature .ov-walk-link');
    await page.waitForSelector('[data-selected-event="met-2028-cassatt"] .ov-badge');
    await page.click('[data-ow=share]');
    await page.waitForFunction(()=>window.testInvitation?.text.includes('Provisional checklist'));
    assert.deepEqual(errors,[]);
    console.log('PASS ·',total,'programme question views,',shared,'shared with the route, RU/EN, both answers, evidence, two quiz types in City Lens');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
