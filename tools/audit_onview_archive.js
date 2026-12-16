'use strict';
// Historical loans are city-level documents. They never become street pins.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {server}=require('./audit_onview');
const {OV_ARCHIVE_LOANS:loans,OV_COLLECTION:works}=require('./check_onview');
async function audit(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const root='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const out=process.env.OV_SHOTS,errors=[];
  if(out)fs.mkdirSync(out,{recursive:true});
  try{
    const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.addInitScript(()=>{localStorage.setItem('subhasta.seen','true');localStorage.setItem('subhasta.lang','ru');});
    await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    const get=s=>p.locator(s),click=s=>get(s).first().click();
    const ids=new Set(loans.flatMap(e=>Object.keys(e.numbers)));
    const first='met-437826';
    await p.goto(root+first);
    await p.waitForSelector('html[lang=ru] .ov-archive-stop');
    let count=0;
    for(const lang of ['ru','en']){
      if((await p.getAttribute('html','lang'))!==lang)await click('#langBtn');
      await p.waitForSelector('html[lang='+lang+'] .ov-archive-stop');
      for(const id of ids){
        const w=works.find(w=>w.id===id);
        const records=loans.filter(e=>Object.hasOwn(e.numbers,id));
        await p.goto(root+id);
        await p.waitForFunction(src=>document.querySelector('.ov-archive-stop [href]')?.getAttribute('href')===src,w.collection.url);
        assert.equal(await get('.ov-archive-stop').count(),records.length);
        assert.equal(await get('.ov-archive-stop .ov-walk-link,.ov-archive-stop .ov-address').count(),0);
        for(const e of records){
          const stop=get('[data-archive-id="'+e.id+'"]');
          assert.equal(await stop.locator('strong').innerText(),e.title[Number(lang==='en')]);
          assert.equal(await stop.locator('a').first().getAttribute('href'),w.collection.url);
          assert.equal(await stop.locator('details a').count(),Object.keys(e.numbers).length-1);
          assert.equal(await stop.locator('a[href="#onview/'+id+'"]').count(),0);
          assert((await stop.innerText()).includes(' '+e.numbers[id]));
          assert(await stop.evaluate(node=>node.scrollWidth<=node.clientWidth+1));
          count++;
        }
      }
      await p.goto(root+first);
      await p.waitForSelector('[data-archive-id="met-hermitage-1975"]');
      for(const width of [320,390,834,1440]){
        await p.setViewportSize({width,height:900});
        for(const [slug,name] of [['hermitage',/Ленинград|Leningrad/],['pushkin',/Москва|Moscow/]]){
          const selector='[data-ov-archive="met-'+slug+'-1975"]';
          await click(selector);
          assert.match(await get('.ov-mini p').textContent(),name);
          assert.equal(await get('.ov-mini .ov-map').getAttribute('data-destination'),'');
          assert.equal(await get('[data-ov-archive][aria-pressed=true]').count(),1);
          assert.equal(await get(selector).getAttribute('aria-pressed'),'true');
        }
        await click('[data-ov-event=source]');
        assert.equal(await get('[data-ov-archive][aria-pressed=true]').count(),0);
        assert(await get('.ov-history').evaluate(node=>node.scrollWidth<=node.clientWidth+1));
        if(out&&width===834)await get('.ov-history').screenshot({path:out+'/loans-'+lang+'.jpg',quality:93});
      }
      const neighbours='[data-archive-id="met-hermitage-1975"] details';
      await click(neighbours+' summary');
      const next=get(neighbours+' a').first(),dest=await next.getAttribute('href');
      await next.click();
      await p.waitForURL(root+dest.split('/').pop());
      await p.waitForSelector('.ov-archive-stop');
    }
    assert.equal(count,2*loans.reduce((sum,e)=>sum+Object.keys(e.numbers).length,0));
    await p.goto(root+'met-437900');
    for(const lang of ['ru','en']){
      if((await p.getAttribute('html','lang'))!==lang)await click('#langBtn');
      await p.waitForSelector('html[lang='+lang+'] [data-ov-archive="met-royal-academy-citizens-2007"]');
      for(const width of [390,1440]){
        await p.setViewportSize({width,height:900});
        for(const [slug,name] of [
          ['tokyo-national-treasures-1972',/Токио|Tokyo/],['grand-palais-portraits-2006',/Париж|Paris/],
          ['royal-academy-citizens-2007',/Лондон|London/],['tokyo-nact-european-2022',/Токио|Tokyo/]
        ]){
          const selector='[data-ov-archive="met-'+slug+'"]';
          await click(selector);
          assert.match(await get('.ov-mini p').textContent(),name);
          assert.equal(await get('.ov-mini .ov-map').getAttribute('data-destination'),'');
          assert.equal(await get('[data-ov-archive][aria-pressed=true]').count(),1);
          assert.equal(await get(selector).getAttribute('aria-pressed'),'true');
        }
        assert(await get('.ov-history').evaluate(node=>node.scrollWidth<=node.clientWidth+1));
        if(out&&width===390)await get('.ov-history').screenshot({path:out+'/world-'+lang+'.jpg',quality:93});
      }
    }
    // The same multilingual index must work across language changes. This
    // portrait travelled to three cities, none of them Moscow or Leningrad.
    await p.goto(root.slice(0,-1));
    await p.waitForSelector('#ov-list .ov-row');
    for(const lang of ['ru','en']){
      if(!(await p.getAttribute('html','lang')).startsWith(lang))await click('#langBtn');
      await p.waitForSelector('html[lang|='+lang+'] #ov-q');
      for(const [q,match] of [['Москва',false],['Leningrad',false],['Париж',true],['London',true],['Tokyo',true],['Токио',true]]){
        await get('#ov-q').fill(q);
        assert.equal(await get('#ov-list #ov-met-437900').count(),Number(match),lang+' '+q);
      }
      await get('#ov-q').fill('Ленинград');
      assert.equal(await get('#ov-list #ov-met-437971').count(),1);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS ·',count,'archival stops in RU/EN, evidence, city focus, neighbouring works and return to collection');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
