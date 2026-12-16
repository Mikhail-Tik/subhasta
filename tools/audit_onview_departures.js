'use strict';
// Programme times are in the walk's city, independently of the phone's clock.
// Only the local build and the published documents already in it are used.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const palace='join/spb-samoilov.spb-sheremetev-palace~history~4~2026-12-27T14:40~spb-samoilov-ball~p1:spb-sheremetev-fir';
const tula='walk/tul-oktava.tul-drama~history~4~2026-12-26T10:40~tul-space~p1:tul-prince';
const paris='walk/paris-carnavalet.par-hugo-vosges~art~4~2026-12-16T14:45~par-car-hat~p1:par-hugo-women';
async function exercise(page,root,lang){
  const ru=lang==='ru',take=process.env.OV_SHOTS;
  const get=s=>page.locator(s),press=s=>get(s).first().press('Enter');
  const hint=get('.ow-leave'),arrivals=get('.ow-arrivals');
  const open=async()=>{if(!await arrivals.evaluate(el=>el.open))await press('.ow-arrivals summary');};
  const shot=async(where,name)=>{
    if(!take)return;
    fs.mkdirSync(take,{recursive:true});
    await where.screenshot({path:take+'/'+name+'-'+lang+'.jpg',quality:92});
  };
  const inspect=async(start,finish)=>{
    await hint.waitFor({state:'visible'});
    assert.deepEqual(await hint.locator('time').evaluateAll(ns=>ns.map(n=>n.dateTime)),[start,finish]);
    assert.match(await hint.innerText(),ru?/без запаса/:/no margin/);
    for(const width of [320,390,834,1440]){
      await page.setViewportSize({width,height:844});
      assert.ok(await hint.evaluate(el=>{
        const box=el.getBoundingClientRect();
        const [left,right]=el.querySelectorAll('time');
        return el.scrollWidth<=el.clientWidth+1&&box.left>=-1&&box.right<=innerWidth+1&&
          left.getBoundingClientRect().right<right.getBoundingClientRect().left;
      }),lang+' '+width+'px');
    }
    await page.setViewportSize({width:390,height:844});
  };
  await page.goto(root+palace);await get('.ow-offer').waitFor();
  if(!(await page.getAttribute('html','lang')).startsWith(lang))await press('#langBtn');
  await page.waitForSelector('html[lang|='+lang+'] .ow-offer');
  if((await page.getAttribute('html','data-theme')||'light')!==(ru?'light':'dark'))await press('#themeBtn');
  await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.lastReply=data;}}));
  await open();
  await inspect('2026-12-27T16:47','2026-12-27T17:00');
  assert.match(await arrivals.innerText(),/16:13/);
  assert.doesNotMatch(await hint.innerText(),ru?/не указано/:/no listed end/);
  await shot(arrivals,'petersburg');
  await press('[data-ow=share]');
  assert.equal(await page.evaluate(()=>window.lastReply.url),root+palace);
  await press('.ol-enter');
  await get('#ol-tip .ow-leave + [data-ol-next]').waitFor();
  assert.equal(await hint.count(),1);
  await inspect('2026-12-27T16:47','2026-12-27T17:00');
  assert.equal(await hint.locator('a').getAttribute('href'),'https://theatremuseum.ru/event/2712ShDK');
  await shot(hint,'lens');
  if(take){
    await hint.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
    await page.screenshot({path:take+'/before-next-'+lang+'.jpg',quality:93});
  }
  await press('[data-ol-next]');
  await hint.waitFor({state:'detached'});
  await page.goto(root+tula);await get('#ow-size').waitFor();
  const choose=at=>get('[data-session-at="tul-drama"][value="'+at+'"]').check();
  assert.equal(await hint.count(),0);
  await choose('11:00');assert.equal(await hint.count(),0);
  await choose('14:00');await open();
  await inspect('2026-12-26T13:52','2026-12-26T14:00');
  assert.match(await hint.innerText(),ru?/время окончания не указано/:/no listed end time/);
  await shot(arrivals,'tula');
  await choose('');assert.equal(await hint.count(),0);
  await page.goto(root+paris);
  await get('.ow-arrivals [data-bound=after-start]').waitFor();
  assert.match(await arrivals.innerText(),/16:08/);assert.equal(await hint.count(),0);
  console.log(lang,'PASS · walk, guest invitation, City Lens, four widths, session choice and missed start');
}
async function audit(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  try{
    for(const lang of ['ru','en']){
      const p=await browser.newPage({reducedMotion:'reduce',viewport:lang==='ru'?{width:390,height:844}:{width:1440,height:950}});
      p.setDefaultTimeout(30000);
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
      await p.context().route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.fulfill({status:204}));
      await p.context().addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
      await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
      await exercise(p,origin+'/index.html#onview/',lang);
      assert.deepEqual(errors,[]);
      await p.close();
    }
  }finally{await browser.close();}
}
module.exports={exercise};
if(require.main===module)audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
