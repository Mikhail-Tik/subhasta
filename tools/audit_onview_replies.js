'use strict';
// Two separate devices. All share, clipboard and network calls are local doubles.
const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path');
const pageURL='http://127.0.0.1:43134/index.html',base=pageURL+'#onview/';
const code='msk-tretyakov-kadashi.msk-tretyakov-lavrushinsky.msk-tretyakov-engineering~art~2~2026-12-26T13:15~';
const shots=process.env.OV_SHOTS,html=fs.readFileSync(path.join(__dirname,'../docs/index.html'));
const errors=[];
async function device(browser,lang){
  const page=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',viewport:{width:390,height:844},timezoneId:'Pacific/Honolulu'});
  page.setDefaultTimeout(30000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.context().route('**/*',r=>{
    const url=r.request().url().split('#')[0];
    if(url===pageURL)return r.fulfill({body:html,contentType:'text/html;charset=utf-8'});
    if(url.endsWith('.json'))return r.fulfill({body:'{}',contentType:'application/json'});
    return r.fulfill({status:204});
  });
  await page.addInitScript(lang=>{
    localStorage.setItem('subhasta.seen','true');localStorage.setItem('subhasta.lang',lang);
    window.sent=[];window.copies=[];
    Object.defineProperty(navigator,'share',{value:async data=>{
      if(window.mode==='pending')return new Promise((_,fail)=>{window.cancel=()=>fail(new DOMException('Late','NotAllowedError'));});
      if(window.mode)throw new DOMException('Mock',window.mode);
      window.sent.push(data);
    }});
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{
      if(window.locked)throw new Error('Denied');
      window.copies.push(value);
    }}});
  },lang);
  await page.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
  return page;
}
async function exercise(browser,lang){
  const host=await device(browser,lang),guest=await device(browser,lang),ru=lang==='ru';
  const h=s=>host.locator(s),g=s=>guest.locator(s),share=page=>page.locator('[data-ow=share]').press('Enter');
  const reply=async decline=>{
    await g(decline?'[data-ow=decline]':'[data-ow=share]').press('Enter');
    return guest.evaluate(()=>window.sent.at(-1));
  };
  const count=()=>h('.ow-attend output').textContent();
  await host.goto(base+'walk/'+code);await h('#ow-size').waitFor();
  assert.equal(await h('[data-ow=decline]').count(),0);
  await share(host);
  const link=await host.evaluate(()=>window.sent.at(-1).url);
  assert.equal(link,base+'join/'+code);
  await h('[data-ow=plus]').click();
  assert.equal(await count(),'2 / 2');assert(await h('[data-ow=share]').isDisabled());
  await guest.goto(link);await g('#ow-reply-note').waitFor();
  assert.equal((await guest.getAttribute('html','lang')).split('-')[0],lang);
  assert.match(await g('#ow-reply-note').textContent(),ru?/до 2 человек/:/up to 2 people/);
  assert.equal(await g('.ow-attend,.ow-host-leads').count(),0);
  for(const theme of ['light','dark']){
    if((await guest.getAttribute('html','data-theme')||'light')!==theme)await g('#themeBtn').click();
    for(const width of [320,390,834,1440]){
      await guest.setViewportSize({width,height:844});
      assert(await g('.ow-ticket').evaluate(box=>[box,...box.querySelectorAll('.ow-actions,button')].every(node=>
        node.scrollWidth<=node.clientWidth+1&&node.getBoundingClientRect().right<=innerWidth+1)));
      if(width===390&&shots)await g('.ow-ticket').screenshot({path:shots+'/'+lang+'-'+theme+'.jpg',quality:92});
    }
  }
  await guest.setViewportSize({width:390,height:844});
  const memory=()=>guest.evaluate(()=>JSON.stringify(localStorage));
  const snapshot=await memory();
  await g('.ow-offer summary').press('Enter');await g('.ow-offer [value="1"]').check();
  assert.equal(await guest.evaluate(()=>window.sent.length),0);
  const yes=await reply(false),no=await reply(true);
  assert.equal(yes.url,link);assert.equal(no.url,link);assert.equal(no.title,yes.title);
  assert.match(yes.text,ru?/Могу провести наблюдение 02/:/I can lead observation 02/);
  assert.match(no.text,ru?/Не смогу прийти/:/I can’t make it/);
  assert.equal(no.text.split('\n').length,2);
  assert.equal(no.text.split('\n')[1],yes.text.split('\n')[1]);
  assert.match(no.text,/13:15 · (Москва|Moscow) · .* → .* → /);
  assert.equal(await memory(),snapshot);assert.equal(await count(),'2 / 2');
  await guest.evaluate(()=>{window.mode='AbortError';});
  await reply(true);assert.equal(await guest.evaluate(()=>window.copies.length),0);
  await guest.evaluate(()=>{window.mode='NotAllowedError';});
  await reply(true);
  const fallback=[no.title,no.text,no.url].join('\n');
  assert.deepEqual(await guest.evaluate(()=>window.copies),[fallback]);
  await guest.evaluate(()=>{window.mode='pending';window.locked=true;});
  await reply(false);
  await guest.evaluate(()=>{window.mode='NotAllowedError';});
  await reply(true);await g('.ow-ticket textarea').waitFor();
  await guest.evaluate(async()=>{window.cancel();await new Promise(requestAnimationFrame);});
  assert.equal(await g('.ow-ticket textarea').inputValue(),fallback);
  await g('.ow-offer [value="-1"]').check();assert(await g('.ow-ticket textarea').isHidden());
  await guest.evaluate(()=>{window.mode='';});
  assert.equal(await memory(),snapshot);
  await h('[data-ow=minus]').click();assert.equal(await count(),'1 / 2');
  for(let n=2;n<=10;n++){
    if(n>2)await h('#ow-size').selectOption(String(n));
    assert.equal(await count(),(n-1)+' / '+n);
    assert(await h('[data-ow=share]').isEnabled());
    await h('[data-ow=plus]').click();assert.equal(await count(),n+' / '+n);
    for(const action of ['plus','share','postcard'])assert(await h('[data-ow='+action+']').isDisabled());
  }
  await h('#ow-size').selectOption('9');assert.equal(await h('#ow-size').inputValue(),'10');
  await h('#ow-when').fill('2026-12-27T13:15');
  await h('[data-keep]').click();await h('.ow-change').waitFor({state:'detached'});
  assert.equal(await h('#ow-when').inputValue(),'2026-12-26T13:15');
  await h('#ow-when').fill('2026-12-27T13:15');await h('[data-fork]').click();
  await host.waitForURL(/27T13:15/);await h('#ow-size').waitFor();
  assert.equal(await count(),'1 / 10');await share(host);
  const next=await host.evaluate(()=>window.sent.at(-1).url);
  assert.equal(next,link.replace('~2~','~10~').replace('26T','27T'));
  await guest.goto(next);await g('#ow-reply-note').waitFor();
  assert.match(await g('#ow-reply-note').textContent(),ru?/до 10 человек/:/up to 10 people/);
  const changed=await reply(true);assert.equal(changed.url,next);assert.notEqual(changed.text,no.text);
  await host.goBack();await h('#ow-size').waitFor();assert.equal(await count(),'10 / 10');
  await guest.goto(link.replace('2026-12-26','2026-12-01'));await g('.ow-ticket [role=alert]').waitFor();
  assert(await g('[data-ow=decline]').isDisabled());assert(await g('[data-ow=share]').isDisabled());
  await guest.close();await host.close();
  console.log(lang,'PASS · 2–10, manual release, replies, cancelled share, stale fallback, date fork, four widths and two themes');
}
async function audit(){
  if(shots)fs.mkdirSync(shots,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  try{
    for(const lang of ['ru','en'])await exercise(browser,lang);
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
if(require.main===module)audit().catch(e=>{console.error(e);process.exitCode=1;});
