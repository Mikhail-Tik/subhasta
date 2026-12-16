'use strict';
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const assert=require('node:assert/strict');
const fs=require('node:fs');
async function audit(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const errors=[],dir=process.env.OV_SHOTS;
  if(dir)fs.mkdirSync(dir,{recursive:true});
  const base='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
  try{
    const page=await browser.newPage({colorScheme:'light',reducedMotion:'reduce'});
    page.setDefaultTimeout(10000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    const get=selector=>page.locator(selector);
    const link='connections/igor-stravinsky/ivan-bilibin';
    await page.goto(base+'people/igor-stravinsky');
    await page.click('.on-path-open');
    await page.waitForSelector('.on-docs');
    assert(page.url().includes(link));
    assert.equal(await get('.on-tabs a').count(),3);
    const ids=['ru-roerich-kiss','ru-kustodiev-roerich','ru-kustodiev-bilibin'];
    for(const [i,id] of ids.entries()){
      await page.click('.on-tabs [data-on-index="'+i+'"]');
      assert(page.url().endsWith(link+'/'+(i+1)));
      assert.equal(await get('.on-proof h2 a').getAttribute('href'),'#onview/'+id);
      assert.equal(await get('.on-docs h3 a[href$="/'+id+'"]').count(),2);
      assert.equal(await get('.on-docs section>a[href^="https://"]').count(),2);
    }
    await page.reload();
    await page.waitForSelector('.on-tabs [aria-current=step]');
    assert.equal(await get('.on-tabs [aria-current=step]').getAttribute('data-on-index'),'2');
    await page.click('.on-flip');
    await page.waitForSelector('#on-first option[value=ivan-bilibin]',{state:'attached'});
    await page.waitForFunction(()=>document.querySelector('#on-first')?.value==='ivan-bilibin');
    assert.equal(await get('.on-proof h2 a').getAttribute('href'),'#onview/'+ids[2]);
    await get('#on-last').selectOption('leo-tolstoy');
    await page.waitForFunction(()=>document.querySelector('#on-last')?.value==='leo-tolstoy');
    // Kustodiev's work on Repin's Council now connects the two in one step.
    const pathToTolstoy=['ru-kustodiev-bilibin','ru-repin-council','ru-repin-tolstoy-barefoot'];
    assert.equal(await get('.on-tabs a').count(),pathToTolstoy.length);
    assert.deepEqual(await get('.on-names a').evaluateAll(links=>links.map(a=>a.hash.split('/')[2])),
      ['ivan-bilibin','boris-kustodiev','ilya-repin','leo-tolstoy']);
    for(const [index,work] of pathToTolstoy.entries()){
      await get('.on-tabs a').nth(index).click();
      await page.waitForSelector('.on-proof h2 a[href="#onview/'+work+'"]');
    }
    await page.goto(base+'connections/vsevolod-meyerhold/natalia-nordman/1');
    await page.waitForSelector('.on-credit');
    for(const index of ['0','1']){
      await page.click('.on-tabs [data-on-index="'+index+'"]');
      await page.click('.on-credit summary');
      assert.match(await get('.on-credit p').innerText(),/1920/);
      assert.equal(await get('.on-docs a[href*="people/aa-korovin/"]').count(),1);
    }
    if(dir){
      await page.setViewportSize({width:1440,height:1800});
      await get('.on-path').screenshot({path:dir+'/korovin.jpg',quality:93});
    }
    await page.goto(base+'connections/el-greco/claude-monet/1');
    await page.waitForSelector('.on-docs a[href*="people/louisine-havemeyer/"]');
    await page.click('.on-credit summary');
    assert.match(await get('.on-credit p').innerText(),/1929/);
    if(dir)await get('.on-path').screenshot({path:dir+'/bequest.jpg',quality:93});
    await page.goto(base+link+'/2');
    await page.waitForSelector('.on-docs');
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    let views=0;
    for(const lang of ['ru','en']){
      if(await page.getAttribute('html','lang')!==lang)await page.click('#langBtn');
      await page.waitForSelector('html[lang='+lang+'] .on-docs');
      for(const theme of ['dark','light']){
        if((await page.getAttribute('html','data-theme')||'light')!==theme)await page.click('#themeBtn');
        for(const [width,height] of [[1920,1080],[1440,900],[834,1112],[390,844],[320,720]]){
          await page.setViewportSize({width,height});
          await page.evaluate(()=>document.fonts.ready);
          const fit=await page.evaluate(()=>[...document.querySelectorAll('.on-path,.on-tabs,.on-docs,.on-proof,.on-docs section,.on-endpoints')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.className));
          assert.deepEqual(fit,[],[lang,theme,width].join('/'));
          assert.equal(await get('.on-proof h2 a').getAttribute('href'),'#onview/'+ids[1]);
          const issues=await page.evaluate(async()=>(await axe.run({include:['.on-path']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes[0]?.target]));
          assert.deepEqual(issues,[]);
          if(dir&&[390,1440].includes(width)){
            await page.evaluate(()=>window.scrollTo(0,0));
            await page.setViewportSize({width,height:2600});
            await get('.on-path').screenshot({path:dir+'/'+[lang,theme,width].join('-')+'.jpg',quality:92});
          }
          views++;
        }
      }
    }
    await page.setViewportSize({width:320,height:720});
    await page.goto(base+'connections/johann-wolfgang-von-goethe/vasily-rozanov');
    await page.waitForSelector('.on-tabs [aria-current]');
    assert((await get('.on-tabs a').count())>=2);
    await get('.on-tabs a').first().focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.onIndex),'1');
    const failures=await page.evaluate(async()=>{
      const bad=[];
      for(const el of document.querySelectorAll('.on-tabs a')){
        el.click();
        await Promise.all([...document.querySelectorAll('.on-docs img')].map(img=>img.decode()));
        for(const item of document.querySelectorAll('.on-path,.on-docs,.on-actions,.on-tabs a,.on-docs section')){
          if(item.scrollWidth>item.clientWidth+2)bad.push([item.className,item.textContent.slice(0,25)]);
        }
      }
      return bad;
    });
    assert.deepEqual(failures,[]);
    const {OV_PEOPLE,OV_COLLECTION,ovConnection}=require('./check_onview');
    const works=new Map(OV_COLLECTION.map(w=>[w.id,w]));
    let pairs=0,proofs=0;
    for(const left of OV_PEOPLE)for(const right of OV_PEOPLE){
      if(left.id>=right.id)continue;
      const ids=left.links.map(e=>e.workId).filter(id=>right.links.some(e=>e.workId===id));
      if(ids.length<2)continue;
      const [{workId}]=ovConnection(left.id,right.id);
      const other=ids.filter(id=>id!==workId).sort();
      await page.goto(base+'connections/'+left.id+'/'+right.id);
      await page.waitForFunction(([a,b])=>document.querySelector('#on-first')?.value===a&&document.querySelector('#on-last')?.value===b,[left.id,right.id]);
      assert.equal(await get('.on-proof h2 a').getAttribute('href'),'#onview/'+workId);
      await get('.on-more summary').click();
      const docs=await get('[data-on-other]').evaluateAll(nodes=>nodes.map(li=>({
        id:li.dataset.onOther,url:li.querySelector('a[href^="https://"]').getAttribute('href'),
        roles:[...li.querySelectorAll('a[href^="#onview/people/"]')].map(a=>a.getAttribute('href')),
        fit:li.scrollWidth<=li.clientWidth+2
      })));
      assert.deepEqual(docs,other.map(id=>({id,url:works.get(id).collection.url,
        roles:[left,right].map(p=>'#onview/people/'+p.id+'/'+id),fit:true})));
      proofs+=docs.length;pairs++;
    }
    assert(pairs>=31&&proofs>=41);
    for(const lang of ['en','ru']){
      await page.goto(base+'connections/konstantin-korovin/feodor-chaliapin');
      await page.waitForSelector('.on-proof h2 a[href$="/ru-korovin-chaliapin"]');
      if(await page.getAttribute('html','lang')!==lang)await page.click('#langBtn');
      await page.waitForSelector('html[lang='+lang+'] .on-more');
      await page.setViewportSize({width:lang==='ru'?390:1440,height:1100});
      await get('.on-more summary').focus();
      await page.keyboard.press('Enter');
      await page.waitForSelector('.on-more[open]');
      assert.match(await get('.on-more li').innerText(),/9104/);
      assert.match(await get('.on-more li').innerText(),/65 × 46[,.]1/);
      const issues=await page.evaluate(async()=>(await axe.run({include:['.on-more']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id));
      assert.deepEqual(issues,[]);
      await get('.on-same-scale').scrollIntoViewIfNeeded();
      assert(await get('.on-same-scale').evaluate(a=>{
        const b=a.getBoundingClientRect();
        return a.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
      }));
      if(dir){
        await page.setViewportSize({width:lang==='ru'?390:1440,height:2800});
        await page.evaluate(()=>window.scrollTo(0,0));
        await get('.on-steps').screenshot({path:dir+'/chaliapin-'+lang+'.jpg',quality:92});
      }
      await get('.on-same-scale').click();
      await page.waitForSelector('.oc-pair');
      assert.match(await get('.oc-pair section').first().innerText(),/Ж-4332/);
      assert.match(await get('.oc-pair section').last().innerText(),/9104/);
      await page.goBack();
      await page.waitForSelector('.on-more[open] .on-same-scale:focus');
      assert.equal(await get('.on-tabs a[aria-current=step]').getAttribute('data-on-index'),'0');
      assert.equal(await page.evaluate(()=>history.state?.ovProof),undefined);
      await page.keyboard.press('Enter');
      await page.waitForSelector('.oc-pair');
      await page.goto(base+'connections/konstantin-korovin/feodor-chaliapin/1');
      await page.waitForSelector('.on-more:not([open])');
      await get('.on-more summary').click();
      const doc=get('.on-more a[href*="/people/"]').last();
      const href=await doc.getAttribute('href');
      await doc.click();
      await page.waitForSelector('.op-display');
      await page.goBack();
      await page.waitForSelector('.on-more[open] a:focus');
      assert.equal(await get('.on-more a:focus').getAttribute('href'),href);
      await page.goto(base+link+'/1');
      await page.waitForSelector('.on-proof h2 a[href$="/ru-roerich-kiss"]');
      await get('.on-more summary').click();
      await get('.on-same-scale').first().click();
      await page.waitForSelector('.oc-pair');
      await page.goBack();
      await page.waitForSelector('.on-more[open] .on-same-scale:focus');
      await page.click('.on-tabs [data-on-index="1"]');
      await page.click('.on-tabs [data-on-index="0"]');
      await page.waitForSelector('.on-more:not([open])');
    }
    console.log('PASS ·',pairs,'pairs and',proofs,'additional joint records, source URLs, keyboard and comparison');
    assert.deepEqual(errors,[]);
    console.log('PASS ·',views,'connection layouts, documents, step selection, reverse, reload, former owners, bequests and axe');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
