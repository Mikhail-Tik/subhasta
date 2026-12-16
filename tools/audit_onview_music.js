const {chromium}=require('playwright'),{server}=require('./audit_onview');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {OV_WALKS,OV_EVENTS,OV_QUIZZES,OV_PATHS}=require('./check_onview');
const additions={routes:OV_WALKS.filter(r=>['msk-stage-poster','spb-music-rooms'].includes(r.routeId)),quizzes:OV_QUIZZES,paths:OV_PATHS};
const events=new Map(OV_EVENTS.map(e=>[e.id,e]));
const out=process.env.OV_SHOTS;
assert.equal(additions.routes.length,2);
async function run(){
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const host='http://127.0.0.1:'+server.address().port,errors=[];
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/usr/bin/chromium'});
 if(out)fs.mkdirSync(out,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},colorScheme:'light',reducedMotion:'reduce'});
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.route('**/*',r=>new URL(r.request().url()).origin===host?r.continue():r.fulfill({status:204}));
  p.setDefaultTimeout(20000);p.setDefaultNavigationTimeout(30000);
  await p.clock.setFixedTime(new Date('2026-12-15T08:00:00Z'));
  await p.addInitScript(()=>{localStorage.setItem('subhasta.seen','true')});
  const find=s=>p.locator(s),click=s=>find(s).first().click();
  const roles=host+'/index.html#onview/roles/stage/ru-roerich-kiss';
  await p.goto(roles);await click('[data-or-pick="igor-stravinsky"]');await p.waitForSelector('#or-result');
  const rolesState=()=>p.evaluate(()=>Object.entries(sessionStorage).filter(([k])=>k.startsWith('subhasta.ov.roles.')));
  const saved=await rolesState();assert.equal(saved.length,1);
  for(const [width,height,lang,theme]of[[390,844,'ru','light'],[768,1024,'en','dark'],[320,568,'en','light'],[1440,900,'ru','dark']]){
   await p.setViewportSize({width,height});
   for(const {routeId,stops,lensId} of additions.routes){
    const qs=additions.quizzes[routeId],ids=qs.map(q=>q.events.at(-1));
    const music=routeId==='spb-music-rooms';
    const code=stops.join('.')+'~'+lensId+'~4~'+(music?'2026-12-23T15:30~'+ids[0]+'~p1:'+ids[1]:'~');
    const url=host+'/index.html#onview/join/'+code;
    await p.goto(url);await p.waitForSelector('.ow-offer');
    if(!(await p.getAttribute('html','lang')).startsWith(lang))await click('#langBtn');
    await p.waitForSelector('html[lang|='+lang+'] .ow-offer');
    if(await p.evaluate(()=>document.documentElement.dataset.theme||'light')!==theme)await click('#themeBtn');
    await p.waitForSelector('[data-question]');
    if(await find('.ow-extract').count())await click('#ow-retry');
    if(!(await find('.ow-offer').evaluate(d=>d.open)))await click('.ow-offer summary');
    await find('[name="ow-lead"][value="2"]').check();
    assert.equal(await find('[name="ow-lead"]:checked').getAttribute('value'),'2');
    assert.equal(await find('.ow-chart .ow-trail').count(),1);
    assert.equal(await find('.ow-chart .ow-guide').count(),0);
    assert.equal(await find('.ow-chart .ow-trail').evaluate(el=>el.points.numberOfItems),additions.paths[routeId].line.length);
    if(music)assert.match(await find('.ow-bound').first().textContent(),/17:45/);
    assert.equal(await find('[data-check-event]').count(),music?2:0);assert.equal(await find('[data-question]').count(),3);
    assert.equal(await find('.ow-extract').count(),0);
    for(const [i,q]of qs.entries()){
      const row=find('[data-question="'+i+'"]');
      assert.equal(await row.locator('h4').textContent(),q.question[lang==='ru'?0:1]);
      await row.locator('[data-answer="'+q.correct+'"]').press('Enter');
      await row.locator('.ow-extract summary').press('Enter');
      assert.deepEqual(await row.locator('.ow-extract blockquote').allTextContents(),q.extracts.map(a=>a[1]));
      assert.deepEqual(await row.locator('.ow-extract figcaption a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href'))),q.events.map(id=>events.get(id).url));
      for(const [id,ru,en]of q.extracts)assert.equal((await row.locator('.ow-extract').innerText()).includes(en),lang==='en');
      if(i===(music?2:0)){
       await row.locator('h4').evaluate(node=>window.scrollBy(0,node.getBoundingClientRect().top-98));
       await p.screenshot({path:out+'/'+routeId+'-'+width+'.jpg',quality:93});
       await row.locator('.ow-extract').evaluate(node=>window.scrollBy(0,node.getBoundingClientRect().top-112));
       await p.screenshot({path:out+'/'+routeId+'-'+width+'-proof.jpg',quality:93});
      }
    }
    assert.match(await find('#ow-quiz-score').innerText(),/^3 \/ 3/);
    assert.equal(await find('[name="ow-lead"]:checked').getAttribute('value'),'2');
    if(width===390){
      await click('[data-ow=fresh]');await p.waitForSelector('#ow-round');
      assert.equal(await find('.ow-extract').count(),0);
      await click('[data-ow=finish]');await click('.ow-change [value=end]');await p.waitForSelector('#ow-round',{state:'detached'});
      assert.match(await find('#ow-quiz-score').innerText(),/^3 \/ 3/);
    }
    assert.deepEqual(await rolesState(),saved);assert.equal(p.url(),url);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    console.log(width,lang,theme,routeId,'3/3 guest URL intact, independent listing questions, sources and translations verified');
   }
  }
  await p.goto(roles);await p.waitForSelector('#or-result');
  assert.deepEqual(await rolesState(),saved);
  console.log('Volunteering and museum roles intact. Private round returned to old answers.');
  assert.deepEqual(errors,[]);console.log('PASS · 8 guest games, 24 answers, both languages, document fragments, source links, no console errors');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
