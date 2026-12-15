'use strict';
// OV_BEFORE may point at a local copy from the preceding commit. Both pages
// share Chromium, assets and the local HTTP server. Alternate order by round.
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
async function audit(){
  const bundles=[['current',fs.readFileSync(path.join(__dirname,'../docs/index.html'))]];
  if(process.env.OV_BEFORE)bundles.unshift(['before',fs.readFileSync(process.env.OV_BEFORE)]);
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const url='http://127.0.0.1:'+server.address().port+'/index.html';
  const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const runs=[],errors=[];
  try{
    for(let round=0;round<3;round++){
      if(round)bundles.reverse();
      for(const width of [1440,390])for(const [build,body] of bundles){
        const page=await browser.newPage({viewport:{width,height:width===390?844:900},locale:'ru-RU',reducedMotion:'reduce'});
        page.on('pageerror',e=>errors.push(e.message));
        page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
        await page.route(url,route=>route.fulfill({body,contentType:'text/html; charset=utf-8'}));
        await page.addInitScript(()=>{
          localStorage.setItem('subhasta.lang','ru');localStorage.setItem('subhasta.seen','true');
        });
        await page.goto(url+'#onview');
        await page.waitForSelector('html[lang=ru] .ov-gallery .ov-row');
        const record=await page.evaluate(async()=>{
          const $=s=>document.querySelector(s);
          const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          await document.fonts.ready;
          await paint();
          const timings={},items={};
          async function sample(label,action){
            const start=performance.now();
            action();
            await paint();
            timings[label]=Math.round(performance.now()-start);
            items[label]=$('#ov-list,#ov-agenda').childElementCount;
          }
          const type=(key,query)=>sample(key,()=>{
            const input=$('#ov-q,#ov-event-search');
            input.value=query;
            input.dispatchEvent(new Event('input',{bubbles:true}));
          });
          await type('galleryFirst','м');
          await type('galleryNarrow','моне');
          await type('galleryClear','');
          await sample('table',()=>$('[data-ov-mode="1"]').click());
          await type('tableFirst','м');
          await type('tableNarrow','моне');
          await type('tableClear','');
          await sample('calendar',()=>$('[data-ov-layer="1"]').click());
          await type('calendarFirst','м');
          await type('calendarNarrow','моск');
          await type('calendarClear','');
          return {timings,items};
        });
        runs.push({build,width,round,...record});
        await page.close();
      }
    }
    assert.deepEqual(errors,[]);
    for(const r of runs)assert.deepEqual(r.items,runs[0].items,'different result counts');
    const medians={};
    for(const [key] of bundles)for(const width of [1440,390]){
      const group=runs.filter(r=>r.build===key&&r.width===width);
      medians[key+'-'+width]=Object.fromEntries(Object.keys(runs[0].timings).map(k=>[k,group.map(r=>r.timings[k]).sort((a,b)=>a-b)[1]]));
    }
    console.log(JSON.stringify({chromium:browser.version(),unit:'ms',rounds:3,medians,items:runs[0].items,runs},null,2));
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
