'use strict';
const {chromium}=require('playwright'),{server}=require('./audit_onview');
const assert=require('node:assert/strict'),fs=require('node:fs');
const shots=process.env.OV_SHOTS;
const roads={
  "spb-rimsky-korsakov.spb-bdt-fontanka": 27,
  "spb-bdt-fontanka.spb-rimsky-korsakov": 26,
  "spb-rusmuseum-mikhailovsky.spb-rusmuseum-engineers-castle": 15,
  "msk-triumph.msk-zaryadye-hall": 42,
  "msk-ekaterina.msk-bolshoi-historic": 21,
  "msk-triumph.msk-ekaterina": 32,
  "spb-rusmuseum-engineers-castle.spb-brodsky": 26,
  "spb-rimsky-korsakov.spb-samoilov": 23,
  "spb-hermitage-general-staff.spb-hermitage-winter-palace": 13
},cases=[
 ['music','spb-rimsky-korsakov.spb-samoilov','~art~4~2026-12-23T15:30~spb-rimsky-colours~p1:spb-samoilov-wednesday'],
 ['castle','spb-rusmuseum-mikhailovsky.spb-rusmuseum-engineers-castle.spb-brodsky'],
 ['triumph','msk-triumph.msk-ekaterina.msk-bolshoi-historic'],
 ['winter','spb-hermitage-general-staff.spb-hermitage-winter-palace'],
 ['bdt','spb-rimsky-korsakov.spb-bdt-fontanka'],
 ['fontanka','spb-bdt-fontanka.spb-rimsky-korsakov'],
 ['zar','msk-triumph.msk-zaryadye-hall'],
 ['unknown','msk-zaryadye-hall.msk-triumph'],
 ['mixed','msk-zaryadye-hall.msk-triumph.msk-ekaterina']
];
async function run(){
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/usr/bin/chromium'});
 const errors=[];if(shots)fs.mkdirSync(shots,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},colorScheme:'light',reducedMotion:'reduce'});
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.fulfill({status:204}));
  p.setDefaultTimeout(9000);
  p.setDefaultNavigationTimeout(30000);
  await p.clock.setFixedTime(new Date('2026-12-15T08:00:00Z'));
  await p.addInitScript(()=>{localStorage.setItem('subhasta.seen','true')});
  const find=s=>p.locator(s),click=s=>find(s).first().click();
  for(const [width,height,lang,theme]of[[390,844,'ru','light'],[768,1024,'en','dark'],[320,568,'en','light'],[1440,900,'ru','dark']]){
   await p.setViewportSize({width,height});
   for(const [name,ids,suffix='~hidden~4~~'] of cases){
    const url=origin+'/index.html#onview/join/'+ids+suffix;
    await p.goto(url);await p.waitForSelector('.ow-chart');
    if(!(await p.getAttribute('html','lang')).startsWith(lang))await click('#langBtn');
    await p.waitForSelector('html[lang|='+lang+'] .ow-chart');
    if(await p.evaluate(()=>document.documentElement.dataset.theme||'light')!==theme)await click('#themeBtn');
    const chart=find('.ow-chart');
    const points=await chart.locator('.ow-trail').evaluateAll(lines=>lines.map(line=>line.points.numberOfItems));
    const stops=ids.split('.'),legs=stops.slice(1).map((s,i)=>roads[stops[i]+'.'+s]);
    // The named poster walk shares one vertex at the Ekaterina Foundation.
    // Keep both original segment counts and the precise splice under test.
    if(name==='triumph'){
      const {line,via}=require('./check_onview').OV_PATHS['msk-stage-poster'];
      assert.deepEqual(Array.from(via),[0,legs[0]-1,legs[0]+legs[1]-2]);
      assert.equal(line.length,legs[0]+legs[1]-1);
      assert.deepEqual(points,[line.length],name);
    }else assert.deepEqual(points,legs.filter(Boolean).map(Number),name);
    assert.equal(await chart.locator('.ow-guide').count(),legs.filter(x=>!x).length);
    assert.equal(await chart.locator('a[href="https://www.openstreetmap.org/copyright"]').count(),1);
    assert.deepEqual(await chart.locator('[data-ov-marker]').evaluateAll(nodes=>nodes.map(node=>node.dataset.ovMarker)),stops);
    if(name==='music'){
     const notice=await find('.ow-bound').first().textContent(); assert.match(notice,/17:45/);
     assert.match(notice,/17:30/);
    }
    assert.equal(p.url(),url);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    if(shots&&(width===390||name==='music')){
     await chart.evaluate(el=>scrollBy(0,el.getBoundingClientRect().top-100));
     await p.screenshot({path:shots+'/'+name+'-'+width+'.jpg',quality:92});
    }
    if(name==='mixed'){
     await click('.ol-enter');
     await p.waitForSelector('#ol-jump');
     for(const [i,leg] of legs.entries()){
      await click('[data-ol-id="'+stops[i+1]+'"]');
      await p.waitForFunction(n=>document.querySelector('#ol-reference').textContent.endsWith(n),'0'+(i+1));
      const current=p.url();
      await click('[data-ol-leg-open]');
      const dialog=find('.ol-passage[open]');
      assert.equal(await dialog.locator('.ol-passage-stop').count(),2);
      assert.deepEqual(await dialog.locator('[data-ov-marker] text').allTextContents(),leg?['2','3']:[]);
      assert.equal(await dialog.locator('.ow-trail').count(),leg?1:0);
      if(!leg)assert.match(await dialog.textContent(),/нет уличного трека|No street path/);
      if(shots&&width===390)await p.screenshot({path:shots+'/mixed-leg-'+i+'.jpg',quality:93});
      await p.keyboard.press('Escape');
      await p.waitForSelector('[data-ol-leg-open]:focus');
      assert.equal(p.url(),current);
     }
    }
   }
   console.log(width,lang,theme,cases.length,'walks verified, 9 measured links, 1 unconfirmed, 1 mixed, dates and provenance intact');
  }
  assert.deepEqual(errors,[]);console.log('PASS · 36 layouts for 9 street scenarios, no console errors');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
