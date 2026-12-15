'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const sizes=[[1920,1080],[1440,900],[834,1112],[390,844]];
const directory=process.env.OV_SHOTS;
async function audit(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const url='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
  const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const errors=[];
  let samples=0;
  try{
    const context=await browser.newContext({reducedMotion:'reduce',colorScheme:'light',viewport:{width:1440,height:900}});
    const page=await context.newPage();
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('pageerror',e=>errors.push(e.stack));
    page.setDefaultTimeout(7000);
    const get=s=>page.locator(s),click=s=>get(s).first().click();
    await page.addInitScript(()=>{
      localStorage.setItem('subhasta.seen','true');
      Object.defineProperty(navigator,'share',{value:async data=>{window.shared=data;}});
    });
    async function nav(path,sel){
      await page.goto(url+path);await page.waitForSelector(sel);
    }
    await nav('events/pushkin-fayet','#ov-feature .ov-walk-link');
    await click('#ov-feature .ov-walk-link');
    await page.waitForSelector('#ow-add');
    assert.match(page.url(),/pushkin-fayet/);
    const add=async()=>get('#ow-add').selectOption({index:1});
    await add();await add();
    assert.equal(await get('.ow li').count(),4);
    assert.equal(await get('#ow-add').count(),0);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'ow-start');
    await click('[data-ow=up]');
    await click('[data-ow=remove]');
    await get('#ow-size').selectOption('7');
    await get('#ow-when').fill('2030-06-05T13:30');
    await click('[data-id=books]');
    await click('[data-ow=save]');
    await click('[data-ow=task]');
    await get('#ow-size').selectOption('8');
    assert.equal(await get('#ow-score').textContent(),'1 / 3');
    await get('#ow-size').selectOption('7');
    await page.reload();
    await page.waitForSelector('.ow-saved');
    assert.equal(await get('#ow-size').inputValue(),'7');
    assert.equal(await get('#ow-when').inputValue(),'2030-06-05T13:30');
    assert.equal(await get('#ow-score').textContent(),'1 / 3');
    await click('[data-ow=share]');
    const share=await page.evaluate(()=>window.shared);
    assert.match(share.url,/#onview\/join\/.+~books~7~2030-06-05T13:30~pushkin-fayet$/);
    await page.goto(share.url);
    await page.waitForSelector('.ow-bar a');
    assert.equal(await get('.ow li').count(),3);
    await click('.ol-enter');
    await page.waitForSelector('#ol-route a');
    assert(await get('#ol-route a').getAttribute('href').then(v=>v.includes('/join/')));
    await click('[data-ov-layer="2"]');
    await page.waitForSelector('.ow-bar a');
    assert.match(page.url(),/onview\/join\//);
    await click('[data-ow=share]');
    assert.match(await page.evaluate(()=>window.shared.text),/confirm/);
    await click('[data-ow="save"]');
    assert.equal(await get('.ow-saved [href*="/join/"]').count(),1);
    await click('[data-ow="save"]');
    await nav('join/msk-ges-2.msk-garage~books~4~~pushkin-fayet','.ow [role=alert]');
    await nav('join/msk-ges-2.spb-manege~books~13~~','.ow [role=alert]');
    await nav('hockney-pool','#ov-record .ov-walk-link');
    await click('#ov-record .ov-walk-link');
    await page.waitForSelector('.ow-subject');
    assert.equal(await get('#ow-city').inputValue(),'Paris');
    await nav('plan/volkhonka','[data-ow="lens"]');
    await page.waitForFunction(()=>document.querySelector('#ow-city')?.value==='Moscow');
    assert.equal(await get('.ow-chart .ow-trail').count(),1);
    await click('.ow-find summary');
    await click('[data-budget="15"]');
    assert.equal(await get('[data-itinerary=krymsky]').count(),1);
    assert.equal(await get('[data-itinerary=volkhonka]').count(),0);
    assert.equal(await get('#ow-template').inputValue(),'volkhonka');
    await click('[data-budget="30"]');
    assert.equal(await get('[data-itinerary=volkhonka]').count(),1);
    await click('[data-itinerary=krymsky]');
    assert.equal(await get('#ow-template').inputValue(),'krymsky');
    await get('#ow-template').selectOption('tate-thames');
    await click('.ow-find summary');
    assert.equal(await get('.ow-results p').count(),1);
    await click('[data-budget="60"]');
    await click('[data-itinerary=tate-thames]');
    await get('#ow-template').selectOption('volkhonka');
    await click('[data-ow=delete]');
    assert.equal(await get('.ow-saved').count(),0);
    await get('#ow-size').selectOption('2');
    await click('[data-ow=plus]');
    assert(await get('[data-ow=share]').isDisabled());
    await get('#ow-size').selectOption('3');
    assert.equal(await get('.ow-attend output').textContent(),'2 / 3');
    await get('#ow-size').selectOption('2');
    await click('[data-ow=minus]');
    assert(await get('[data-ow=share]').isEnabled());
    await get('#ow-when').fill('2030-06-05T13:30');
    await get('#ow-template').selectOption('three-doors');
    assert.equal(await get('#ow-size').inputValue(),'2');
    assert.equal(await get('#ow-when').inputValue(),'2030-06-05T13:30');
    await click('[data-question="0"] [data-answer="1"]');
    assert.equal(await get('.ow-question .right').count(),0);
    await click('[data-question="0"] [data-answer="0"]');
    assert.equal(await get('.ow-question .right').count(),1);
    await page.reload();
    await page.waitForSelector('.ow-question .right');
    await click('#ow-retry');
    assert.equal(await get('.ow-question .right').count(),0);
    await nav('events/pushkin-fayet','#ov-feature .ov-walk-link');
    await click('#ov-feature .ov-walk-link');
    await get('#ow-city').selectOption('Saint Petersburg');
    assert(!page.url().includes('pushkin-fayet'));
    await nav('plan/volkhonka','#ow-city');
    await page.waitForFunction(()=>document.querySelector('#ow-city')?.value==='Moscow');
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    if(directory)fs.mkdirSync(directory,{recursive:true});
    for(const lang of ['en','ru']){
      if(lang==='ru'){await click('#langBtn');await page.waitForSelector('html[lang=ru] .ow');}
      for(const theme of ['light','dark']){
        if(await page.evaluate(()=>document.documentElement.dataset.theme||'light')!==theme)await click('#themeBtn');
        for(const [width,height] of sizes){
          await page.setViewportSize({width,height});
          await page.evaluate(async()=>{window.scrollTo(0,0);await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
          const report=await page.evaluate(()=>{
            const issues=[];
            if(document.documentElement.scrollWidth>innerWidth+1)issues.push('horizontal scroll');
            for(const el of document.querySelectorAll('#v-onview button,.ow .ow-row,.ow-chart,.ow-layout section')){
              if(el.scrollWidth>el.clientWidth+2)issues.push(el.innerText.slice(0,35));
            }
            return issues;
          });
          if(report.length)errors.push([lang,theme,width,report]);
          samples++;
          if(directory)await page.screenshot({path:directory+'/'+[lang,theme,width].join('-')+'.jpg',quality:85,fullPage:true});
        }
        if(lang==='ru'){
          const issues=await page.evaluate(async()=>(await axe.run({include:['#v-onview']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes.slice(0,2).map(n=>n.target)]));
          if(issues.length)errors.push(issues);
        }
      }
    }
    await get('#ow-template').selectOption('tate-thames');
    await get('#ow-when').fill('2027-03-28T01:30');
    assert(await get('[data-ow=share]').isDisabled());
    assert.equal(await get('[data-ow=ical]').count(),0);
    await get('#ow-when').fill('2027-10-31T01:30');
    assert(await get('[data-ow=share]').isDisabled());
    await get('#ow-when').fill('2030-06-05T13:30');
    await get('#ow-size').selectOption('2');
    await click('[data-ow=save]');
    const [file]=await Promise.all([page.waitForEvent('download'),click('[data-ow=ical]')]);
    const text=fs.readFileSync(await file.path(),'utf8').replaceAll('\r\n ','');
    assert.match(text,/DTSTART:20300605T123000Z/);
    assert.match(text,/URL:.+join\/london-tate-britain.london-tate-modern/);
    assert(!text.includes('DTEND:'));
    const tab=await page.context().newPage();
    await tab.goto(url+'plan/ueno');
    await tab.locator('[data-ow=save]').click();
    await page.waitForFunction(()=>document.querySelectorAll('.ow-saved div').length===2);
    await tab.goto(page.url());
    await tab.waitForFunction(()=>document.querySelector('#ow-city')?.value==='London');
    await click('[data-ow=plus]');
    await tab.waitForSelector('[data-ow=share]:disabled');
    await tab.close();
    const london=page.url().replace('/walk/','/join/');
    await page.goto(london);
    await page.waitForSelector('.ow-bar a');
    await click('[data-ov-layer="2"]');
    assert.equal(page.url(),london);
    await click('.ow-bar a');
    await page.waitForSelector('.ow-attend');
    assert.equal(await get('.ow-attend output').textContent(),'1 / 2');
    assert.match(page.url(),/~[0-9a-f]{16}$/);
    await click('[data-ow=share]');
    assert.equal(await page.evaluate(()=>window.shared.url),london);
    await click('[data-ov-layer="1"]');
    await page.waitForSelector('#ov-agenda');
    assert.equal(await get('#ov-event-city').inputValue(),'London');
    await click('[data-ov-layer="2"]');
    await page.waitForSelector('.ow');
    assert.deepEqual(errors,[]);
    console.log('PASS · walk builder, reload, invite and RSVP, invalid hash, event and work entry, axe, '+samples+' layouts');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
