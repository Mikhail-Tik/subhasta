'use strict';
// Confirm the map proposes documented buildings only, across the full auction set.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const {ON_VIEW}=require('./check_onview');
async function run(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const base='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
  const shots=process.env.OV_SHOTS,errors=[];
  if(shots)fs.mkdirSync(shots,{recursive:true});
  try{
    const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
    await page.addInitScript(()=>{
      localStorage.setItem('subhasta.seen','true');
      Object.defineProperty(navigator,'share',{value:async data=>{window.latest=data;}});
    });
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url);});
    const get=s=>page.locator(s);
    page.setDefaultTimeout(12000);
    const open=async id=>{
      await page.goto(base+id);
      await page.waitForSelector('.ow-origins a[href$="~'+id+'"]',{state:'attached'});
    };
    const register=fs.readFileSync(require('node:path').join(__dirname,'../audit/on-view/evidence/sale-results.csv'),'utf8').trim().split(/\r?\n/).slice(1);
    const prices=new Map(register.map(line=>{const [id,,, ...url]=line.split(',');return [id,url.join(',')];}));
    let shown=0,sold=0,themes=0;
    for(const w of ON_VIEW){
      await open(w.id);
      const source=await get('.ov-docs section').first().locator('a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')));
      assert(source.includes(prices.get(w.id)),w.id+' result');
      assert(source.includes(w.sale.url),w.id+' main source');
      if(w.sale.extraUrl)assert(source.includes(w.sale.extraUrl),w.id+' additional document');
      if(w.sale.house==='Sotheby’s'){
        assert.match(source[0],/\/en\/(buy\/auction|auctions)\//);
        assert.equal(source[1],prices.get(w.id));
        if(w.sale.previousLot)assert.equal(source[2],w.sale.extraUrl);
      }
      const origins=get('.ow-origins');
      const addresses=await origins.locator('[data-start-kind]').evaluateAll(rows=>rows.map(el=>[
        el.dataset.startKind,el.querySelector('.ov-walk-link').hash,el.querySelector('small a').href
      ]));
      const expected=[];
      for(const kind of ['show','sale']){
        const d=w[kind];
        if(d?.venueId)expected.push([kind,'#onview/plan/'+d.venueId+'~'+w.id,d.venueUrl]);
      }
      assert.deepEqual(addresses,expected,w.id);
      if(w.show?.venueId)shown++;
      if(w.sale.venueId)sold++;
      if(!expected.length){
        themes++;
        assert.equal(await origins.locator('.ov-walk-link:visible').count(),0);
        assert(await origins.locator('.ow-themed summary').first().isVisible());
      }
      assert(await origins.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
    }
    assert.deepEqual([shown,sold,themes],[10,37,43]);
    for(const lang of ['ru','en']){
      if(await page.getAttribute('html','lang')!==lang)await page.click('#langBtn');
      await open('warhol-flowers');
      assert.match(await get('.ov-object .ov-credit a').getAttribute('href'),/EveningSale-EN.pdf#page=108$/);
      const docs=get('.ov-docs section').first();
      assert.match(await docs.locator('a').nth(1).getAttribute('href'),/09122024.pdf#page=3$/);
      await open('canaletto-salute');
      assert.match(await docs.locator('a').nth(2).innerText(),/2020.*64/);
      assert(await docs.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
      if(shots)await docs.screenshot({path:shots+'/canaletto-'+lang+'.jpg',quality:92});
      for(const [kind,city] of [['show','Paris'],['sale','New York']]){
        await open('hockney-pool');
        if(shots&&kind==='show')await get('.ow-origins').screenshot({path:shots+'/starts-'+lang+'.jpg',quality:92});
        await page.click('[data-start-kind='+kind+'] .ov-walk-link');
        await page.waitForSelector('.ow-subject');
        assert.equal(await get('#ow-city').inputValue(),city);
        const year=kind==='sale'?'2018':'2025';
        assert((await get('.ow-subject').innerText()).includes(year));
        await page.click('[data-ow=share]');
        await page.waitForFunction(year=>window.latest?.text.includes(year),year);
        await page.click('.ol-enter');
        await page.waitForSelector('.ol-lot');
        assert((await get('.ol-lot').innerText()).includes(year));
        assert.equal(await get('.ol-lot a[href^="https://"]').getAttribute('href'),ON_VIEW.find(w=>w.id==='hockney-pool')[kind].url);
      }
      await open('carrington-dagobert');
      await page.click('.ow-themed>summary');
      const chosen=get('.ow-themed details').filter({has:get('a[href*="/volkhonka~"]')});
      await chosen.locator('summary').click();
      await chosen.locator('a[href*="/volkhonka~"]').click();
      await page.waitForSelector('.ow-subject a[href="#onview/carrington-dagobert"]');
      assert.equal(await get('#ow-city').inputValue(),'Moscow');
      await open('monet-parlement');
      assert.equal(await get('.ow-origins [data-start-kind=show]').count(),0);
      assert.equal(await get('.ow-origins .ov-walk-link').getAttribute('href'),'#onview/plan/new-york-christies~monet-parlement');
    }
    for(const id of ['~','new-york-christies~','~hockney-pool','bogus~hockney-pool','new-york-christies~invalid','paris-fondation-louis-vuitton~met-2023-cypresses',
      'msk-mamm~hockney-pool','paris-fondation-louis-vuitton~hockney-pool~wrong','new-york-christies~hockney-pool/junk']){
      await page.goto(base+'plan/'+id);
      await page.waitForSelector('.ow [role=alert]');
      assert.equal(await get('.ow-subject').count(),0);
    }
    await page.goto(base+'join/msk-pushkin-gallery.msk-pushkin-museum~art~4~~pushkin-food/junk');
    await page.waitForSelector('.ow [role=alert]');
    assert.equal(await get('.ow-subject').count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS · 85 lots, 10 display venues, 37 auction addresses, 43 themed selectors, two invitations and HUDs per language, 10 invalid starts');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());

