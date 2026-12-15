'use strict';
const {server}=require('./audit_onview');
const {OV_PEOPLE,OV_COLLECTION}=require('./check_onview');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');

async function audit(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const errors=[],dir=process.env.OV_SHOTS;
  if(dir)fs.mkdirSync(dir,{recursive:true});
  try{
    const url='http://127.0.0.1:'+server.address().port+'/index.html#onview';
    const page=await browser.newPage({reducedMotion:'reduce',colorScheme:'light'});
    page.setDefaultTimeout(12000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    await page.goto(url);
    await page.click('.op-open');
    await page.click('[data-op-work="ru-bryullov-pompeii"]');
    assert.match(page.url(),/nikolai-gogol\/ru-bryullov-pompeii$/);
    await page.reload();
    await page.waitForSelector('[data-op-work="ru-bryullov-pompeii"][aria-pressed=true]');
    await page.click('[data-op-work="ru-bakst-nose"]');
    await page.click('.op-more a[href*="leon-bakst"]');
    await page.waitForFunction(()=>document.querySelector('#op-name')?.value==='leon-bakst');
    await page.click('.op-text h2 a');
    await page.waitForSelector('#ov-record');
    assert.equal(await page.locator('.op-related a[href*="/people/"]').count(),2);
    await page.click('.op-related a[href*="nikolai-gogol"]');
    await page.waitForSelector('#op-name');
    let n=0;
    for(const person of OV_PEOPLE){
      await page.selectOption('#op-name',person.id);
      await page.waitForFunction(name=>document.querySelector('.op h1')?.textContent===name,person.name[1]);
      for(const edge of person.links){
        await page.locator('[data-op-work="'+edge.workId+'"]').evaluate(btn=>btn.click());
        assert.equal(await page.locator('.op-text p').textContent(),edge.relation[1]);
        assert.equal(await page.locator('.op-text > div > a[href^="https"]').getAttribute('href'),edge.url);
        if(OV_COLLECTION.find(w=>w.id===edge.workId).image)await page.locator('.op img').evaluate(img=>img.decode());
        if(edge.contextWorkId){
          const context=OV_COLLECTION.find(w=>w.id===edge.contextWorkId);
          assert.equal(await page.getAttribute('.or-context a','href'),context.collection.url);
        }
        n++;
      }
    }
    await page.goto(url+'/people/igor-stravinsky/ru-roerich-kiss');
    await page.waitForSelector('.op-text a[href*="/vtours/roerich/items/zh-1979/"]');
    for(const id of ['1979','1982'])assert.equal(await page.locator('.op-branches button').filter({hasText:'Ж-'+id}).count(),1);
    if(dir){
      await page.setViewportSize({width:1440,height:1600});
      await page.locator('.op-graph').screenshot({path:dir+'/stravinsky.jpg',quality:90});
    }
    for(const [person,work] of [['nicholas-roerich','ru-kustodiev-roerich'],['boris-kustodiev','ru-kustodiev-bilibin'],['ivan-bilibin','ru-bilibin-ship']]){
      await page.click('.op-more a[href*="/people/'+person+'/"]');
      await page.click('[data-op-work="'+work+'"]');
      assert(page.url().endsWith('/people/'+person+'/'+work));
    }
    await page.goto(url+'/people/evdokia-glebova/ru-filonov-feast');
    await page.waitForSelector('.op-gift');
    assert.match(await page.locator('.op-gift').innerText(),/Glebova.+1977/);
    const many=[...OV_PEOPLE].sort((a,b)=>b.links.length-a.links.length)[0];
    await page.setViewportSize({width:390,height:844});
    await page.goto(url+'/people/'+many.id);
    await page.waitForFunction(name=>document.querySelector('.op h1')?.textContent===name,many.name[1]);
    await page.click('[data-op-step="-1"]');
    assert(page.url().endsWith('/'+many.links.at(-1).workId));
    await page.click('.op-list-link');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.opWork),many.links.at(-1).workId);
    await page.click('[data-op-step="1"]');
    assert(page.url().endsWith('/'+many.links[0].workId));
    await page.reload();
    await page.waitForSelector('.op-focus');
    assert.equal(await page.locator('[data-op-work][aria-pressed=true]').getAttribute('data-op-work'),many.links[0].workId);
    await page.goto(url+'/people/william-shakespeare/met-376854');
    await page.waitForSelector('.op img');
    await page.locator('.op img').evaluate(img=>img.decode());
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    for(const lang of ['en','ru']){
      if(lang==='ru'){await page.click('#langBtn');await page.waitForSelector('html[lang=ru] .op');}
      for(const theme of ['light','dark']){
        if(await page.evaluate(()=>document.documentElement.dataset.theme||'light')!==theme)await page.click('#themeBtn');
        for(const [width,height] of [[1920,1080],[1440,900],[834,1112],[390,844]]){
          await page.setViewportSize({width,height});
          const problems=await page.evaluate(async()=>{
            await document.fonts.ready;
            await document.querySelector('.op img').decode();
            window.scrollTo(0,0);await new Promise(r=>requestAnimationFrame(r));
            const bad=[];
            if(document.documentElement.scrollWidth>innerWidth+1)bad.push('overflow');
            for(const el of document.querySelectorAll('.op,.op button,.op-top,.op-focus,.op-text,.op-graph')){
              if(el.scrollWidth>el.clientWidth+1)bad.push(el.className);
            }
            return bad;
          });
          const key=[lang,theme,width].join('-');
          if(problems.length)errors.push([key,problems]);
          if(dir)await page.screenshot({path:dir+'/'+key+'.jpg',fullPage:true,quality:87});
        }
        const axe=await page.evaluate(async()=>(await window.axe.run({include:['.op']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes[0].target]));
        if(axe.length)errors.push(axe);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · '+n+' documented links, '+OV_PEOPLE.length+' people, route selection, cross-links, 16 layouts, axe');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
