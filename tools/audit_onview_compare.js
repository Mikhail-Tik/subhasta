'use strict';
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const fs=require('node:fs');
const assert=require('node:assert/strict');

async function compare(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const errors=[],dir=process.env.OV_SHOTS;
  if(dir)fs.mkdirSync(dir,{recursive:true});
  try{
    const page=await browser.newPage({reducedMotion:'reduce',colorScheme:'light'});
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(9000);
    page.setDefaultNavigationTimeout(30000);
    await page.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    const url='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
    const base='ru-repin-storm-volga-1873',other='ru-repin-storm-volga-reworked';
    await page.goto(url+base);
    await page.click('.oc-entry');
    await page.waitForSelector('.oc-stage');
    assert(page.url().endsWith('compare/'+base+'/'+other));
    await page.reload();
    await page.waitForSelector('.oc-stage');
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    let layouts=0;
    for(const lang of ['en','ru']){
      if(lang==='ru'){await page.click('#langBtn');await page.waitForSelector('html[lang=ru] .oc-stage');}
      for(const theme of ['light','dark']){
        if(await page.evaluate(()=>document.documentElement.dataset.theme||'light')!==theme)await page.click('#themeBtn');
        for(const [width,height] of [[1920,1080],[1440,900],[834,1112],[390,844]]){
          await page.setViewportSize({width,height});
          for(const mode of [0,1]){
            await page.click('[data-oc-mode="'+mode+'"]');
            const check=await page.evaluate(async overlay=>{
              window.scrollTo(0,0);
              await document.fonts.ready;
              const boxes=[...document.querySelectorAll('[data-oc-size]')].map(el=>el.querySelector('rect').getBoundingClientRect());
              const [a,b]=boxes;
              const issues=[];
              if(document.documentElement.scrollWidth>innerWidth+1)issues.push('overflow');
              if(Math.abs(a.bottom-b.bottom)>.1)issues.push('baseline');
              const ratios=[a.width/55,b.width/102.4,a.height/38,b.height/55.3];
              if(Math.max(...ratios)-Math.min(...ratios)>.001)issues.push('scale');
              if(overlay?Math.abs((a.x+a.right)-(b.x+b.right))>.2:a.right>=b.left)issues.push('placement');
              for(const el of document.querySelectorAll('.oc-stage text')){
                const r=el.getBoundingClientRect(),s=document.querySelector('.oc-stage').getBoundingClientRect();
                if(r.left<s.left||r.right>s.right||r.bottom>s.bottom||r.top<s.top)issues.push(el.innerHTML);
              }
              return issues;
            },mode);
            const key=[lang,theme,width,mode].join('-');
            if(check.length)errors.push([key,check]);
            if(dir)await page.screenshot({path:dir+'/'+key+'.jpg',quality:87,fullPage:true});
            layouts++;
          }
        }
        const faults=await page.evaluate(async()=>(await axe.run({include:['.oc']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes[0].target]));
        if(faults.length)errors.push(faults);
      }
    }
    const next=(await page.locator('#oc-other').selectOption({index:1}))[0];
    await page.waitForFunction(id=>document.querySelector('.oc-pair section:nth-child(2) h2 a')?.hash.endsWith('/'+id),next);
    await page.goBack();
    await page.waitForFunction(id=>document.querySelector('#oc-other')?.value===id,other);
    assert.equal(await page.locator('.oc-pair a[href^="https://"]').count(),2);
    const {OV_EVENTS}=require('./check_onview');
    for(const event of OV_EVENTS.filter(e=>e.scalePair)){
      await page.goto(url+'events/'+event.id);
      await page.click('#ov-feature .ov-pair-entry');
      await page.waitForSelector('.oc-origin');
      assert(page.url().endsWith('/compare/'+event.scalePair.join('/')));
      assert.equal(await page.locator('.oc-origin a[href^="https://"]').getAttribute('href'),event.url);
      if(event.id==='pushkin-pompadour'){
        assert.match(await page.locator('.oc-pair').innerText(),/Ж-742[\s\S]*Ж-741/);
        await page.click('[data-oc-mode="1"]');
        assert.match(await page.locator('.oc-delta').textContent(),/6 (см|cm)/);
        if(dir){
          await page.setViewportSize({width:1440,height:1900});
          await page.locator('.oc').screenshot({path:dir+'/van-loo.jpg',quality:92});
        }
      }
      if(event.id==='rm-roerich-2020'){
        assert.equal(await page.locator('.oc-pair a[href*="/vtours/roerich/items/zh-"]').count(),2);
        assert.match(await page.locator('.oc-pair').innerText(),/Ж-1979[\s\S]*Ж-1982/);
        await page.click('[data-oc-mode="1"]');
        assert.match(await page.locator('.oc-delta').textContent(),/0 (см|cm).*0 (см|cm)/);
        if(dir){
          await page.setViewportSize({width:1440,height:2200});
          await page.locator('.oc').screenshot({path:dir+'/roerich.jpg',quality:90});
        }
      }
      if(dir&&event.id==='rm-2025-our-avant-garde'){
        await page.setViewportSize({width:1440,height:950});
        await page.locator('.oc').screenshot({path:dir+'/avant-garde.jpg',quality:90});
      }
      await page.click('.oc-origin a[href^="#onview/"]');
      await page.waitForSelector('#ov-feature .ov-pair-entry');
      assert(page.url().endsWith('/events/'+event.id));
    }
    for(const lang of ['ru','en']){
      if(await page.getAttribute('html','lang')!==lang)await page.click('#langBtn');
      await page.setViewportSize({width:lang==='ru'?1440:390,height:lang==='ru'?1600:844});
      await page.goto(url+'ru-bryullov-pompeii-study');
      await page.click('.oc-entry');
      await page.waitForSelector('.oc-game');
      assert(page.url().endsWith('/compare/ru-bryullov-pompeii-study/ru-bryullov-pompeii'));
      assert.match(await page.locator('.oc-pair').innerText(),/11015[\s\S]*Ж-5084/);
      await page.click('.oc-game summary');
      await page.click('[data-oc-guess]:not([data-oc-guess="8"])');
      const status=page.locator('.oc-game [role=status]');
      assert.match(await status.innerText(),/Проверим|check/);
      await page.click('[data-oc-guess="8"]');
      assert.match(await status.innerText(),/8 × 76 (см|cm) = 608 .*651 .*43/);
      await page.click('[data-oc-mode="1"]');
      assert.equal(await page.locator('[data-oc-guess="8"]').getAttribute('aria-pressed'),'true');
      assert.equal(await page.locator('.oc-game').evaluate(el=>el.scrollWidth<=el.clientWidth),true);
      if(dir)await page.locator('.oc').screenshot({path:dir+'/pompeii-'+lang+'.jpg',quality:92});
      await page.goto(url+'ru-serov-europa-bronze');
      await page.waitForSelector('.ov-medium');
      assert.equal(await page.locator('.oc-entry').count(),0);
      await page.goto(url+'ru-pushkin-cezanne-peaches-pears');
      await page.waitForSelector('.ov-medium');
      assert.match(await page.locator('#v-onview').textContent(),/Ж-3415[\s\S]*1895/);
      assert(await page.locator('a[href="https://morozov.pushkinmuseum.art/"]').count());
    }
    await page.goto(url+'ru-benois-trianon');
    await page.waitForSelector('.ov-history');
    const dates=await page.locator('.ov-history .ov-stop').allTextContents();
    assert.match(dates[0],/2010/);
    assert(dates.some(v=>v.includes('2020')));
    assert(await page.locator('.ov-history .ov-unknown').count()>=1);
    await page.goto(url+'compare/'+base+'/'+base);
    await page.waitForSelector('.ov-gallery');
    assert.deepEqual(errors,[]);
    console.log('PASS · '+layouts+' scale drawings, ratio, common baseline, selector, history, RU/EN, accessibility');
  }finally{await browser.close();}
}
compare().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
