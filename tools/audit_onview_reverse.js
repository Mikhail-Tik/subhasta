'use strict';
// Only local assets are loaded. Exercise each source, its HUD stop and the guest return path.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const {OV_WALKS,OV_QUIZZES,OV_EVENTS,OV_LENSES}=require('./check_onview');
const cases=[
  ['ostozhenka','pushkin-fayet','msk-catiere',[[1,2],[0]]],
  ['msk-arbat-fable','pushkin-japonism','msk-bulgakov-moscow',[[1,2],[0]]],
  ['spb-suitcase','spb-stage-magic','spb-bdt-happiness',[[2],[0,1]]],
  ['spb-poem-score','spb-sheremetev-wings','spb-smirnov',[[1,2],[0]]],
  ['spb-fan-dream','spb-sheremetev-fir','spb-samoilov-ball',[[1],[0,2]]],
  ['kzn-symbols','kzn-meeting-place','kzn-nicholas',[[2],[0,1]]],
];
async function run(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const errors=[],shots=process.env.OV_SHOTS;
  if(shots)fs.mkdirSync(shots,{recursive:true});
  try{
    const page=await browser.newPage({reducedMotion:'reduce',colorScheme:'light',viewport:{width:390,height:844}});
    page.setDefaultTimeout(8500);
    page.setDefaultNavigationTimeout(30000);
    await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.fulfill({status:204}));
    page.on('pageerror',e=>{errors.push(e.stack);console.error(e.message);});
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url);});
    await page.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    await page.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    const get=s=>page.locator(s);
    const indices=selector=>get(selector+' [data-question]').evaluateAll(rows=>rows.map(row=>Number(row.dataset.question)));
    const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const game='.ow-quiz:not(.ow-event-check)',hud='#ol-tip .ol-quiz:not(.ol-listing)';
    for(const [l,lang] of ['ru','en'].entries()){
      await page.setViewportSize({width:l?1440:390,height:l?960:844});
      for(const [id,first,second,order] of cases){
        const route=OV_WALKS.find(w=>w.routeId===id),quiz=OV_QUIZZES[id],stops=route.stops.slice().reverse();
        const day=id==='spb-fan-dream'?'27':'26';
        const lens=OV_LENSES.find(x=>x.lensId!==route.lensId);
        const code=stops.join('.')+'~'+lens.lensId+'~4~2026-12-'+day+'T12:00~'+first+'~p1:'+second;
        const hash='#onview/join/'+code;
        await page.goto(origin+'/index.html'+hash);
        await page.waitForSelector('.ow .ol-enter');
        if(await page.getAttribute('html','lang')!==lang)await page.click('#langBtn');
        await page.waitForSelector('html[lang='+lang+'] [data-quiz-source="'+id+'"]');
        if(await page.evaluate(()=>document.documentElement.dataset.theme||'light')!==(l?'dark':'light'))await page.click('#themeBtn');
        assert.equal(new URL(page.url()).hash,hash);
        assert.equal(await get('#ow-template').count(),0);
        assert((await get('[data-quiz-source]').innerText()).includes(route.title[l]));
        assert.deepEqual(await indices(game),order.flat());
        assert.deepEqual(await get(game+' [data-question] .ov-caption').allTextContents(),['01','02','03']);
        if(id==='ostozhenka')assert.equal(await get('[data-check-event]').count(),0);
        if(id==='kzn-symbols'){
          assert.equal(await get('[data-check-event]').count(),2);
          assert.equal(await get('.ow-route-note').count(),1);
          if(shots){
            await get(game).evaluate(node=>window.scrollBy(0,node.getBoundingClientRect().top-88));
            await page.screenshot({path:shots+'/kazan-'+lang+'.jpg',quality:90});
          }
        }
        await fits();
        await page.click('.ol-enter');
        for(const [k,stop]of stops.entries()){
          await page.waitForSelector('#ol-place [data-venue-id="'+stop+'"]');
          assert.equal(await get('#ol-route a').first().getAttribute('href'),hash);
          assert.deepEqual(await indices(hud),order[k]);
          assert.equal(await get('[data-ol-task]').count(),k?2:1);
          if(!await get(hud).evaluate(node=>node.open))await page.click(hud+' summary');
          await fits();
          for(const i of order[k]){
            const row=get(hud+' [data-question="'+i+'"]'),q=quiz[i];
            assert.equal(await row.locator('h4').textContent(),q.question[l]);
            const quizGroup=row.getByRole('group',{name:q.question[l],exact:true});
            assert.equal(await quizGroup.getByRole('button').count(),q.choices.length);
            const urls=await row.locator('.ow-quiz-doc a[href^="https://"]').evaluateAll(list=>list.map(x=>x.getAttribute('href')));
            assert.deepEqual(urls,Array.from(q.events,key=>
              key==='spb-sheremetev-fir'&&day==='27'?'https://theatremuseum.ru/event/2712ShDK':OV_EVENTS.find(e=>e.id===key).url));
            await row.locator('[data-answer="'+q.correct+'"]').press('Enter');
            assert((await row.locator('.right').textContent()).includes(q.why[l]));
            const excerpts=row.locator('.ow-extract');
            assert.equal(await excerpts.count(),q.extracts?.length?1:0);
            if(q.extracts?.length){
              const sources=await excerpts.locator('figcaption a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')));
              assert.deepEqual(sources,Array.from(q.extracts,([key])=>OV_EVENTS.find(e=>e.id===key).url));
              assert.deepEqual(await excerpts.locator('blockquote').allTextContents(),Array.from(q.extracts,x=>x[1]));
              assert.deepEqual(await excerpts.locator('[lang=en]').allTextContents(),
                l?Array.from(q.extracts,x=>'Editorial translation'+x[2]):[]);
            }
          }
          if(!k)await page.click('[data-ol-next]');
        }
        await page.click('#ol-tip > a');
        await page.waitForSelector('.ow #ow-quiz-score');
        assert.equal(new URL(page.url()).hash,hash);
        assert.equal(await get('#ow-quiz-score').innerText(),'3 / 3 · '+(l?'Documents checked':'Документы сверены'));
        assert.equal(await get('[data-ow="task"][aria-pressed=true]').count(),0);
        console.log(lang,id,order.map(a=>a.join(',')).join(' → '),'OK');
      }
    }
    assert.deepEqual(errors,[]);
    console.log('12 guest visits, 24 stops, 36 document answers, no console errors');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
