'use strict';
// Run against the built bundle. Intercept every request, including images.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
async function run(){
  const base='https://example.invalid/index.html',root=base+'#onview/';
  const app=fs.readFileSync('docs/index.html','utf8'),ru=fs.readFileSync('docs/i18n/ru.json','utf8');
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const shots=process.env.OV_SHOTS,errors=[];
  if(shots)fs.mkdirSync(shots,{recursive:true});
  try{
    const page=await browser.newPage({reducedMotion:'reduce',serviceWorkers:'block',viewport:{width:390,height:844}});
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>{
      const dest=route.request().url().split('#')[0];
      if(dest===base)return route.fulfill({contentType:'text/html;charset=utf-8',body:app});
      if(dest==='https://example.invalid/i18n/ru.json')return route.fulfill({contentType:'application/json',body:ru});
      return route.fulfill({status:204,body:''});
    });
    await page.addInitScript(()=>{localStorage.setItem('subhasta.seen','true');localStorage.setItem('subhasta.lang','ru');});
    await page.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    const get=s=>page.locator(s),click=s=>get(s).first().click();
    const id='ru-gauguin-great-buddha',src='#onview/'+id;
    const card=get('[data-ol-work="'+id+'"]');
    async function verify(){
      await card.waitFor();
      assert.equal(await get('#ol-back').getAttribute('href'),src);
      assert.equal(await card.getAttribute('data-ol-site'),'both');
      assert.equal(await card.locator('a').first().getAttribute('href'),src);
      assert.match(await card.innerText(),/1899[\s\S]*Ж-3368/);
      assert.equal(await card.locator('a[href^="https:"]').count(),2);
      assert.equal(await get('.ol-facts a[href="#onview/ru-gauguin-fayet-self-portrait"]').count(),0);
      assert(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    }
    for(const lang of ['ru','en']){
      await page.goto(root+id,{waitUntil:'domcontentloaded'});
      await page.waitForSelector('.ov-walk-link');
      if(await get('html').getAttribute('lang')!==lang)await click('#langBtn');
      await page.waitForSelector('html[lang="'+lang+'"] .ov-walk-link');
      await click('.ov-walk-link');
      await page.waitForSelector('.ol-enter');
      const walk=page.url();
      await click('.ol-enter');
      await verify();
      if(shots)await card.screenshot({path:shots+'/field-work-'+lang+'.jpg',quality:92});
      await click('[data-ol-next]');
      await page.waitForSelector('#ol-place [data-venue-id=msk-pushkin-museum]');
      assert.equal(await get('[data-ol-work],#ol-back:visible').count(),0);
      await click('[data-ol-step="-1"]');
      await verify();
      await click('#ol-route a');
      await page.waitForSelector('.ol-enter');
      assert.equal(page.url(),walk);
      await page.goto(walk.replace('/walk/','/join/'));
      await page.waitForSelector('.ow-offer');
      await click('.ol-enter');
      await verify();
      assert(page.url().endsWith('/guest'));
      await click('#ol-meet');
      const point=await get('.ol-url').textContent();
      assert(point.includes('/point'));
      assert(!point.includes(id));
      await page.keyboard.press('Escape');
      await click('#ol-route a');
      await page.waitForSelector('.ow-offer');
      assert.equal(page.url(),walk.replace('/walk/','/join/'));
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · museum record, host, next stop, return, guest and shared stop in RU and EN');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
