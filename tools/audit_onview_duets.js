const {chromium}=require('playwright'),{server}=require('./audit_onview');
const assert=require('node:assert/strict'),fs=require('node:fs');
const vm=require('node:vm'),path=require('node:path');
const locale={lang:'ru'},site=vm.createContext({
  L10N:locale,NOW:'2026-12-15',location:new URL('https://example.org/'),TextEncoder,
  window:{addEventListener(){}},document:{addEventListener(){}},esc:String
});
for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks',
  'data_onview_people','onview_calendar','onview','onview_people','onview_walks','onview_lens','onview_qr']){
  const file=path.join(__dirname,'../src',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const m=vm.runInContext('({OV_WALKS,OV_EVENTS,OV_DUETS,ovEventIndex,ovDuetDeck,ovDuetList,ovDuetClues,ovWorks,ovDecode,ovInviteText,ovQr,ovAttendanceKey,ovStart,ovEventStatus,ovEncode})',site);
const {OV_DUETS,ovDuetDeck,ovDuetClues,ovDuetList,ovDecode,ovStart,ovEncode}=m;
async function run(){
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const host='http://127.0.0.1:'+server.address().port,errors=[],outside=[];
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
 const shots=process.env.OV_SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},colorScheme:'light',reducedMotion:'reduce'});
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.route('**/*',r=>{if(new URL(r.request().url()).origin===host)return r.continue();outside.push(r.request().url());return r.fulfill({status:204})});
  p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(60000);
  await p.clock.setFixedTime(new Date('2026-12-15T08:00:00Z'));
  await p.addInitScript(()=>{localStorage.setItem('subhasta.seen','true')});
  const find=s=>p.locator(s),click=s=>find(s).first().click(),key=s=>find(s).first().press('Enter');
  const snapshot=()=>p.evaluate(()=>JSON.stringify([location.hash,...[localStorage,sessionStorage].map(s=>Object.entries(s).filter(a=>a[0].startsWith('subhasta.ov')).sort())]));
  const snap=async name=>{if(shots)await p.screenshot({path:shots+'/'+name+'.jpg',quality:90})};
  const layout=async()=>{const bad=await p.evaluate(()=>Array.from(document.querySelectorAll('.od-game,.od-page,.od-cards,.od-cards button,.od-answer,.od-head,.od-foot')).filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.className+':'+x.scrollWidth+'>'+x.clientWidth));assert.deepEqual(bad,[])};
  async function play(seq,screen){
    const d=ovDuetDeck(OV_DUETS[seq]); const {match,pairs,titles}=ovDuetClues(d,0);
    await key('#od-next');await layout();
    for(let i=0;i<2;i++){
      assert.equal(await find('#od-heading').innerText(),titles[i]);
      assert(await find('#od-next').isDisabled());assert.equal(await find('[data-od-card]').count(),4);
      assert.equal(await find('[data-od-card][aria-pressed="true"]').count(),0);
      for(const opt of pairs[i]){
        const b=find('[data-od-card]').filter({has:p.getByText(opt.number,{exact:true})});
        await b.press('Space');
      }
      assert.equal(await find('[data-od-card][aria-pressed="true"]').count(),2);
      await key('[data-od-card][aria-disabled="true"]');
      assert.equal(await find('[data-od-card][aria-pressed="true"]').count(),2);
      await layout();
      if(screen)await snap(screen+'-turn'+(i+1));
      await key('#od-next');
      if(!i){
        assert.equal(await find('[data-od-card]').count(),0);
        for(const opt of d.cards)assert(!(await find('.od-game').textContent()).includes(opt.number));
        await key('#od-next');
      }
    }
    await layout();if(screen)await snap(screen+'-together');
    await key('#od-next');await layout();if(screen)await snap(screen+'-proof');
    assert((await find('#od-heading').textContent()).includes(match.number));
    assert.equal(await find('.od-game details').count(),4);
    assert.equal(await find('.od-event>a').getAttribute('href'),d.event.url);
    const hrefs=await find('.od-game details a').evaluateAll(list=>list.map(a=>a.getAttribute('href')));
    for(const card of d.cards){
      assert(hrefs.includes(card.w.collection.url));
      if(card.label&&card.label!==d.event.url)assert(hrefs.includes(card.label));
    }
    await key('#od-next');
    assert.equal(await find('#od-heading').innerText(),ovDuetClues(d,1).titles[0]);assert(await find('#od-next').isDisabled());
    await p.keyboard.press('Escape');await p.waitForSelector('.od-game',{state:'detached'});
    assert(await find('.od-play').evaluate(n=>document.activeElement===n));
  }
  const url=link=>host+'/index.html#onview/'+link;
  const list=[[390,844,'ru','light','join/msk-mamm.msk-pushkin-gallery~art~4~~',0],
   [320,568,'en','dark','events/ru-aivazovsky-benois-2026',2],
   [768,1024,'ru','dark','lens/saint-petersburg/art/spb-rusmuseum-benois/'+ovEncode(ovStart('ink'))+'/guest',4],
   [1440,900,'en','light','walk/'+ovEncode(ovStart('ink')),5]];
  for(const [width,height,lang,theme,link,n]of list){
    await p.setViewportSize({width,height});locale.lang=lang;
    await p.goto(url(link));await p.waitForSelector('.od-play');
    if(await p.getAttribute('html','lang')!==lang)await click('#langBtn');
    await p.waitForSelector('html[lang='+lang+'] .od-play');
    if(await p.evaluate(()=>document.documentElement.dataset.theme||'light')!==theme)await click('#themeBtn');
    if(link.startsWith('join/')){await click('.ow-offer summary');await find('[name="ow-lead"][value="2"]').check()}
    const before=await snapshot();
    await key('.od-play');await layout();
    if(await find('#od-show').count())await find('#od-show').selectOption(OV_DUETS[n].eventId);
    await snap(width+'-intro');
    await play(n,String(width));
    assert.equal(await snapshot(),before);
    if(link.startsWith('join/'))assert.equal(await find('[name="ow-lead"]:checked').getAttribute('value'),'2');
    console.log(width,lang,theme,link,n,'ok');
  }
  for(const n of [1,3,6,7]){
    const id=OV_DUETS[n].eventId;
    await p.goto(url('events/'+id));await p.waitForSelector('.od-play');
    await key('.od-play');await layout();await play(n);console.log(id,'ok');
  }
  await p.goto(url('events/pushkin-fayet'));await p.waitForSelector('.od-play');
  await click('.od-play');await click('#od-next');await click('[data-od-card="0"]');await click('[data-od-card="1"]');
  await click('#od-next');await click('#od-next');await click('[data-od-card="0"]');await click('[data-od-card="1"]');
  await click('#od-next');assert.match(await find('.od-page').innerText(),/No shared numbers/);
  await click('[data-od-edit="1"]');await click('[data-od-card="0"]');await click('[data-od-card="1"]');await click('[data-od-card="2"]');await click('[data-od-card="3"]');
  await click('#od-next');assert.match(await find('.od-page').innerText(),/Both numbers match/);
  await click('#od-next');assert.match(await find('#od-heading').innerText(),/The records point/);
  assert.equal(await find('.od-reason span').count(),2);
  await click('#od-close');await p.waitForSelector('.od-game',{state:'detached'});
  await p.goto(url('events/pushkin-pompadour'));assert.equal(await find('.od-play').count(),0);
  assert.deepEqual(errors,[]);console.log('PASS · no page errors',outside.length,outside,'blocked external requests. Conflicting pairs, retry, attribution, restricted show passed');
 }catch(err){console.error('console',errors,'outside',outside.slice(0,3));let p=browser.contexts()[0].pages()[0];console.log(await p.url(),(await p.locator('#v-onview').innerText()).slice(0,380));await p.screenshot({path:'failed.jpg'});throw err}finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
