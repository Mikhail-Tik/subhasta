'use strict';
// Keep the translation request pending to reproduce early keyboard, pointer
// and search input. Never change the user's locale or the served HTML.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {server}=require('./audit_onview');
const {OV_COLLECTION,ON_VIEW}=require('./check_onview');
async function audit(){
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const origin='http://127.0.0.1:'+server.address().port;
  const b=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const errors=[],total=ON_VIEW.length+OV_COLLECTION.length;
  try{
    const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'ru-RU',reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await p.addInitScript(()=>{
      const mode=new URL(location.href).searchParams.get('mode');
      localStorage.setItem('subhasta.seen','true');
      localStorage.setItem('subhasta.lang',mode==='en'?'en':'ru');
      if(mode==='fallback')window.IntersectionObserver=undefined;
    });
    let hold=null,fail=false,releases=0;
    await p.route('**/i18n/ru.json*',async route=>{
      const bad=fail;
      if(hold)await hold;
      releases++;
      if(bad)return route.fulfill({contentType:'application/json',body:'null'});
      await route.continue();
    });
    const rows=p.locator('#ov-list .ov-row');
    for(const mode of ['en','normal','search','pilot','key','scroll','link','timeout','fail','fallback']){
      fail=mode==='fail';
      let release;
      if(!['normal','en','fail'].includes(mode))hold=new Promise(done=>{release=done;});
      await p.goto(origin+'/index.html?mode='+mode+'#onview',{waitUntil:'domcontentloaded'});
      await p.waitForSelector('#ov-q',{state:'attached'});
      let count=total;
      if(hold){
        if(mode==='search'){
          await p.fill('#ov-q','моне');
          count=await rows.count();
          assert(count>0&&count<total);
        }
        if(mode==='pilot'){
          await p.locator('[data-ov-filter=pilot]').evaluate(el=>el.click());
          count=10;
          assert.equal(await rows.count(),count);
        }
        if(mode==='key')await p.keyboard.press('Tab');
        if(mode==='scroll')await p.locator('#ov-list').evaluate(el=>el.scrollIntoView());
        if(mode==='link')await p.locator('#ov-feature a[href="#onview/hockney-pool"]').evaluate(el=>el.click());
        if(['key','scroll','timeout','fallback'].includes(mode)){
          await rows.first().waitFor({state:'attached'});
          assert.equal(await rows.count(),total);
        }
        release();hold=null;
      }
      const lang=fail||mode==='en'?'en':'ru';
      await p.waitForSelector('html[lang|='+lang+'] '+(mode==='link'?'#ov-record':'#ov-list .ov-row'),{state:'attached'});
      assert.equal(await rows.count(),mode==='link'?0:count,mode);
      assert.equal(await p.locator('#ov-list[aria-busy]').count(),0);
      if(mode==='link')assert(p.url().endsWith('#onview/hockney-pool'));
      if(mode==='search'){
        assert.equal(await p.inputValue('#ov-q'),'моне');
        const subset=await rows.allTextContents();
        for(const locale of ['en','ru']){
          await p.click('#langBtn');
          await p.waitForSelector('html[lang|='+locale+'] #ov-list .ov-row',{state:'attached'});
          assert.equal(await rows.count(),count);
        }
        assert.deepEqual(await rows.allTextContents(),subset);
      }
    }
    assert(releases>=9);
    // A quick second keypress can fall between the RU observer callback
    // and its next frame. Switch in that exact window on a real walk.
    await p.goto(origin+'/index.html?mode=quick#onview/plan/volkhonka');
    await p.waitForSelector('html[lang=ru] #ow-size');
    for(let i=0;i<3;i++){
      for(const lang of ['en','ru']){
        const actual=await p.evaluate(async()=>{
          const button=document.getElementById('langBtn');
          document.getElementById('ow-size').setAttribute('title','Group size');
          await Promise.resolve();
          button.click();
          await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
          return document.documentElement.lang;
        });
        assert.equal(actual,lang);
        assert.equal(await p.locator('#ow-size').count(),1);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS ·',total,'rows, 10 initial loading scenarios, search, early input, fallback and delayed translation');
  }finally{await b.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
