'use strict';
// A test double captures share requests without sending anything outside Chromium.
const {server}=require('./audit_onview');
const {OV_VENUES,OV_LENSES,OV_WALKS}=require('./check_onview');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');

async function audit(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const base='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
  const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const errors=[],dir=process.env.OV_SHOTS;
  let replies=0;
  if(dir)fs.mkdirSync(dir,{recursive:true});
  try{
    const page=await browser.newPage({reducedMotion:'reduce',colorScheme:'light',viewport:{width:390,height:844}});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.addInitScript(()=>{
      localStorage.setItem('subhasta.seen','true');
      window.sends=[];window.copies=[];
      Object.defineProperty(navigator,'share',{value:async data=>{
        if(window.failure)throw new DOMException('Not sent',window.failure);
        window.sends.push(data);
      }});
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
        if(window.noCopy)throw new Error('Denied');
        window.copies.push(text);
      }}});
    });
    await page.goto(base+'plan/volkhonka');
    await page.waitForSelector('#ow-size');
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    for(const lang of ['en','ru']){
      if(lang==='ru'){await page.click('#langBtn');await page.waitForSelector('html[lang=ru] .ow');}
      for(const theme of ['light','dark']){
        if(await page.evaluate(()=>document.documentElement.dataset.theme||'light')!==theme)await page.click('#themeBtn');
        for(const route of ['ostozhenka','volkhonka','accademia-bridge']){
          const {stops}=OV_WALKS.find(p=>p.routeId===route);
          const slots=stops.length===2?[0,1,1]:stops.length===3?[0,1,2]:[1,2,3];
          for(const {lensId} of OV_LENSES){
            const url=base+'join/'+stops.join('.')+'~'+lensId+'~6~2030-06-08T11:00~';
            await page.goto(url);
            await page.waitForFunction(id=>document.querySelector('.ow-offer')&&location.hash.includes('~'+id+'~'),lensId);
            await page.locator('.ow-offer summary').click();
            const result=await page.evaluate(async()=>{
              const share=document.querySelector('[data-ow=share]');
              const rows=[...document.querySelectorAll('.ow-offer input')];
              const start=JSON.stringify(localStorage);
              const data=[];
              for(const input of rows){
                const n=window.sends.length;
                input.click();
                if(!input.checked||n!==window.sends.length||window.copies.length)throw new Error('implicit reply');
                share.click();await Promise.resolve();
                if(window.sends.length!==n+1)throw new Error('incorrect number of replies');
                data.push(window.sends.at(-1));
              }
              return {data,unchanged:JSON.stringify(localStorage)===start,fits:document.documentElement.scrollWidth<=innerWidth+1};
            });
            assert(result.unchanged&&result.fits);
            assert.equal(result.data.length,4);
            const first=result.data[0];
            assert.equal(first.url,url);
            assert.equal(first.text.split('\n').length,2);
            for(const [i,item] of result.data.slice(1).entries()){
              const venue=OV_VENUES.find(v=>v.venueId===stops[slots[i]]);
              assert.equal(item.url,url);
              assert.equal(item.title,first.title);
              assert.equal(item.text,first.text+'\n'+(lang==='ru'?'Могу провести наблюдение ':'I can lead observation ')+'0'+(i+1)+' · '+venue.name[lang==='ru'?0:1]);
            }
            replies+=4;
            if(lensId==='books'&&route==='volkhonka'){
              const issues=await page.evaluate(async()=>{
                const report=await window.axe.run({include:['.ow-ticket']});
                return report.violations.filter(v=>['critical','serious'].includes(v.impact)).map(v=>v.id);
              });
              assert.deepEqual(issues,[]);
              if(dir)await page.locator('.ow-ticket').screenshot({path:dir+'/'+lang+'-'+theme+'.jpg',quality:90});
            }
          }
        }
      }
    }
    // The same guest link should be readable at phone, tablet and desktop sizes.
    const guestLink=page.url();
    const screens=[];
    for(const lang of ['ru','en']){
      if(lang==='en'){await page.click('#langBtn');await page.waitForSelector('html:not([lang=ru]) .ow');}
      for(const theme of ['light','dark']){
        if(await page.evaluate(()=>document.documentElement.dataset.theme||'light')!==theme)await page.click('#themeBtn');
        await page.goto(base+'walk/msk-tretyakov-kadashi.msk-tretyakov-lavrushinsky.msk-tretyakov-engineering.msk-pushkin-gallery~art~10~2030-06-05T16:30~ru-vangogh-prison-courtyard~1234567890abcdef');
        await page.waitForSelector('#ow-when');
        await page.click('[data-ow=share]');
        const link=await page.evaluate(()=>window.sends.at(-1).url);
        assert(!link.includes('1234567890abcdef'));
        if(!await page.locator('.ow-zoom-qr').isVisible())await page.click('[data-ow=postcard]');
        await page.click('.ow-zoom-qr');
        for(const width of [320,390,834,1440,1920]){
          await page.setViewportSize({width,height:width<500?844:1000});
          const qr=page.locator('.ow-scan svg');
          const geometry=await qr.boundingBox();
          assert(geometry.width>190&&Math.abs(geometry.width-geometry.height)<=1);
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
          const name=[lang,theme,width].join('-')+'.png';
          if(dir)await qr.screenshot({path:dir+'/'+name});
          screens.push({name,link});
        }
        await page.click('[data-ow=postcard]');
        await page.setViewportSize({width:390,height:844});
      }
    }
    if(dir)fs.writeFileSync(dir+'/scan.json',JSON.stringify(screens));
    await page.goto(guestLink);
    await page.click('.ow-offer summary');
    await page.locator('.ow-offer input[value="2"]').check();
    const send=()=>page.click('[data-ow=share]');
    await page.evaluate(()=>{window.failure='AbortError';});
    await send();
    assert.equal(await page.evaluate(()=>window.copies.length),0);
    await page.evaluate(()=>{window.failure='NotAllowedError';});
    await send();
    const fallback=await page.evaluate(()=>window.copies[0]);
    assert(fallback.includes('03 · ')&&fallback.includes(page.url()));
    await page.evaluate(()=>{window.noCopy=true;});
    await send();
    await page.waitForSelector('.ow-ticket textarea:visible');
    assert.equal(await page.locator('.ow-ticket textarea').inputValue(),fallback);
    assert.deepEqual(errors,[]);
    console.log('PASS · '+replies+' invitation replies, '+screens.length+' scan views, opt-in, unchanged URL and storage, accessibility, cancel, copy, manual fallback');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
