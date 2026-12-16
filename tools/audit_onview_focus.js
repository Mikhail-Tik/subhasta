'use strict';
// Capture projected centres only in the test copy of the served HTML.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright');
const root=path.resolve('docs'),base='http://127.0.0.1:8900',errors=[];
async function audit(){
const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
try{
const p=await browser.newPage({viewport:{width:320,height:680},isMobile:true,hasTouch:true,locale:'ru-RU',colorScheme:'light',reducedMotion:'reduce',serviceWorkers:'block'});
p.setDefaultTimeout(22000);p.setDefaultNavigationTimeout(65000);
let html;p.on('pageerror',e=>{errors.push(e.stack);console.error(e.message)});p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,80))}});
await p.context().route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+u.pathname);
 if(u.origin===base&&u.pathname==='/index.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:html});
 if(u.origin===base&&/^\/(i18n|img|live|kb)\//.test(u.pathname)&&f.startsWith(root+'/')&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f});
 return r.fulfill({contentType:'text/css',body:''})});
await p.addInitScript(()=>{localStorage.setItem('subhasta.lang','ru');localStorage.setItem('subhasta.seen','true')});
await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
const click=sel=>p.locator(sel).first().evaluate(b=>b.click()),paint=()=>p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))));
const folder=process.env.OV_SHOTS;
for(const phase of ['light','dark']){
 const out=folder&&path.join(folder,phase);
 if(out)fs.mkdirSync(out,{recursive:true});
 await p.emulateMedia({colorScheme:"light"});
 html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('      const [x,y,d]=pin.p;',`      const [x,y,d]=pin.p;pin.el.dataset.xy=[x,y,d].join(',');`);
 const url=base+'/index.html?build='+phase+'#onview',data=[];
 const ready=async()=>{await p.waitForSelector('.ov-map:visible canvas[data-center]');await paint()};
 const go=async s=>{await p.goto(url+s);await ready()};
 const widths=[320,390];
 const sizes=async(width)=>{await p.setViewportSize({width,height:width===320?680:width===390?844:900});await paint()};
 async function chart(key,shoot=true){
  const map=p.locator('.ov-map:visible').first();await map.scrollIntoViewIfNeeded();await paint();
  if(out&&shoot)await map.screenshot({path:out+'/'+key+'.jpg',quality:94});
  const q=await map.evaluate(map=>{
   const box=e=>e.getBoundingClientRect(),$=s=>map.querySelector(s),cv=$('canvas'),base=box(cv);
   const pins=[...map.querySelectorAll('.ov-city-pin:not([hidden])')];
   const overlap=(a,b)=>Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.4&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>.4;
   const issue=[],covered=[],clipped=[],detail=[];
   const controls=[...map.querySelectorAll('.ov-zoom,.ov-legend,.ov-attribution')];
   for(const [i,p] of pins.entries()){
    const a=box(p),name=p.dataset.ovCity;
    if(a.y<base.y-.5||a.bottom>base.bottom+.5||a.left<base.left-.5||a.right>base.right+.5)issue.push('bounds '+name);
    for(const b of [...pins.slice(i+1),...controls])if(overlap(a,box(b)))issue.push('overlap '+name+' '+(b.dataset.ovCity||b.className));
    if(p.scrollWidth>p.clientWidth+1||p.scrollHeight>p.clientHeight+1)clipped.push(name);
    const tag=p.querySelector('span');
    if(tag&&box(tag).height>a.height+1)clipped.push(name+' text');
    if(p.matches('.active,.chosen')){
     const [x,y,d]=p.dataset.xy.split(',').map(Number);
     for(const e of [...pins,...controls]){const r=box(e);if(overlap({left:base.left+x-10,right:base.left+x+10,top:base.top+y-10,bottom:base.top+y+10},r))covered.push([name,e.dataset.ovCity||e.className])}
    }
    detail.push([name,Math.round(a.x-base.x),Math.round(a.y-base.y),Math.round(a.width),Math.round(a.height)]);
   }
   const c=$('.ov-city-pin.chosen:not([hidden])');
   return {width:innerWidth,w:map.clientWidth,h:map.clientHeight,lang:document.documentElement.lang,z:cv.dataset.zoom,center:cv.dataset.center,origin:map.dataset.origin,destination:map.dataset.destination,chosen:c?.dataset.ovCity,selectedStyle:c&&getComputedStyle(c).backgroundColor,font:parseFloat(getComputedStyle(pins[0]).fontSize),height:Math.min(...pins.map(e=>box(e).height)),zoom:box($('.ov-zoom button')).height,issues:issue,covered,clipped,detail,overflow:document.documentElement.scrollWidth-innerWidth};
  });
  data.push({key,...q});assert.deepEqual([...q.issues,...q.covered,...q.clipped],[],key);
  assert(!q.overflow&&q.zoom>=44&&q.font>=12&&(key.startsWith("detail")||q.height>=39),key);return q
 }
 async function scope(key){
  const el=p.locator('.ol-scope');await el.scrollIntoViewIfNeeded();
  if(out)await el.screenshot({path:out+'/'+key+'.jpg',quality:94});
  const state=await el.evaluate(el=>{
   const $=q=>el.querySelector(q),texts=[...el.querySelectorAll('#ol-cardinals text')],txt=texts[0],m=txt.getScreenCTM();
   const b=n=>n.getBoundingClientRect(),height=n=>b(n).height,radar=b($('.ol-radar'));
   const clipped=texts.filter(n=>b(n).top<radar.top-3||b(n).bottom>radar.bottom+3).length;
   return {cardinalPx:parseFloat(getComputedStyle(txt).fontSize)*m.a,clipped,radarH:radar.height,step:height($('[data-ol-step]')),slider:height($('#ol-heading')),sensor:height($('#ol-geo')),target:$('#ol-target').textContent,addr:$('#ol-street').textContent,range:$('#ol-range').textContent,mode:$('#ol-mode').textContent,pageOverflow:document.documentElement.scrollWidth-innerWidth};
  });data.push({key,...state});assert(!state.clipped&&!state.pageOverflow&&state.cardinalPx>=13,key);return state;
 }
 await go('');await p.waitForSelector('html[lang=ru] #ov-list');
 if(((await p.getAttribute('html','data-theme'))||'light')!==phase)await click('#themeBtn');
 assert.equal((await p.getAttribute('html','data-theme'))||'light',phase);
 for(const width of widths){await sizes(width);await chart('gallery-ru-'+width)}
 await sizes(320);const pin=n=>p.locator('.ov-city-pin[data-ov-city="'+n+'"]');
 {
  await pin('Paris').tap();await paint();assert.equal(await p.locator('#ov-city').inputValue(),'Paris');
  await pin('Paris').tap();await paint();assert.equal(await p.locator('#ov-city').inputValue(),'');
 }
 await pin('Paris').focus();await p.keyboard.press('Enter');await paint();
 assert.equal(await p.locator('#ov-city').inputValue(),'Paris');assert(await pin('Paris').evaluate(e=>document.activeElement===e));
 for(const width of widths){await sizes(width);await chart('paris-ru-'+width)}
 {
 const cv=p.locator('.ov-map canvas').first(),before=await cv.getAttribute('data-center');await cv.focus();await p.keyboard.press('ArrowRight');await paint();assert.notEqual(await cv.getAttribute('data-center'),before);
 await click('[data-ov-move="+"]');assert(Number(await cv.getAttribute('data-zoom'))>1.32);await click('[data-ov-move=Home]');await paint();assert.equal(await cv.getAttribute('data-center'),before);
 await click('[data-ov-step="1"]');assert.equal(await pin('Paris').getAttribute('aria-pressed'),'true');
 await sizes(320);await chart('next-ru-320');
 await go('/hockney-pool');const detail=await chart('detail-ru-320');assert.equal(detail.origin,'New York');assert.equal(detail.destination,'Paris');
 }
 await go('/lens/moscow/history/msk-pushkin-museum');
 for(const width of widths){await sizes(width);await chart('moscow-ru-'+width);await scope('scope-ru-'+width)}
 await click('[data-ol-layer=map]');
 for(const width of widths){
  await sizes(width);if(out)await p.locator('#ol-map').screenshot({path:out+'/dense-ru-'+width+'.png'});
  const sel='#ol-map [data-ov-marker]';assert.equal(await p.locator(sel).count(),35);
  assert.equal(await p.locator(sel+'[tabindex="0"]').count(),1);
  assert.equal(await p.locator(sel+'[aria-pressed=true]').getAttribute('data-ov-marker'),'msk-pushkin-museum');
 }
 await click('[data-ol-layer=globe]');await ready();await p.locator('#ol-city').selectOption('Paris');await paint();await chart('lens-paris-ru-'+widths.at(-1));
 {
  await click('#langBtn');await p.waitForSelector('html[lang=en] #ol-target');await click('[data-ol-layer=globe]');await ready();
  for(const width of [...widths,1440]){
   await sizes(width);
   for(const [i,city] of ['Paris','Saint Petersburg','London','Venice','Moscow'].entries()){
    if(await p.locator('#ol-city option[value="'+city+'"]').count())await p.locator('#ol-city').selectOption(city);else continue;
    await paint();const q=await chart('lens-'+i+'-en-'+width,i<=1);assert.equal(q.chosen,city);
   }
   await scope('scope-en-'+width)
  }
  await sizes(320);await click('#langBtn');await p.waitForSelector('html[lang=ru] #ol-target');
 }
 await p.goto(url+'/plan/volkhonka');await p.waitForSelector('.ol-enter');await click('.ol-enter');await p.waitForSelector('#ol-map .ow-trail');
 for(const width of widths){await sizes(width);await scope('route-ru-'+width);if(out)await p.locator('#ol-map').screenshot({path:out+'/path-ru-'+width+'.png'})}
 assert.equal(await p.locator('#ol-map .ov-locator').count(),3);assert.equal(await p.locator('#ol-map .ow-trail').count(),1);
 await p.locator('#ol-map [data-ov-marker="msk-ges-2"]').tap();
 const route=await scope('ges-ru-'+widths.at(-1));assert(route.target.includes('ГЭС'));
 {
  await sizes(320);
  const last=await p.locator('#ol-target').textContent();
  await p.locator('[data-ol-step="-1"]').tap();assert.notEqual(await p.locator('#ol-target').textContent(),last);
  await p.locator('[data-ol-step="1"]').tap();assert.equal(await p.locator('#ol-target').textContent(),last);
  const rotation=await p.evaluate(()=>{
   const q=document.querySelector('#ol-heading'),box=document.querySelector('.ol-radar').getBoundingClientRect(),labels=[...document.querySelectorAll('#ol-cardinals text')];
   let issues=0;
   for(let h=0;h<360;h+=5){
    q.value=h;q.dispatchEvent(new Event('input',{bubbles:true}));
    for(const text of labels){const r=text.getBoundingClientRect();
     if(r.top<box.top-4||r.bottom>box.bottom+4||r.left<box.left||r.right>box.right)issues++}
   }
   return {samples:72*labels.length,issues};
  });assert.equal(rotation.issues,0);
  await p.emulateMedia({reducedMotion:'no-preference'});await click('[data-ol-layer=globe]');await ready();
  const canvas=p.locator('.ol-left canvas').first();await canvas.scrollIntoViewIfNeeded();await paint();
  const init=await canvas.getAttribute('data-center'),rect=await canvas.boundingBox();
  await p.mouse.move(rect.x+rect.width*.49,rect.y+rect.height*.68);await p.mouse.down();
  await p.mouse.move(rect.x+rect.width*.67,rect.y+rect.height*.51,{steps:4});await p.mouse.up();await paint();
  const moved=await canvas.getAttribute('data-center');assert.notEqual(moved,init);
  await p.locator('.ol-left [data-ov-move=Home]').tap();
  await p.waitForFunction(init=>document.querySelector('.ol-left canvas')?.dataset.center===init,init);
  await p.emulateMedia({reducedMotion:'reduce'});
  await go('/hockney-pool');
  const items=["ru-aivazovsky-ninth-wave", "ru-vangogh-arles-arena", "ru-gauguin-fayet-self-portrait", "ru-gauguin-great-buddha", "ru-gauguin-ruperupe", "ru-gauguin-ford", "ru-gauguin-still-life-parrots", "ru-matisse-tableware-fruit", "ru-kandinsky-composition-vii", "ru-polenov-moscow-courtyard", "ru-polenov-grandmothers-garden", "ru-fedotov-major"],meta=[];
  for(const id of [...items,'hockney-pool']){
    await p.evaluate(()=>{window.prevCv=document.querySelector('#ov-record .ov-map canvas')});
    await p.goto(url+'/'+id);
    await p.waitForFunction(()=>!window.prevCv.isConnected&&document.querySelector('#ov-record .ov-map canvas')?.dataset.center);
    const info=await p.evaluate(()=>{const c=window.prevCv;delete window.prevCv;return [c.isConnected,c.width,c.height,c.onkeydown,c.onpointerdown,document.querySelectorAll('#ov-record .ov-map canvas').length]});
    assert.deepEqual(info,[false,0,0,null,null,1]);meta.push({id,released:true});
  }
  assert.equal(data.length,32);console.log('Verified compass, real drag, home and',meta.length,'released globes');
 }
}
assert.deepEqual(errors,[]);console.log('PASS · 64 mobile and touch layouts, both themes, labels, compass, pointer, keyboard and canvas disposal');
}finally{await browser.close()}
}
audit().catch(e=>{console.error(e);process.exitCode=1;});
