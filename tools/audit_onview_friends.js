'use strict';
// Two-interest recommendations have their own layout inside a disclosure.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const sizes=[[1920,1080],[1440,900],[834,1112],[390,844],[320,680]];
async function audit(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const base='http://127.0.0.1:'+server.address().port+'/index.html#onview/plan/';
  const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const errors=[];
  let count=0;
  try{
    const page=await browser.newPage({reducedMotion:'reduce',colorScheme:'light'});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    await page.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    await page.goto(base+'volkhonka');
    await page.waitForSelector('#ow-size');
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    for(const lang of ['en','ru']){
      if(!await page.locator('html[lang|='+lang+']').count())await page.click('#langBtn');
      await page.waitForSelector('html[lang|='+lang+'] .ow');
      for(const theme of ['light','dark']){
        if(await page.evaluate(()=>document.documentElement.dataset.theme||'light')!==theme)await page.click('#themeBtn');
        await page.goto(base+(theme==='light'?'volkhonka':'spb-fontanka'));
        await page.waitForFunction(route=>document.querySelector('#ow-template')?.value===route,theme==='light'?'volkhonka':'spb-fontanka');
        const pane=page.locator('.ow-find').first();
        if(!await pane.evaluate(el=>el.open))await pane.locator('summary').click();
        await page.click('[data-find=friends]');
        await page.click('[data-budget="30"]');
        await page.selectOption('#ow-first','books');
        await page.selectOption('#ow-second','hidden');
        await page.waitForSelector('[data-friend-pair]');
        const pick=page.locator('.ow-pair').first().locator('.ow-pick').first();
        await pick.locator('summary').click();
        await pick.locator('button').first().click();
        for(const [width,height] of sizes){
          await page.setViewportSize({width,height});
          const issues=await pane.evaluate(async el=>{
            await document.fonts.ready;
            const bad=[];
            for(const node of el.querySelectorAll('button,article,a,select,small,span')){
              const r=node.getBoundingClientRect();
              if(r.width&&(r.x<0||r.right>innerWidth+1||node.scrollWidth>node.clientWidth+2))bad.push(node.outerHTML.slice(0,115));
            }
            if(document.documentElement.scrollWidth>innerWidth+1)bad.push('overflow');
            return bad;
          });
          if(issues.length)errors.push([lang,theme,width,issues]);
          if(process.env.OV_SHOTS)await pane.screenshot({path:process.env.OV_SHOTS+'/'+[lang,theme,width].join('-')+'.jpg',quality:88});
          count++;
        }
        const violations=await page.evaluate(async()=>(await axe.run({include:['.ow-find[open]']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]));
        if(violations.length)errors.push([lang,theme,violations]);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · '+count+' two-interest layouts, Moscow and Saint Petersburg, RU/EN, both themes, axe');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
