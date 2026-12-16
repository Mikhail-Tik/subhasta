'use strict';
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const assert=require('node:assert/strict'),fs=require('node:fs');
async function audit(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const origin='http://127.0.0.1:'+server.address().port;
  const base=origin+'/index.html#onview/',prefix='kzn-hermitage.kzn-annunciation~history~4~2026-12-21T';
  const code=time=>prefix+time+'~kzn-nicholas~p1:kzn-meeting-place';
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const dir=process.env.OV_SHOTS,errors=[];
  if(dir)fs.mkdirSync(dir,{recursive:true});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},colorScheme:'light',reducedMotion:'reduce'});
    await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.fulfill({status:204}));
    p.setDefaultTimeout(7000);
    p.setDefaultNavigationTimeout(30000);
    p.on('pageerror',e=>{errors.push(e.stack);console.error(e.message);});
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url);});
    await p.clock.setFixedTime(new Date('2026-12-15T08:00:00Z'));
    await p.addInitScript(()=>{
      localStorage.setItem('subhasta.seen','true');window.sent=0;
      Object.defineProperty(navigator,'share',{value:async()=>{window.sent++;}});
    });
    const get=s=>p.locator(s),click=s=>get(s).first().click();
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('subhasta.ov.walks.v1')).sort().map(k=>[k,localStorage[k]])));
    const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const summary='.ow-other-day summary',alt='#ow-other-day',dialog='.ow-change[open]';
    for(const [lang,width,height,theme,time,day] of [
      ['ru',390,844,'light','17:59','25'],['en',320,568,'dark','12:00','22'],
      ['ru',1440,960,'dark','12:00','22'],['en',768,1024,'light','17:59','25']]){
      await p.setViewportSize({width,height});
      const url=base+'walk/'+code(time),when='2026-12-'+day+'T'+time;
      await p.goto(url);
      await p.waitForSelector('#ow-when');
      if(await p.getAttribute('html','lang')!==lang)await click('#langBtn');
      await p.waitForSelector('html[lang='+lang+'] '+summary);
      if(await p.evaluate(()=>document.documentElement.dataset.theme||'light')!==theme)await click('#themeBtn');
      assert.equal(await get(summary+' time').getAttribute('datetime'),when);
      if(await get('.ow-attend output').textContent()==='1 / 4'){
        await click('[data-ow=save]');
        await click('[data-ow=plus]');
        await click('.ow-host-leads summary');
        await get('[data-ow-led="1"]').check();
      }
      assert.equal(await get('.ow-attend output').textContent(),'2 / 4');
      const original=await storage();
      await get(summary).press('Enter');
      await p.waitForSelector(alt);
      assert.deepEqual(await get('.ow-other-day>div time').allTextContents(),[time,time==='12:00'?'12:03':'18:02']);
      assert.equal(await get('.ow-other-day>div a[href^="https://"]').count(),4);
      assert.equal(await get('[data-arrival=venue-closed]').count(),2);
      await fits();
      if(dir){
        await get(summary).evaluate(node=>window.scrollBy(0,node.getBoundingClientRect().top-100));
        await p.screenshot({path:dir+'/'+lang+'-'+width+'.jpg',quality:93});
      }
      await get(alt).press('Enter');
      await p.waitForSelector(dialog);
      assert((await get(dialog).innerText()).includes('2 / 4'));
      assert(await get(dialog).evaluate(d=>d.clientWidth>=d.scrollWidth-1&&d.getBoundingClientRect().bottom<=innerHeight+1));
      if(dir&&width===390)await p.screenshot({path:dir+'/compare-ru.jpg',quality:93});
      await p.keyboard.press('Escape');
      await p.waitForSelector(dialog,{state:'detached'});
      assert(await get(alt).evaluate(b=>document.activeElement===b));
      assert.equal(p.url(),url);
      assert.deepEqual(await storage(),original);
      await click(alt);await click('[data-fork]');
      await p.waitForFunction(when=>document.querySelector('#ow-when')?.value===when,when);
      assert.match(p.url(),new RegExp('~'+when+'~kzn-nicholas~[a-f0-9]{16}~p1:kzn-meeting-place$'));
      assert.equal(await get('.ow-attend output').textContent(),'1 / 4');
      assert.equal(await get('[data-ow-led]:checked').count(),0);
      assert.equal(await get('[data-arrival=within-hours]').count(),2);
      assert.deepEqual(await storage(),original);
      assert.equal(await get(summary).count(),0);
      await p.goBack();
      await p.waitForSelector(summary);
      assert.equal(p.url(),url);assert.equal(await get('.ow-attend output').textContent(),'2 / 4');
      assert.equal(await get('[data-ow-led="1"]').isChecked(),true);
      await p.goto(base+'join/'+code(time));await p.waitForSelector('.ow-offer');
      assert.equal(await get(summary).count(),0);
      assert.equal(await get('[data-arrival=venue-closed]').count(),2);
      assert.equal(await p.evaluate(()=>window.sent),0);
      console.log(lang,width,theme,time,when,'cancel, fork, old group, guest OK');
    }
    await p.goto(base+'walk/'+code('20:01'));
    await p.waitForSelector('#ow-when');
    assert.equal(await get(summary).count(),0);
    await p.goto(base+'walk/'+code('12:00'));await p.waitForSelector(summary);
    await click('[data-ow=fresh]');await p.waitForSelector('#ow-round');
    assert.equal(await get(summary).count(),0);
    assert.deepEqual(errors,[]);
    console.log('No suggestion beyond hours, during a private round or during a guest visit. No console errors.');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
