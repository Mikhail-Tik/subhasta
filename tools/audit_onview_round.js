'use strict';
// Shared phone, one tab playing with friends, another using the personal diary.
// No sensors, chat or live sources are needed.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const {OV_QUIZZES}=require('./check_onview');
const answers=OV_QUIZZES['kzn-symbols'].map(q=>q.correct);
const code='kzn-hermitage.kzn-annunciation~history~4~2026-12-26T12:00~kzn-nicholas~p1:kzn-meeting-place';
const reverse='kzn-annunciation.kzn-hermitage~history~4~2026-12-26T12:00~kzn-meeting-place~p1:kzn-nicholas';
async function exercise(page,root,lang){
  const l=lang==='ru'?0:1,take=process.env.OV_SHOTS;
  const link=root+'join/'+code,other=link.replace('-26T','-27T');
  const get=s=>page.locator(s),press=s=>get(s).first().press('Enter');
  const answer=i=>press('[data-question="'+i+'"] [data-answer="'+answers[i]+'"]');
  const listing='[data-check-event="kzn-nicholas"] [data-check-choice="1"]';
  const memory=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('subhasta.ov.'))));
  const send=async()=>{
    await press('[data-ow=share]');
    return page.evaluate(()=>window.lastReply);
  };
  const blank=async()=>{
    assert.equal(await get('#ow-round').count(),1);
    assert.equal(await get('.ow-extract').count(),0);
    assert.equal(await get('#ow-quiz-score').innerText(),'0 / 3');
    assert.equal(await get('#ow-score').innerText(),'0 / 3');
    assert.equal(await get('.ow-question [aria-pressed=true],.ow-question p:not(:empty),.ow-stamp,.ow-saved,[data-open-listings],[data-ow=journal]').count(),0);
  };
  const personal=async()=>{
    assert.equal(await get('#ow-round').count(),0);
    assert.match(await get('#ow-quiz-score').innerText(),/^3 \/ 3/);
    assert.equal(await get('#ow-score').innerText(),'1 / 3');
    assert.equal(await get('[data-check-event] .right').count(),2);
  };
  await page.goto(link);
  await page.waitForSelector('.ow-quiz');
  if(!(await page.getAttribute('html','lang')).startsWith(lang))await press('#langBtn');
  await page.waitForSelector('html[lang|='+lang+'] .ow-quiz');
  if((await page.getAttribute('html','data-theme')||'light')!==(l?'dark':'light'))await press('#themeBtn');
  await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.lastReply=data;}}));
  for(let i=0;i<3;i++)await answer(i);
  await press(listing);await press('[data-check-event="kzn-meeting-place"] [data-check-choice="2"]');
  await press('[data-ow=task][data-i="0"]');await press('[data-ow=save]');
  const before=await memory();
  await personal();
  assert.equal(await get('.ow-extract').count(),3);
  const pair=get('[data-question="1"] .ow-extract');
  await pair.locator('summary').press('Enter');
  const quotes=OV_QUIZZES['kzn-symbols'][1].extracts;
  assert.deepEqual(await pair.locator('blockquote[lang=ru]').allTextContents(),quotes.map(x=>x[1]));
  assert.equal(await pair.locator('figure [lang=en]').count(),l*2);
  assert.equal(await pair.locator('figcaption a[href^=https]').count(),2);
  if(l)for(const row of quotes)assert((await pair.innerText()).includes(row[2]));
  for(const width of [320,390,834,1440]){
    await page.setViewportSize({width,height:880});
    assert(await pair.evaluate(el=>el.clientWidth+1>=el.scrollWidth&&el.clientWidth>0));
    if(take&&width===390){
      fs.mkdirSync(take,{recursive:true});
      await pair.screenshot({path:take+'/extracts-'+lang+'.jpg',quality:93});
    }
  }
  await page.setViewportSize(l?{width:1440,height:950}:{width:390,height:844});
  await page.goto(other);
  await page.waitForSelector('.ow-offer');
  const reply=await send();
  assert.equal(reply.url,other);
  await press('.ow-quiz [data-ow=fresh]');
  await blank();assert.equal(await get('#ow-round:focus').count(),1);
  assert.equal(page.url(),other);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(take){
    fs.mkdirSync(take,{recursive:true});
    await page.screenshot({path:take+'/fresh-'+lang+'.jpg',quality:90});
  }
  await answer(0);await press(listing);await press('[data-ow=task][data-i="2"]');
  assert.deepEqual(await send(),reply);
  await press('#langBtn');
  assert.equal(await get('.ow-question .right').count(),2);
  await press('#langBtn');
  assert.equal(await get('.ow-round-start').getAttribute('href'),await get('.ol-enter').getAttribute('href'));
  await press('.ow-round-start');
  await page.waitForSelector('#ol-tip .ol-quiz');
  assert.equal(await get('#ol-tip .ow-question .right').count(),2);
  await press('[data-ol-next]');
  assert.equal(await get('#ol-tip [data-ol-task="2"][aria-pressed=true]').count(),1);
  assert.equal(await get('#ol-tip .ow-question .right').count(),0);
  await press('.ol-quiz:not(.ol-listing) summary');await answer(2);
  assert.equal(await get('#ol-tip .ow-extract').count(),1);
  await press('#ol-tip .ow-extract summary');
  assert.equal(await get('#ol-tip .ow-extract[open] blockquote').innerText(),OV_QUIZZES['kzn-symbols'][2].extracts[0][1]);
  await press('[data-ol-step="-1"]');
  await press('[data-ol-step="1"]');
  assert.equal(await get('#ol-tip .ow-extract[open]').count(),1);
  if(take){
    await get('#ol-tip > a').evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
    await page.screenshot({path:take+'/return-game-'+lang+'.jpg',quality:93});
  }
  await press('#ol-tip > a');
  await page.waitForSelector('.ow-play:focus');
  await page.waitForSelector('#ow-round');
  assert.equal(page.url(),other);
  assert.equal(await get('#ow-quiz-score').innerText(),'2 / 3');
  await press('#ow-retry');assert.equal(await get('.ow-extract').count(),0);assert.equal(await get('[data-check-event] .right').count(),1);
  await press('#ow-round [data-ow=fresh]');await blank();
  await page.goto(root+'join/'+reverse);await page.waitForSelector('[data-quiz-source]');
  await blank();await answer(2);
  assert.equal(await get('[data-question]').first().getAttribute('data-question'),'2');
  await press('#ow-round [data-ow=finish]');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.ow-change',{state:'detached'});
  assert.equal(await get('#ow-quiz-score').innerText(),'1 / 3');
  const peer=await page.context().newPage();
  try{
    await peer.goto(other);await peer.waitForSelector('#ow-quiz-score');
    assert.match(await peer.locator('#ow-quiz-score').textContent(),/^3 \/ 3/);
    await peer.locator(listing).press('Enter');
    await peer.locator(listing).press('Enter');
    assert.equal(await get('[data-check-event] .right').count(),0);
  }finally{await peer.close();}
  await page.goto(link);await page.waitForSelector('#ow-round');
  await blank();
  for(let i=0;i<3;i++)await answer(i);
  await press('#ow-round [data-ow=finish]');
  await press('.ow-change button[value=end]');
  await page.waitForSelector('#ow-journal:focus');
  await personal();
  assert.deepEqual(await get('.ow-totals b').allTextContents(),['0','0','0','1']);
  assert.deepEqual(await memory(),before);
  await press('.ow-jumps [data-ow=fresh]');await blank();await answer(0);
  await page.reload();await page.waitForSelector('#ow-quiz-score');await personal();
  assert.deepEqual(await memory(),before);
  console.log(lang,'PASS · personal diary, guest link, alternate date, City Lens, reverse, keyboard, peer tab and reload');
}
async function audit(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  try{
    for(const lang of ['ru','en']){
      const context=await browser.newContext({reducedMotion:'reduce',viewport:lang==='ru'?{width:390,height:844}:{width:1440,height:950}});
      const p=await context.newPage();
      p.setDefaultTimeout(30000);
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
      await p.context().route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.fulfill({status:204}));
      await context.addInitScript(language=>{localStorage.setItem('subhasta.seen','true');localStorage.setItem('subhasta.lang',language);},lang);
      await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
      await exercise(p,origin+'/index.html#onview/',lang);
      assert.deepEqual(errors,[]);
      await context.close();
    }
  }finally{await browser.close();}
}
module.exports={exercise};
if(require.main===module)audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
