'use strict';
// Verify the local bundle and intercept all requests, including native share.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root='http://127.0.0.1:43139/index.html',url=root+'#onview/';
const shots=process.env.OV_SHOTS,docs=path.resolve(__dirname,'../docs');
async function exercise(page,lang){
  const get=s=>page.locator(s),jump=get('.ow-entry-toggle'),panel=get('#ow-work-starts');
  const ru=lang==='ru',theme=panel.locator('[data-start-kind=theme] .ov-walk-link');
  const snap=async(name,node=page)=>{if(shots)await node.screenshot({path:shots+'/'+lang+'-'+name+'.jpg',quality:91});};
  async function open(id){
    await page.goto(url+id,{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#ow-work-starts a[href$="~'+id+'"]',{state:'attached'});
    if(!(await page.getAttribute('html','lang')).startsWith(lang))await get('#langBtn').click();
    await page.waitForSelector('html[lang|='+lang+'] .ow-entry-toggle');
  }
  async function reveal(){
    const before=page.url();
    await jump.press('Enter');await get('#ow-work-starts:focus').waitFor();
    await page.waitForFunction(()=>{
      const box=document.getElementById('ow-work-starts').getBoundingClientRect();
      return box.top>=0&&box.top<innerHeight-120;
    });
    assert.equal(page.url(),before);
    assert(await panel.evaluate(el=>[el,...el.querySelectorAll('[data-start-kind],.ow-leg-preview,a')].every(n=>n.scrollWidth<=n.clientWidth+1)));
  }
  await open('ru-rembrandt-haman');
  for(const palette of ['light','dark']){
    if((await page.getAttribute('html','data-theme')||'light')!==palette)await get('#themeBtn').click();
    for(const width of [320,390,834,1440]){
      await page.setViewportSize({width,height:844});
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      const y=await jump.evaluate(b=>b.getBoundingClientRect().bottom);
      assert(y>0&&y<844,lang+' '+width);
      if(width===390)await snap('card-'+palette);
      await reveal();assert.equal(await panel.locator('[data-start-kind]').count(),2);
      assert.equal(await theme.getAttribute('href'),'#onview/plan/palace-square~ru-rembrandt-haman');
      assert.match(await panel.innerText(),ru?/Нью-Йорк[\s\S]*Санкт-Петербург/:/New York[\s\S]*Saint Petersburg/);
      assert.equal(await panel.locator('[data-start-kind=theme] .ow-extend,.ov-address').count(),0);
      if(width===390||width===1440)await snap('choice-'+width+'-'+palette,panel);
    }
  }
  await page.setViewportSize({width:390,height:844});
  await theme.press('Enter');await get('.ow-subject a[href="#onview/ru-rembrandt-haman"]').waitFor();
  assert.equal(await get('#ow-city').inputValue(),'Saint Petersburg');
  assert.equal(await get('#ow-template').inputValue(),'palace-square');
  assert.equal(await get('#ow-when').inputValue(),'');
  await get('[data-ow=share]').press('Enter');
  assert.match(await page.evaluate(()=>window.sent.url),/join\/spb-hermitage-winter-palace\..+~ru-rembrandt-haman$/);
  assert.match(await page.evaluate(()=>window.sent.text),ru?/без гарантии показа/:/display not guaranteed/);
  await open('ru-matisse-dance');await reveal();
  const collection=panel.locator('[data-start-kind=collection]');
  assert.match(await collection.innerText(),/420 .*6 /);
  await collection.locator('.ov-walk-link').press('Enter');
  await get('.ow-subject a[href="#onview/ru-matisse-dance"]').waitFor();
  assert.match(page.url(),/walk\/spb-hermitage-general-staff.spb-hermitage-winter-palace~/);
  await open('ru-aivazovsky-rainbow');await reveal();
  assert.equal(await panel.locator('[data-start-kind]').count(),1);
  assert.equal(await get('#ov-record .ov-work-lens,#ov-record .ov-address').count(),0);
  assert.equal(await theme.getAttribute('href'),'#onview/plan/three-doors~ru-aivazovsky-rainbow');
  await open('ru-kustodiev-mirror');await reveal();
  assert(await panel.locator('.ov-day-off').count()>0);
  await open('hockney-pool');await reveal();
  assert.deepEqual(await panel.locator('.ov-walk-link').evaluateAll(xs=>xs.map(x=>x.hash)),
    ['#onview/plan/paris-fondation-louis-vuitton~hockney-pool','#onview/plan/new-york-christies~hockney-pool']);
  await open('carrington-dagobert');await reveal();
  assert(await panel.locator('.ow-themed[open]').isVisible());
  assert.equal(await panel.locator('[data-start-kind]').count(),0);
  await page.goto(url+'events/exhibition-hockney-pool');
  const address=get('#ov-feature .ov-address');
  await address.locator('.ow-leg-preview').waitFor();
  assert.match(await address.innerText(),ru?/прошедшего события/:/past event/);
  assert.match(await address.innerText(),/736 .*10 /);
  await snap('archive',address);
  await address.locator('.ov-walk-link').click();
  await get('.ow-subject a[href="#onview/events/exhibition-hockney-pool"]').waitFor();
  assert.match(await get('.ow-subject').innerText(),ru?/Событие завершилось/:/This event has ended/);
  assert.equal(await get('#ow-when').inputValue(),'');
  await get('[data-ow=share]').press('Enter');
  const archive=await page.evaluate(()=>window.sent);
  assert.match(archive.text,ru?/Прошедшее событие/:/Past event/);
  assert.doesNotMatch(archive.text,/билеты|tickets/);
  console.log(lang,'PASS · work to walk, archive, two starts, no address, closure, honest invitation, four widths and both themes');
}
async function audit(){
  if(shots)fs.mkdirSync(shots,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME}),errors=[];
  const html=fs.readFileSync(path.join(docs,'index.html'));
  try{
    const p=await browser.newPage({reducedMotion:'reduce',serviceWorkers:'block',viewport:{width:390,height:844}});
    p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.context().route('**/*',r=>{
      const source=r.request().url().split('#')[0],img=source.match(/\/img\/onview\/([a-z0-9-]+\.jpg)$/);
      if(source===root)return r.fulfill({body:html,contentType:'text/html;charset=utf-8'});
      if(img)return r.fulfill({path:path.join(docs,'img/onview',img[1])});
      return source.endsWith('.json')?r.fulfill({body:'{}',contentType:'application/json'}):r.fulfill({status:204});
    });
    await p.addInitScript(()=>{
      localStorage.setItem('subhasta.seen','true');
      Object.defineProperty(navigator,'share',{value:async data=>{window.sent=data;}});
    });
    await p.clock.setFixedTime(new Date('2026-12-15T10:01:00Z'));
    p.setDefaultTimeout(30000);
    for(const lang of ['ru','en'])await exercise(p,lang);
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
if(require.main===module)audit().catch(e=>{console.error(e);process.exitCode=1;});
