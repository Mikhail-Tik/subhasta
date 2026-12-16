'use strict';
// The same local docs/ mount as the work-by-work regression test. No external APIs.
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const {OV_EVENTS,OV_VENUES,OV_COLLECTION_OWNERS,OV_COLLECTION,ON_VIEW_PLACES,ovStatusAt,ovVenueDay}=require('./check_onview');
const sizes=[[1920,1080],[1440,900],[834,1112],[390,844]];
const cities={'moscow':'Moscow','saint-petersburg':'Saint Petersburg'};
const shots=process.argv.includes('--shots')?path.resolve(process.env.OV_SHOTS||'audit/on-view/cities'):null;
async function audit(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/index.html';
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
  const errors=[];
  const capture=(context,error)=>errors.push([context,String(error)]);
  try{
    const page=await browser.newPage({colorScheme:'light',reducedMotion:'reduce',viewport:{width:1440,height:900}});
    const find=s=>page.locator(s);
    const click=s=>find(s).click({timeout:6000});
    page.on('pageerror',e=>capture('page',e));
    page.on('console',m=>{if(m.type()==='error')capture('console',m.text());});
    page.on('response',r=>{if(r.status()>=400)capture('asset',r.url());});
    await page.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    const nav=async (hash,selector)=>{
      await page.goto(url+'#'+hash);
      await page.waitForSelector(selector,{timeout:10000});
    };
    await nav('onview/russia','.ov-gallery');
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    const instant=new Date();
    const now=e=>{
      const venue=OV_VENUES.find(v=>v.venueId===e.venueId);
      const day=ovVenueDay(venue.city,instant);
      if(e.category==='exhibition'&&e.from!==e.to&&!e.sessionDates&&
        [venue,e].some(item=>item.calendar?.closedDates.includes(day)))return false;
      return !e.bySchedule&&(!e.sessionDates||e.sessionDates.includes(day))&&ovStatusAt(e,day)==='current';
    };
    const domestic=OV_COLLECTION.filter(w=>['Moscow','Saint Petersburg'].includes((w.collection.institutionId?OV_COLLECTION_OWNERS[w.collection.institutionId]:OV_VENUES.find(v=>v.venueId===w.collection.venueId)).city)||['Moscow','Saint Petersburg'].includes(w.show?.city));
    assert.equal(await find('.ov-row').count(),domestic.length);
    for(const mode of ['1','0']){
      await click('[data-ov-mode="'+mode+'"]');
      const order=()=>find('[data-ov-work]').evaluateAll(rows=>rows.map(row=>row.dataset.ovWork));
      const original=await order();
      const id='ru-repin-storm-volga-1873';
      await page.evaluate(key=>window.previousWork=document.getElementById('ov-'+key),id);
      await page.fill('#ov-q','VƵƵZ empty');
      assert.equal(await find('.ov-empty').count(),1);
      await page.fill('#ov-q','Шторм на Волге');
      assert((await order()).includes(id));
      assert(await page.evaluate(key=>window.previousWork===document.getElementById('ov-'+key),id));
      await page.fill('#ov-q','');
      assert.deepEqual(await order(),original);
      assert.equal(await find('#ov-list .selected').count(),mode==='0'?1:0);
    }
    if(shots)fs.mkdirSync(shots,{recursive:true});
    let samples=0;
    const settle=async()=>{
      await page.evaluate(async()=>{
        await document.fonts.ready;
        window.scrollTo(0,0);
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      });
    };
    const layout=async label=>{
      await settle();
      const report=await page.evaluate(()=>{
        const root=document.querySelector('#v-onview'),el=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
        const box=e=>e.getBoundingClientRect();
        const faults=[];
        if(document.documentElement.scrollWidth>innerWidth+1)faults.push('body overflow');
        const pins=all('.ov-city-pin:not([hidden]),.ov-zoom,.ov-legend,.ov-attribution');
        const headers=all('.ov-head h1,.ov-head p,.ov-head .ov-modes,.ov-method summary,.ov-places,#ov-event-city,[data-ov-russia],.ov-controls .ov-modes');
        for(const group of [pins,headers]){
          for(const [i,one] of group.entries()){
            const a=box(one);
            if(!a.width||!a.height||one.scrollWidth>one.clientWidth+2)faults.push('clipped '+one.innerText.slice(0,30));
            for(const two of group.slice(i+1)){
              const b=box(two);
              if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)
                faults.push('overlap '+[one.innerText,two.innerText].join('/'));
            }
          }
        }
        if(!el('#ov-feature h2')?.textContent.trim()||!el('.ov-map canvas')?.width)faults.push('empty feature');
        if(all('img').some(i=>i.complete&&!i.naturalWidth))faults.push('broken image');
        const labels=all('.ov-inset .ov-locator');
        for(const [i,one] of labels.entries())for(const other of labels.slice(i+1)){
          if(Math.hypot(one.cx.baseVal.value-other.cx.baseVal.value,one.cy.baseVal.value-other.cy.baseVal.value)<21)faults.push('inset labels');
        }
        return {faults,end:Math.round(box(el('#ov-buildings')).bottom+12)};
      });
      if(report.faults.length)capture(label,report.faults.join(', '));
      if(shots){
        const {width,height}=page.viewportSize();
        await page.screenshot({path:path.join(shots,label+'.jpg'),quality:85,type:'jpeg',animations:'disabled',
          clip:{x:0,y:0,width,height:Math.max(height,report.end)},fullPage:true});
      }
      samples++;
    };
    for(const lang of ['en','ru']){
      if(lang==='ru')await click('#langBtn');
      await page.waitForSelector(lang==='en'?'html:not([lang=ru]) .ov-map':'html[lang=ru] .ov-map');
      for(const theme of ['light','dark']){
        if(await page.evaluate(()=>document.documentElement.getAttribute('data-theme')||'light')!==theme)await click('#themeBtn');
        for(const mode of ['russia','events']){
          for(const [slug,city] of Object.entries(cities)){
            const label=[mode,slug,lang,theme].join('-');
            await nav('onview/'+mode+'/'+slug,mode==='events'?'#ov-agenda':'#ov-list');
            await page.mouse.move(1,1);
            await page.waitForFunction(city=>document.querySelector('.ov-city-pin.chosen')?.dataset.ovCity===city,city);
            const ll=await find('.ov-map canvas').getAttribute('data-center');
            assert.equal(ll,ON_VIEW_PLACES[city].ll.map(n=>n.toFixed(2)).join(','));
            if(mode==='events'){
              const records=OV_EVENTS.filter(e=>OV_VENUES.find(v=>v.venueId===e.venueId).city===city);
              assert.equal(await find('#ov-agenda li').count(),records.length);
              assert.equal(await find('.ov-blurb').count(),2);
              assert.equal(await find('#ov-agenda .ov-walk-link').count(),records.length);
            }
            for(const [width,height] of sizes){
              await page.setViewportSize({width,height});
              await layout(label+'-'+width);
            }
            if(lang==='ru'&&slug==='moscow'){
              const violations=await page.evaluate(async()=>{
                const report=await axe.run({include:['#v-onview','.mast']});
                return report.violations.filter(v=>['critical','serious'].includes(v.impact)).map(v=>[v.id,v.nodes.slice(0,2).map(n=>n.target)]);
              });
              if(violations.length)capture(label,JSON.stringify(violations));
            }
          }
        }
      }
    }
    console.log('Layout samples',samples,JSON.stringify(errors));
    await page.setViewportSize({width:1440,height:900});
    await nav('onview/events/moscow','#ov-agenda');
    await click('[data-ov-focus="Saint Petersburg"]');
    assert.equal(await find('#ov-event-city').inputValue(),'Saint Petersburg');
    await click('[data-ov-focus=""]');
    for(const category of [...new Set(OV_EVENTS.map(e=>e.category)),'all']){
      await click('[data-ov-category="'+category+'"]');
      const listed=await find('[data-ov-programme]').evaluateAll(rows=>rows.map(e=>e.dataset.ovProgramme).sort());
      assert.deepEqual(listed,OV_EVENTS.filter(e=>category==='all'||e.category===category).map(e=>e.id).sort());
    }
    await page.selectOption('#ov-event-city','Moscow');
    await page.fill('#ov-event-day','2026-12-15');
    assert.equal(await find('[data-ov-programme="msk-ges2-masquerade"]').count(),0);
    assert.equal(await find('[data-ov-programme="pushkin-neuhaus-richter-2026"]').count(),0);
    await page.fill('#ov-event-day','2026-12-18');
    assert.equal(await find('[data-ov-programme="pushkin-pompadour"]').count(),0);
    assert.equal(await find('[data-ov-programme="pushkin-fayet"]').count(),1);
    await page.fill('#ov-event-day','2027-01-04');
    assert.equal(await find('[data-ov-programme="pushkin-pompadour"]').count(),1);
    await page.fill('#ov-event-day','2026-12-26');
    assert.equal(await find('[data-ov-programme="msk-ges2-masquerade"]').count(),1);
    await click('[data-ov-reset]');
    const agendaSequence=()=>find('[data-ov-programme]').evaluateAll(rows=>rows.map(row=>row.dataset.ovProgramme));
    const originalAgenda=await agendaSequence();
    await page.fill('#ov-event-search','No-matching-event-ZZ');
    assert.equal(await find('#ov-agenda .ov-empty').count(),1);
    await page.fill('#ov-event-search','ГЭС-2');
    assert(await find('[data-ov-programme="msk-ges2-after-genre"]').count());
    await page.fill('#ov-event-day','2027-04-26');
    assert.equal(await find('[data-ov-programme="msk-ges2-after-genre"]').count(),0);
    await page.fill('#ov-event-day','2027-04-25');
    assert.equal(await find('[data-ov-programme="msk-ges2-after-genre"]').count(),1);
    await click('[data-ov-reset]');
    assert.deepEqual(await agendaSequence(),originalAgenda);
    assert.equal(await find('[data-ov-programme][aria-pressed="true"]').count(),1);
    await click('[data-ov-live]');
    assert.equal(await find('#ov-agenda li').count(),OV_EVENTS.filter(e=>now(e)&&OV_VENUES.find(v=>v.venueId===e.venueId).city==='Moscow').length);
    await click('[data-ov-live]');
    await click('[data-ov-marker="msk-pushkin-gallery"] .ov-locator');
    assert.equal(await find('#ov-agenda li').count(),OV_EVENTS.filter(e=>e.venueId==='msk-pushkin-gallery').length);
    await click('[data-ov-programme="pushkin-fayet"]');
    assert.match(await find('#ov-feature h2').innerText(),/Файе/);
    await click('.ov-artlist summary');
    await click('.ov-artlist a[href="#onview/ru-vangogh-arles-arena"]');
    await page.waitForSelector('#ov-record');
    assert.equal(await find('.ov-map').getAttribute('data-origin'),'Saint Petersburg');
    assert.equal(await find('.ov-map').getAttribute('data-destination'),'Moscow');
    await click('.ov-related [href="#onview/events/pushkin-fayet"]');
    await page.waitForSelector('.ov-blurb');
    assert.match(await find('#ov-feature h2').innerText(),/Файе/);
    await click('[data-ov-layer="0"]');
    for(const city of Object.values(cities)){
      await click('[data-ov-focus="'+city+'"]');
      await click('[data-ov-filter="current"]');
      const shown=await find('[data-ov-work]').evaluateAll(rows=>rows.map(r=>r.dataset.ovWork));
      const day=ovVenueDay(city,instant);
      const wanted=OV_COLLECTION.filter(w=>{
        const x=w.show;
        if(x?.city!==city||!['permanent','current'].includes(ovStatusAt(x,day)))return false;
        if(OV_EVENTS.some(e=>e.id===w.checkAccess&&ovStatusAt(e,day)==='current'))return false;
        // A gallery number can be documented while the building is closed.
        if(x.from&&x.from===x.to)return true;
        const venue=OV_VENUES.find(v=>v.venueId===x.venueId);
        if(venue?.calendar?.closedDates.includes(day))return false;
        return !OV_EVENTS.some(e=>e.venueId===x.venueId&&e.category==='exhibition'
          &&e.from===x.from&&e.to===x.to&&e.workIds.includes(w.id)&&e.calendar?.closedDates.includes(day));
      });
      if(city==='Saint Petersburg'&&day==='2026-12-15'){
        assert(!shown.includes('ru-moller-gogol'));
        assert(shown.includes('ru-ivanov-apollo-study'));
      }
      assert.deepEqual(shown,wanted.map(w=>w.id));
    }
    await click('[data-ov-focus="Moscow"]');
    await page.fill('#ov-q','Nave nave moe');
    assert.equal(await find('.ov-map').getAttribute('data-origin'),'Paris');
    assert.equal(await find('.ov-map').getAttribute('data-destination'),'Moscow');
    await nav('onview/yar-exter-ballerina','#ov-record .ov-find-record');
    assert.match(await find('.ov-find-record').textContent(),/Балерина/);
    assert.equal(await find('#ov-record .ov-work-lens').count(),0);
    assert.equal(await find('.ov-docs section').last().locator('a').count(),0);
    assert.match(await find('.ov-walk-link').getAttribute('href'),/plan\/yar-volga~yar-exter-ballerina$/);
    const record=await find('.ov-docs section a').first().getAttribute('href');
    assert(decodeURIComponent(record).includes('#:~:text=Балерина.'));
    await nav('onview/events/yar-repin','#ov-feature .ov-artlist summary');
    assert.equal(await find('#ov-event-city').inputValue(),'Yaroslavl');
    assert.deepEqual((await find('#ov-feature .ov-artlist a').evaluateAll(links=>links.map(a=>a.hash))).sort(),
      ['#onview/ru-repin-barge-haulers','#onview/ru-repin-self-1878','#onview/ru-repin-volost-office']);
    await click('#ov-feature .ov-artlist summary');
    await click('#ov-feature a[href="#onview/ru-repin-self-1878"]');
    await page.waitForSelector('#ov-record .ov-history');
    assert.equal(await find('.ov-map').getAttribute('data-origin'),'Saint Petersburg');
    assert.equal(await find('.ov-map').getAttribute('data-destination'),'Yaroslavl');
    assert(await find('#ov-record [href$="IMG_7183.jpeg"]').count());
    assert(await find('#ov-record [href*="/vtours/repin/"]').count());
    await nav('onview/events/moma-1973-theatre','#ov-feature .ov-history-note');
    assert.match(await find('#ov-feature .ov-artlist').textContent(),/2007\.49\.35/);
    await click('#ov-feature .ov-artlist summary');
    await click('#ov-feature a[href="#onview/met-492558"]');
    await page.waitForSelector('.ov-history [href$="/492558"]');
    assert.equal(await find('.ov-history [href$="/492554"]').count(),0);
    assert.equal(await find('.ov-history [href$="MoMAExhibitions1929to1989.csv"]').count(),1);
    await nav('onview/events/met-2000-fireworks','.ov-history-note');
    const fireworks=OV_EVENTS.find(e=>e.id==='met-2000-fireworks').workIds;
    assert(fireworks.length>=6&&fireworks.includes('met-338393'));
    const hrefs=await find('#ov-feature .ov-artlist a').evaluateAll(links=>links.map(a=>a.getAttribute('href')));
    assert.deepEqual(hrefs.sort(),fireworks.map(id=>'#onview/'+id).sort());
    await click('#ov-feature .ov-artlist summary');
    await click('#ov-feature a[href="#onview/met-341777"]');
    await page.waitForSelector('#ov-record .ov-object img');
    await find('#ov-record .ov-object img').evaluate(img=>img.decode());
    assert.match(await find('.ov-docs section').last().innerText(),/история выставок/i);
    assert.equal(await find('.ov-related a[href$="search/341777"]').count(),1);
    assert.equal(await find('.ov-map').getAttribute('data-destination'),'New York');
    await nav('onview/ru-vangogh-prison-courtyard','.ov-history .ov-unknown');
    assert.equal(await find('.ov-history .ov-stop').count(),2);
    assert.equal(await find('.ov-history [href$="#page=53"]').count(),1);
    await click('[data-ov-visit="flv-paris-morozov"]');
    assert.equal(await find('.ov-map').getAttribute('data-destination'),'Paris');
    await click('[data-ov-event="show"]');
    assert.equal(await find('.ov-map').getAttribute('data-destination'),'Moscow');
    await nav('onview/ru-gauguin-nave-nave-moe','#ov-record');
    await page.waitForFunction(()=>document.querySelector('.ov-map')?.dataset.origin==='Paris');
    await click('[data-ov-event="gap"]');
    assert.match(await find('.ov-evidence').innerText(),/пробелы/);
    await click('[data-ov-event="show"]');
    assert.match(await find('.ov-evidence').innerText(),/Брат Иван/);
    await nav('school/onview-russia','#sc-onview-ru[open]');
    assert.equal(await find('#sc-onview-ru .sc-ov-portraits a[href^="https://rusmuseumvrm.ru"]').count(),2);
    for(const [i,v] of [1,0,1,1].entries()){
      const answer=n=>page.check('#sc-onview-ru [name="sc-ov-ru-'+i+'"][value="'+n+'"]');
      await answer(1-v);assert.equal(await find('#sc-onview-ru .correct').count(),i);
      await answer(v);
    }
    await click('#langBtn');
    await page.waitForSelector('html[lang="en"] #sc-onview-ru[open]');
    assert.equal(await find('#sc-onview-ru .correct').count(),4);
    await click('#sc-onview-ru [href="#onview/ru-serov-europa"]');
    await page.waitForSelector('#ov-record');
    assert.match(await find('#ov-record').innerText(),/1535/);
    assert.equal(await find('#ov-record .ov-point').count(),0);
    await nav('school/onview-russia','#sc-onview-ru[open]');
    await click('.sc-ov-portraits a[href*="/compare/"]');
    await page.waitForSelector('.oc-stage');
    await click('[data-oc-mode="1"]');
    const match=await find('.oc-pair').innerText();
    assert(match.includes('Ж-4303')&&match.includes('Ж-4304'));
    assert.match(await find('.oc-delta').innerText(),/0 cm.*0 cm/);
    await nav('onview/ru-aivazovsky-rainbow','#ov-record .ov-owner-note');
    assert.match(await find('.ov-owner-note').innerText(),/no verified starting address/);
    assert.equal(await find('#ov-record .ov-address,#ov-record .ov-point').count(),0);
    assert.equal(await find('#ov-record .ov-walk-link').getAttribute('href'),'#onview/plan/three-doors~ru-aivazovsky-rainbow');
    await click('#ov-record .ov-walk-link');
    await page.waitForSelector('.ow-subject a[href="#onview/ru-aivazovsky-rainbow"]');
    assert.match(await find('.ow-subject').innerText(),/does not guarantee/);
    await nav('onview/ru-roerich-overseas','#ov-record .ov-owner-note');
    assert.match(await find('.ov-owner-note').first().innerText(),/Rossi Wing/);
    assert.equal(await find('.ov-docs section:first-child .ov-address').count(),0);
    await nav('onview/ru-shishkin-rye','#ov-record [data-ov-venue="msk-tretyakov-lavrushinsky"]');
    assert.equal(await find('#ov-record .ov-point').count(),0);
    for(const [id,route] of [['ru-serebryakova-snowflakes','ink'],['ru-matisse-collioure','palace-square']]){
      await nav('onview/'+id,'#ov-record .ov-owner-note');
      assert.equal(await find('#ov-record .ov-work-lens,#ov-record .ov-address').count(),0);
      assert.equal(await find('#ov-record .ov-walk-link').getAttribute('href'),'#onview/plan/'+route+'~'+id);
    }
    await nav('onview/ru-aivazovsky-wave','#ov-record .ov-work-lens');
    assert.match(await find('#ov-record .ov-work-lens').getAttribute('href'),/spb-rusmuseum-benois\/work/);
    assert(await find('#ov-record .ov-address[data-ov-venue="spb-rusmuseum-mikhailovsky"]').count());
    await nav('onview/ru-repin-volost-office','#ov-record .ov-work-lens');
    assert.match(await find('#ov-record .ov-work-lens').getAttribute('href'),/yar-governor\/work/);
    await nav('onview/ru-kustodiev-roerich','#ov-record .ov-owner-note');
    assert.match(await find('.ov-medium').innerText(),/sight size/);
    assert.match(await find('.ov-plate').innerText(),/sight size/i);
    assert.equal(await find('.ov-walk-link').getAttribute('href'),'#onview/plan/ink~ru-kustodiev-roerich');
    await nav('onview/ru-petrov-vodkin-noon','#ov-record');
    assert.equal(await find('.ov-history a[href="#onview/events/rm-petrov-vodkin-2018"]').count(),1);
    assert.deepEqual(errors,[]);
    console.log('PASS · 64 city views, two layers, all categories, venue filters, cross-city loan, historical auction, Serov workshop, languages and themes');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
