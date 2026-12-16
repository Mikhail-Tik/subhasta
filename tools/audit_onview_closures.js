'use strict';
// A previous date on the device must never override the calendar in Moscow.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {server}=require('./audit_onview');
async function audit(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const root='http://127.0.0.1:'+server.address().port+'/index.html#onview';
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const out=process.env.OV_SHOTS,errors=[];
  if(out)fs.mkdirSync(out,{recursive:true});
  try{
    const p=await browser.newPage({reducedMotion:'reduce',timezoneId:'America/Los_Angeles',viewport:{width:390,height:844}});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.addInitScript(()=>{localStorage.setItem('subhasta.seen','true');localStorage.setItem('subhasta.lang','ru');});
    await p.clock.setFixedTime(new Date('2026-12-17T21:30:00Z'));
    const get=s=>p.locator(s),pill=k=>get('[data-ov-filter="'+k+'"]').click();
    const comedy='ru-pushkin-van-loo-comedy',square='ru-malevich-black-square';
    const row=id=>get('#ov-list [data-ov-work="'+id+'"]');
    await p.goto(root);
    await p.waitForSelector('html[lang=ru] #ov-list');
    for(const lang of ['ru','en']){
      const closed=lang==='ru'?'Сегодня закрыто':'Closed today';
      if((await p.getAttribute('html','lang'))!==lang)await get('#langBtn').click();
      await p.waitForSelector('html[lang='+lang+'] #ov-list');
      for(const [utc,reopening] of [['17',false],['20',false],['21',true]]){
        await p.clock.setFixedTime(new Date('2026-12-'+utc+'T21:30:00Z'));
        await pill('all');
        const targets=utc==='17'?[comedy,'ru-pushkin-van-loo-tragedy','ru-pushkin-boucher-nativity']:[comedy,square];
        for(const id of targets){
          const label=await row(id).locator('.ov-badge').textContent();
          assert.equal(label===closed,!reopening,id+' '+utc+' '+label);
        }
        if(utc==='17'&&out){
          // Narrow the list before capturing. Rendering previously offscreen rows
          // in the full collection can shift the crop after scrollIntoView.
          await get('#ov-q').fill('Ж-742');
          await p.waitForFunction(()=>document.querySelectorAll('#ov-list [data-ov-work]').length===1);
          await row(comedy).scrollIntoViewIfNeeded();
          await p.evaluate(()=>document.fonts.ready);
          assert(await row(comedy).evaluate(el=>{
            const r=el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
          }));
          await row(comedy).screenshot({path:out+'/closed-'+lang+'.jpg',quality:92});
          await get('#ov-q').fill('');
        }
        await pill('current');
        for(const id of targets)assert.equal(await row(id).count(),Number(reopening),id+' '+utc);
        if(utc==='20'){
          await pill('permanent');
          assert.equal(await row(square).count(),1);
          assert.equal(await row(square).locator('.ov-badge').textContent(),closed);
        }
      }
      await p.clock.setFixedTime(new Date('2026-12-17T21:30:00Z'));
      await pill('all');
      await p.goto(root+'/'+comedy);
      await p.waitForSelector('#ov-record .ov-badge.scheduled');
      assert.equal(await get('#ov-record .ov-badge.scheduled').first().textContent(),closed);
      await p.goto(root);
      await p.waitForSelector('#ov-list');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · Moscow closure dates and reopening across a time-zone boundary in both languages');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
