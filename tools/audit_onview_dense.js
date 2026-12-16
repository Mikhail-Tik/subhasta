'use strict';
// Test the selected site's actual number, not only the bounding box of the SVG.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
async function audit(){
const phase=process.env.OV_SHOTS,doc=path.resolve('docs'),origin='https://example.invalid';
if(phase)fs.mkdirSync(phase,{recursive:true});
  const html=fs.readFileSync(path.join(doc,'index.html')),browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const errors=[];
  try{
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:680},colorScheme:'light',locale:'ru-RU',serviceWorkers:'block',reducedMotion:'reduce'});
  p.setDefaultTimeout(18000);p.setDefaultNavigationTimeout(50000);
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,220));errors.push(m.text())}});
  await p.context().route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(doc,'.'+u.pathname);
   if(u.origin===origin&&u.pathname==='/index.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:html});
   if(u.origin===origin&&/^\/(i18n|img|live|kb)\//.test(u.pathname)&&f.startsWith(doc+'/')&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f});
   return r.fulfill({contentType:'text/css',body:''})});
  await p.addInitScript(()=>{localStorage.setItem('subhasta.seen','true');localStorage.setItem('subhasta.lang','ru')});
  await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
  const url=origin+'/index.html#onview/',map=p.locator('#ol-map'),sel='#ol-map [data-ov-marker]',selector='#ol-map svg.ov-dense';
  const stats=[];
  await p.goto(url+'lens/moscow/history/msk-pushkin-museum');
  await p.waitForSelector('[data-ol-layer=map]');
  async function act(s){return p.locator(s).first().evaluate(b=>b.click())}
  for(const lang of ['ru','en']){
   if(await p.getAttribute('html','lang')!==lang){await act('#langBtn');await p.waitForSelector('html[lang='+lang+'] #ol-reference')}
   for(const theme of ['light','dark']){
   if((await p.getAttribute('html','data-theme')||'light')!==theme)await act('#themeBtn');
   await act('[data-ol-layer=map]');await p.waitForSelector(selector);
   for(const width of [320,390]){
    await p.setViewportSize({width,height:width===320?680:844});
    await map.scrollIntoViewIfNeeded();
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    if(phase)await map.screenshot({path:phase+'/'+[lang,theme,width].join('-')+'.jpg',quality:93});
    const row=await p.locator(selector).evaluate(svg=>{
     const g=[...svg.querySelectorAll('g[data-ov-marker]')];
     const marks=g.map(node=>node.querySelector('.ov-hit').getBoundingClientRect());
     const hit=marks.every((r,i)=>document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[data-ov-marker]')===g[i]);
     const text=g[0].querySelector('text');
     return {count:g.length,hit,px:parseFloat(getComputedStyle(text).fontSize)*svg.getScreenCTM().a,
       lines:svg.querySelectorAll('path[stroke-dasharray="2 2"]').length,
       sites:svg.querySelectorAll('.ol-site').length};
    });
    assert(row.hit&&row.count===row.sites&&row.count>=35&&row.lines===1&&row.px>=12,JSON.stringify(row));
    stats.push(row);
   }
   }
  }
  {
   const tests={};
   const checkSel=async()=>p.evaluate(()=>{
    const focus=document.activeElement?.dataset.ovMarker;
    const selector='#ol-map [data-ov-marker]',all=[...document.querySelectorAll(selector)];
    const active=all.find(el=>el.getAttribute('aria-pressed')==='true');
    const target=active.dataset.ovMarker;
    return {target,focus,tab:all.filter(el=>el.tabIndex===0).map(el=>el.dataset.ovMarker),label:active.getAttribute('aria-label'),n:all.length,url:location.hash}
   });
   const first=await p.locator(sel).first().getAttribute('data-ov-marker'),last=await p.locator(sel).last().getAttribute('data-ov-marker');
   const focus=async()=>p.locator(sel+'[tabindex="0"]').focus();
   for(const width of [320,390]){
    await p.setViewportSize({width,height:width===320?680:844});await map.scrollIntoViewIfNeeded();
    const index=p.locator(sel);await focus();
    const selected=(await checkSel()).target;
    await p.keyboard.press('End');let state=await checkSel();
    assert.equal(state.focus,last);assert.equal(state.target,selected);assert.deepEqual(state.tab,[last]);
    await p.keyboard.press('Space');state=await checkSel();assert.equal(state.target,last);assert.equal(state.focus,last);
    await p.keyboard.press('ArrowRight');state=await checkSel();assert.equal(state.focus,first);assert.equal(state.target,last);assert.deepEqual(state.tab,[first]);
    await p.keyboard.press('Enter');state=await checkSel();assert.equal(state.target,first);assert.equal(state.focus,first);
    await p.keyboard.press('ArrowLeft');assert.equal((await checkSel()).focus,last);
    await p.keyboard.press('Home');assert.equal((await checkSel()).focus,first);
    const tapId=await index.nth(7).getAttribute('data-ov-marker');
    await index.nth(7).tap();assert.equal((await checkSel()).target,tapId);
    tests[width]={keys:true,tap:tapId,first,last};
   }
   {
    const index=await p.evaluate(()=>{
     const measures=[];
     const groups=()=>[...document.querySelectorAll('#ol-map [data-ov-marker]')];
     for(let i=0;i<groups().length;i++){
      groups()[i].dispatchEvent(new MouseEvent('click',{bubbles:true}));
      const g=groups(),svg=g[i].ownerSVGElement,dot=svg.querySelectorAll('.ol-site')[i],fix=svg.querySelector('.ol-fix');
      const path=svg.querySelector('path[stroke-dasharray="2 2"]'),len=path.getTotalLength();
      const wrongDot=getComputedStyle(path).fill!=='none'||dot.cx.baseVal.value!==fix.cx.baseVal.value||dot.cy.baseVal.value!==fix.cy.baseVal.value;
      const occluded=g.some((el,j)=>{
        if(i===j)return false;
        const loc=el.querySelector('.ov-locator'),x=loc.cx.baseVal.value,y=loc.cy.baseVal.value,r=loc.r.baseVal.value;
        for(let at=0;at<len;at+=.5){const pt=path.getPointAtLength(at);if(Math.hypot(x-pt.x,y-pt.y)<r+.5)return true}return false;
      });
      measures.push({idx:i+1,selected:g[i].matches('.picked[aria-pressed=true]'),wrongDot,occluded,matchingName:document.querySelector('#ol-map .ow-row:last-child').textContent.trim()===g[i].getAttribute('aria-label'),size:Math.round(svg.getBoundingClientRect().height*100)/100});
     }return measures;
    });
    assert(index.every(it=>it.selected&&!it.wrongDot&&!it.occluded&&it.matchingName),JSON.stringify(index.filter(i=>!i.selected||i.occluded||!i.matchingName)));
    tests.index=index.length;
    const extra=[];
    for(const [city,lens] of [['Moscow','art'],['Moscow','hidden'],['Moscow','books'],['Saint Petersburg','art'],['Saint Petersburg','history']]){
     await p.locator('#ol-city').selectOption(city);
     await act('[data-ol-lens='+lens+']');await act('[data-ol-layer=map]');
     await p.waitForSelector('#ol-map svg.ol-indexed');
     const geo=await p.locator(selector).evaluate(svg=>{
      const masks=[...svg.querySelectorAll('path[fill="var(--ov-night)"]')].map(path=>path.getBBox());
      const sites=[...svg.querySelectorAll('.ol-site')],markers=[...svg.querySelectorAll('.ov-hit')];
      const bad=sites.filter(point=>masks.some(rect=>point.cx.baseVal.value>=rect.x-8&&point.cx.baseVal.value<=rect.x+rect.width+8&&point.cy.baseVal.value>=rect.y-8&&point.cy.baseVal.value<=rect.y+rect.height+8));
      const overlap=markers.some((p,i)=>markers.some((q,j)=>i!==j&&Math.hypot(p.cx.baseVal.value-q.cx.baseVal.value,p.cy.baseVal.value-q.cy.baseVal.value)<28));
      return {n:sites.length,masks:masks.length,overlap,covered:bad.length};
     });
     extra.push({city,lens,...geo});
     assert.equal(geo.masks,2);assert.equal(geo.overlap,false);assert.equal(geo.covered,0);
     if(phase)await map.screenshot({path:phase+'/'+city.replace(' ','-')+'-'+lens+'.png'});
    }
    tests.extra=extra;
   }
   await p.goto(url+'plan/volkhonka');await p.waitForSelector('.ol-enter');await act('.ol-enter');await p.waitForSelector('#ol-map:visible');
   assert.equal(await p.locator('#ol-map .ov-locator').count(),3);assert.equal(await p.locator('#ol-map .ow-trail').count(),1);
   assert.equal(await p.locator('#ol-map .ol-indexed').count(),0);
   await p.locator('#ol-map [data-ov-marker="msk-ges-2"]').tap();assert.equal((await checkSel()).target,'msk-ges-2');
   if(phase)await map.screenshot({path:phase+'/route.png'});tests.route=await checkSel();
   assert(tests.index>=35&&tests.extra.length===5);
  }
  assert.equal(stats.length,8);
  assert.deepEqual(errors,[]);
  console.log('PASS · 8 dense mobile layouts, all Moscow markers, five additional maps, touch, keyboard and Volkhonka');
  }finally{await browser.close()}
}
audit().catch(e=>{console.error(e);process.exitCode=1;});
