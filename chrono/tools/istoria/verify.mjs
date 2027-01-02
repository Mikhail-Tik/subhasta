// Local browser QA. From chrono, CHROME_PATH=/usr/bin/chromium node tools/istoria/verify.mjs http://127.0.0.1:5188/ /tmp/grade8 main [offline.html]
import { chromium } from 'playwright';
import { mkdirSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const [base,dir,mode='main',file]=process.argv.slice(2);
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,env:{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'2'},
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-gpu','--disable-software-rasterizer','--use-gl=angle',
    '--use-angle=gl-egl','--disable-vulkan','--disable-dev-shm-usage','--disable-gpu-watchdog']});
const errors=[],shots=[];
async function check(width,height,task){
 const mobile=width<970,viewport={width,height},context=await browser.newContext({viewport,screen:viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1}),page=await context.newPage();
 page.setDefaultTimeout(mode==='ride'?150000:30000);
 page.on('pageerror',e=>{console.log('ERR',e.message.slice(0,330));errors.push(e.message.slice(0,330))});
 page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')&&!(['all','extra','sync','voices'].includes(mode)&&m.text().includes('WebGL'))){console.log(m.text().slice(0,310));errors.push(m.text().slice(0,310))}});
 await page.routeWebSocket('**/*',()=>{});
 if(file)await page.context().route('**/*',route=>{
   const r=route.request();
   if(r.isNavigationRequest()&&r.url().split('#')[0]===base)
     return route.fulfill({path:file,contentType:'text/html; charset=utf-8'});
   if(/^https?:/.test(r.url())){errors.push(r.url());return route.abort()}
   return route.continue();
 });
 if(['all','extra','sync','voices'].includes(mode))await page.context().addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...options){if(type.startsWith('webgl'))return null;return original.call(this,type,...options)};
 });
 const loc=q=>page.locator(q),wait=q=>loc(q).first().waitFor({state:'visible'}),click=q=>mobile?loc(q).first().tap():loc(q).first().click();
 const nav=async path=>{
   await page.evaluate(p=>{location.hash='#istoria'+(p?'/'+p:'')},path);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 };
 const snap=async tag=>{
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(280);
  const issues=await page.evaluate(()=>{
    const host=document.querySelector('.hi-page,.kl main');
    const overflow=host.scrollWidth>host.clientWidth+4;
    const bad=[...host.querySelectorAll('button,a')].filter(el=>el.offsetWidth&&el.scrollWidth>el.clientWidth+5).map(el=>el.outerHTML.slice(0,90));
    return {overflow,bad};
  });
  if(issues.overflow||issues.bad.length)console.log(width,tag,JSON.stringify(issues).slice(0,350));
  const path=join(dir,width+'-'+tag+'.jpg');
  await page.screenshot({path,quality:91});
  shots.push({path,...issues});
 };
 try{
   await page.goto(base+'#istoria'+(mode==='ride'?'/gonets':''));
   await wait('main.hi-page');
   await task({page,click,wait,loc,nav,snap,width,mobile});
 }catch(e){
   console.log(page.url(),(await page.locator('body').innerText()).slice(-540));
   await page.screenshot({path:join(dir,'failed-'+mode+'.jpg')});throw e;
 }finally{await context.close()}
}
const shotsTask=async({page,click,wait,loc,nav,snap,width})=>{
 await wait('.hi-feature canvas[data-rendered]');
 await snap('hall');
 await click('[data-inspect]');await wait('[data-fold]');await click('[data-phase="1"]');await snap('close');
 await click('[data-fold]');await click('[data-feature="2"]');await wait('.hi-feature canvas[data-rendered]');await snap('rider');
 await click('[data-tab="all"]');await wait('.hi-results a');assert.equal(await loc('.hi-results a').count(),102);
 await snap('catalog');await loc('.hi-query input').fill('94');assert.equal(await loc('.hi-results a').count(),1);
 await click('.hi-results a');await wait('[data-part]');await wait('.hi-plinth canvas[data-rendered]');await snap('lesson');
 await click('[data-part="2"]');await click('[data-part="0"]');await click('[data-part="1"]');await click('[data-order]');
 await wait('.hi-miss');await click('[data-place="0"]');await click('[data-part="2"]');await click('[data-order]');
 await click('[data-on]');await wait('.hi-sum');await snap('passed');
 await click('[data-tab="works"]');await wait('.hi-case');await snap('works');
 for(const [url,tag,q] of [['work/bread/18','bread','[data-add]'],['work/gazette/95','press','[data-option]'],['source/26','archive','.hi-page button'],['atlas/94','atlas','.hi-page button'],['work/yards/38','yards','.hi-page button'],['teacher/95','teacher','[data-board]'],['journal','journal','[data-clear]']]){
   await nav(url);await wait(q);await page.waitForTimeout(580);await snap(tag);
   if(tag==='teacher'){
    await click('[data-board]');await click('[data-next]');await snap('board');await click('[data-close]');
   }
 }
 console.log(width,'frames',shots.length);
};
const allTask=async({page,nav,wait,click,loc})=>{
 await wait('.hi-flat');
 const counts={sequence:0,match:0,find:0};
 for(let i=1;i<=102;i++){
   await nav(String(i));await wait('.hi-question');
   const kind=await page.evaluate(()=>{
    const press=q=>{const el=document.querySelector(q);if(!el||el.disabled)throw Error('No '+q);el.click()};
    if(document.querySelector('[data-part]')){
      for(let i=0;i<3;i++)press('[data-part="'+i+'"]');press('[data-order]');press('[data-on]');return 'sequence';
    }
    const matched=document.querySelector('[data-prove]');
    for(let i=0;i<3;i++){press('[data-choose="'+i+'"]');if(matched)press('[data-prove]');press('[data-on]')}
    return matched?'match':'find';
   });
   counts[kind]++;assert.equal(await loc('.hi-sum').count(),1);
 }
 await nav('journal');await wait('[data-clear]');await page.reload();await wait('[data-clear]');
 assert.match(await loc('main h1').innerText(),/102 из 102/);
 await click('[href="#istoria/review"]');
 for(let j=0;j<5;j++){await click('[data-pick]');await click('[data-further]')}
 await wait('[data-again]');await nav('project/90');await wait('textarea');
 const example='<b>Иваново</b> & «пример»';await loc('[data-note="0"]').fill(example);await page.reload();
 await wait('[data-note="0"]');assert.equal(await loc('[data-note="0"]').inputValue(),example);
 await click('[data-label]');assert.equal(await loc('dialog h3').innerText(),example);await click('[data-shut]');
 await nav('journal');await click('[data-clear]');await click('[data-stop]');await click('[data-clear]');await click('[data-ok]');
 assert.match(await loc('main h1').innerText(),/0 из 102/);
 console.log('passed',counts);
};
const labTask=async({page,nav,click,wait,loc})=>{
 const first=q=>click('['+q+']'),option=i=>click('[data-option="'+i+'"]');
 for(const id of ['france','bread','school','taxes','gazette','council']){
   await nav('work/'+id);await wait('.hi-game button');
   if(id==='france'){for(let k=0;k<3;k++)for(let i=0;i<2;i++)await click('[data-add="'+k+'"]');await first('data-vote');await option(1);await option(0)}
   if(id==='bread'){await first('data-test');await wait('[role=status]:not([hidden])');for(const n of [2,3,4]){for(let i=0;i<n;i++)await first('data-add');await first('data-test')}await option(2)}
   if(id==='school'){await first('data-sub');await first('data-sub');await first('data-test');await option(1);await option(0)}
   if(id==='taxes'){for(const i of [0,2,4,5])await click('[data-name="'+i+'"]');await first('data-test');await option(1)}
   if(id==='gazette'){await option(2);await click('[data-line="1"]');await first('data-test');await option(1)}
   if(id==='council')for(const i of [1,2,0,0,1,0])await option(i);
   await first('data-finish');await wait('.hi-question');console.log('done',id);
 }
 await nav('teacher/95');await first('data-subject');await loc('dialog input').fill('38');await click('dialog .hi-entry');await wait('.hi-school h1');
 await page.waitForURL('**/#istoria/teacher/38');
 await page.evaluate(()=>{window.print=()=>{}});
 for(const q of ['data-print','data-key']){
  await first(q);
  const pdf=await page.pdf({path:join(dir,q+'.pdf'),preferCSSPageSize:true});
  assert.ok(pdf.length>4000);await page.evaluate(()=>dispatchEvent(new Event('afterprint')));
 }
};
const voicesTask=async({page,nav,click,wait,loc,snap,width})=>{
 await nav('works');await wait('.hi-case');
 assert.equal(await loc('a.hi-case[href*="voices/"]').count(),4);
 for(const id of [91,70,85,95]){
   await nav('works');await click('a.hi-case[href$="voices/'+id+'"]');await wait('[data-vote]');
   if(id===91)await snap('four-start');
   await click('[data-origin]');await wait('dialog a[href]');await click('dialog [data-shut]');
   await click('[data-vote="0"]');
   if(id===91)await snap('four-desk');
   for(let i=0;i<4;i++){
     await click('[data-reader="'+i+'"]');await wait('[data-discuss]');
     if(i===1&&id===91)await snap('four-reader');
     if(i>=2)assert.ok(await loc('[data-cite]').isDisabled());
     await click(i<2?'[data-cite]':'[data-discuss]');await loc('dialog').waitFor({state:'detached'});
   }
   await wait('[data-conclude]');assert.ok(await loc('[data-conclude]').isDisabled());
   await click('[data-vote="0"]');
   await click('[data-reader="0"]');await click('[data-cite]');await loc('dialog').waitFor({state:'detached'});
   assert.equal(await loc('[data-conclude]').count(),0);
   await click('[data-reader="2"]');await click('[data-cite]');await loc('dialog').waitFor({state:'detached'});
   assert.ok(await loc('[data-conclude]').isDisabled());
   await click('[data-vote="2"]');await click('[data-conclude]');await wait('[data-repeat]');
   assert.equal(await loc('.hi-council details').count(),4);
   if(id===91)await snap('four-answer');
   await click('[data-repeat]');await wait('.hi-desk-start');
 }
 await page.reload();await nav('journal');await wait('[data-clear]');
 assert.match(await loc('main').innerText(),/Круглый стол/);
 await nav('works');assert.equal(await loc('a.hi-case[href*="voices/"] svg path[d="m4 13 5 5L20 6"]').count(),4);
 console.log('voices',width,'ok');
};
const extraTask=async({page,nav,click,wait,loc,snap})=>{
 await nav('edit');await wait('.hi-exhibits a');assert.equal(await loc('.hi-exhibits a').count(),52);
 await snap('labels');
 const links=await loc('.hi-exhibits a').evaluateAll(list=>list.map(a=>a.hash.split('/').slice(1).join('/')));
 for(let i=0;i<links.length;i++){
   await nav(links[i]);await wait('[data-tag]');
   if(!i){await click('[data-tag="1"]');await click('[data-send]');await wait('.hi-miss');await snap('erratum')}
   await page.evaluate(()=>{document.querySelector('[data-tag="0"]').click();document.querySelector('[data-send]').click()});
   await wait('[data-retry]');
 }
 await page.reload();await nav('journal');await wait('[data-clear]');assert.match(await loc('main').innerText(),/52 из 52/);
 await nav('portrait/100');await wait('[data-note]');await loc('[data-note="0"]').fill('Екатерина II');
 await nav('project/101');await wait('[data-note]');assert.equal(await loc('[data-note="0"]').inputValue(),'');
 await nav('teacher/95');await click('[href="#istoria/team/95"]');await wait('[data-pack]');
 await snap('setup');
 for(const set of ['lesson','chapter-3','path-0']){
  await loc('[data-pack]').selectOption(set);await click('[data-begin]');
  const total=set==='lesson'?3:6;
  for(let i=0;i<total;i++){
    await wait('[data-side]');assert.ok(await loc('[data-reveal]').isDisabled());
    await click('[data-side="0"][data-v="0"]');await click('[data-side="1"][data-v="1"]');
    if(set==='lesson'&&!i)await snap('teams');
    await click('[data-reveal]');await click('[data-extra="0"]');
    if(set==='lesson'&&!i)await snap('proof');
    const pts=await loc('.hi-live b').allTextContents();assert.ok(Number(pts[0])>=i+1);
    await click('[data-accept]');
  }
  await wait('[data-rematch]');await click('[data-rematch]');
 }
 await nav('journal');await wait('[data-clear]');assert.match(await loc('main h1').innerText(),/0 из 102/);
 await click('[data-clear]');await click('[data-ok]');await nav('portrait/100');await wait('[data-note]');
 assert.equal(await loc('[data-note="0"]').inputValue(),'');
 console.log('published every label and completed three classroom games');
};
const routesTask=async({page,loc,wait,click,nav,snap})=>{
 const open=async suffix=>{
   await page.goto('about:blank');await page.goto(base+'?all#8-klass'+suffix);
   await wait('.kl');
 };
 await open('');
 await click('.kl-year[href="#istoria"]');await wait('.hi-feature');
 await click('.hi-class');await wait('.kl');await snap('class');
 for(const [name,lab] of [['verf','yards/38'],['ekaterina','coast/73'],['nalog','france/8']]){
   await open('/urok-'+name);
   await click('a[href="#istoria/work/'+lab+'"]');
   await wait('.hi-full main button');await click('main [data-back]');await wait('.hi-story h1');
 }
 await open('/urok-gonets');await click('a[href="#istoria/94"]');await wait('[data-part]');
 await nav('teacher/95');await wait('[data-print-more]');
 await page.evaluate(()=>{window.print=()=>{}});
 await click('[data-print-more]');assert.ok((await loc('.hi-print').innerText()).includes('вёрст'));
 await page.evaluate(()=>dispatchEvent(new Event('afterprint')));
 await nav('all');await wait('.hi-entry');
 for(const [word,n] of [['№ 94',94],['Версаль',8],['Шесть вёрст',95],['Калонн',8]]){
   await loc('.hi-query input').fill(word);
   assert.ok(await loc('.hi-results [href="#istoria/'+n+'"]').count(),word);
 }
 await nav('time');await wait('.histime-clock');await snap('clock');
 await nav('teacher/95');await wait('[data-board]');
 console.log('catalog, four seamless entries and classroom handouts OK');
};
const syncTask=async({page,nav,wait,loc,click,snap})=>{
 await wait('.hi-flat');
 const other=await page.context().newPage();
 try{
  await other.goto(base+'#istoria/portrait/98');await other.waitForSelector('[data-note]');
  await nav('project/94');await wait('[data-note]');
  await loc('[data-note="1"]').fill('Собрание');
  await other.locator('[data-note="4"]').fill('Вывод');
  await other.evaluate(()=>location.hash='#istoria/17');await other.waitForSelector('.hi-game');
  await page.reload();await wait('[data-note]');assert.equal(await loc('[data-note="1"]').inputValue(),'Собрание');
  await nav('portrait/98');await wait('[data-note]');assert.equal(await loc('[data-note="4"]').inputValue(),'Вывод');
  await nav('journal');await click('[data-clear]');await click('[data-ok]');
  await other.waitForSelector('[data-clear]');
  await other.evaluate(()=>location.hash='#istoria/project/94');await other.waitForSelector('[data-note]');
  assert.equal(await other.locator('[data-note="1"]').inputValue(),'');
 }finally{await other.close()}
 const start=Date.now();
 await nav('gonets');await wait('.hi-wait h2');
 assert.ok(Date.now()-start<39000);
 await snap('alternative');
 await click('.hi-wait a[href$="/95"]');await wait('.hi-question');
 console.log('multiple tabs and immediate offline fallback ok');
};
const rideTask=async({page,wait,click,nav,snap})=>{
 await wait('.hi-rider-frame iframe');
 const f=page.frames().find(f=>f.parentFrame());
 await f.waitForFunction(()=>window.__chrono?.firstFrame);
 await page.waitForFunction(()=>document.querySelector('.hi-rider-frame iframe').style.opacity==='1');
 await snap('road');
 if(await f.evaluate(()=>!!window.__chrono.guide)){
   await f.locator('.cg-sign').click();
   await f.evaluate(()=>{
    const a=window.__chrono,g=a.guide();
    for(let i=0;i<10500&&!g.offering;i++)g.advance(1/30);
    if(!g.offering)throw Error('Нет встречи');
    a.tour(0);
   });
   await f.locator('.cg-sign').click();
   await f.evaluate(()=>{
    const a=window.__chrono,g=a.guide();
    for(let i=0;i<10500&&!g.ended;i++)g.advance(1/30);
    if(!g.ended)throw Error('Нет вручения');
    a.tour(0);
   });
   await wait('.hi-after');await page.waitForTimeout(1100);await snap('end');
   await f.locator('.cg-bag').click();await wait('.hi-unobtrusive');
   assert.ok(!(await page.locator('.hi-after').isVisible()));await f.locator('.cp-close').click();
   await click('.hi-after a[href*="gazette"],a.hi-after');await wait('[data-option]');
   await nav('journal');await wait('.hi-rewards a.hi-won[href*="gonets"]');
 }else{await click('.hi-out');await wait('.hi-question')}
 console.log('ride ok');
};
try{
 if(mode==='main')for(const [w,h] of [[1440,900],[390,844],[844,390]])await check(w,h,shotsTask);
 if(mode==='all')await check(390,844,allTask);
 if(mode==='voices')for(const [w,h] of [[1366,768],[390,844],[844,390]])await check(w,h,voicesTask);
 if(mode==='extra')await check(1366,768,extraTask);
 if(mode==='routes')await check(1280,800,routesTask);
 if(mode==='sync')await check(1220,800,syncTask);
 if(mode==='lab')await check(1220,800,labTask);
 if(mode==='ride')await check(1280,720,rideTask);
 writeFileSync(join(dir,mode+'.json'),JSON.stringify({shots,errors},null,2));
 assert.deepEqual(errors,[]);console.log('OK',mode);
}finally{await browser.close()}
