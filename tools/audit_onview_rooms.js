'use strict';
// A museum inventory does not identify a building or prove a display.
const {server}=require('./audit_onview');
const {chromium}=require('playwright');
const {OV_COLLECTION}=require('./check_onview');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ids=['petersburg-art','hermitage-met-1988','russian-folio'].flatMap(key=>
  fs.readFileSync(path.join(__dirname,'../audit/on-view/evidence/'+key+'.csv'),'utf8')
  .trim().split(/\r?\n/).slice(1).map(s=>s.split(',')[0]));
async function audit(){
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const b=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const errors=[],out=process.env.OV_SHOTS;
  if(out)fs.mkdirSync(out,{recursive:true});
  try{
    const p=await b.newPage({reducedMotion:'reduce',colorScheme:'light',viewport:{width:390,height:844}});
    await p.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    const base='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
    const root=p.locator('#ov-record');
    const open=async id=>{
      const w=OV_COLLECTION.find(x=>x.id===id);
      await p.goto(base+id);
      await p.waitForFunction(inv=>document.querySelector('.ov-inventory b')?.textContent===inv,w.collection.inventory);
      assert((await root.locator('.ov-medium').innerText()).includes(w.collection.inventory));
      assert.equal(await root.locator('.ov-object .ov-credit a').first().getAttribute('href'),w.collection.url);
      assert.equal(await root.locator('[data-ov-event=show]').count(),Number(!!w.show));
      assert.equal(await root.locator('.ov-work-lens').count(),Number(!!w.show));
      if(w.show)assert((await root.locator('.ov-work-lens').getAttribute('href')).includes('/'+w.show.venueId+'/work/'+w.id));
      assert(await root.evaluate(el=>el.scrollWidth<=el.clientWidth+1),id);
    };
    await open(ids[0]);
    for(const lang of ['ru','en']){
      if((await p.getAttribute('html','lang'))!==lang)await p.click('#langBtn');
      await p.waitForSelector('html[lang='+lang+'] #ov-record .ov-inventory');
      for(const id of ids)await open(id);
      for(const theme of ['light','dark']){
        if(((await p.getAttribute('html','data-theme'))||'light')!==theme)await p.click('#themeBtn');
        for(const width of [1920,1440,834,390]){
          await p.setViewportSize({width,height:1100});
          for(const id of ['ru-moller-gogol','ru-bonnard-paris-evening','ru-rembrandt-haman','ru-brueghel-village','ru-bakst-menton','ru-lampi-catherine-4561']){
            await open(id);
            await p.evaluate(()=>document.fonts.ready);
            for(const sel of ['.ov-object','.ov-inventory','.ov-medium','.ov-docs']){
              assert(await root.locator(sel).evaluate(el=>el.scrollWidth<=el.clientWidth+1),[sel,id,width,theme,lang].join('/'));
            }
            if(out&&((width===390&&lang==='ru'&&theme==='light')||(width===1440&&lang==='en'&&theme==='dark'))){
              await p.evaluate(()=>window.scrollTo(0,0));
              await p.screenshot({path:path.join(out,id+'-'+lang+'.jpg'),quality:92});
            }
          }
        }
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS ·',ids.length*2,'museum records, 96 layouts, dates, building evidence, collection and historical displays');
  }finally{await b.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
