'use strict';
// Hold the old nodes here so that identity checks are independent of when
// Chromium decides to collect weak references. The site has no such root.
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const {ON_VIEW,OV_COLLECTION}=require('./check_onview');
const assert=require('node:assert/strict');
async function run(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const base='http://127.0.0.1:'+server.address().port+'/index.html#onview';
  const errors=[];
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.addInitScript(()=>{
      localStorage.setItem('subhasta.seen','true');
      localStorage.setItem('subhasta.lang','ru');
    });
    await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    await p.goto(base);
    const total=ON_VIEW.length+OV_COLLECTION.length;
    const list=()=>p.waitForSelector('#ov-list .ov-row');
    await p.waitForSelector('html[lang=ru] #ov-list .ov-row');
    const save=()=>p.evaluate(()=>{
      const list=document.querySelector('#ov-list');
      window.refs={list,rows:Array.from(list.children),inner:list.innerHTML};
      return list.childElementCount;
    });
    const verify=async(reuse,n,same=false)=>{
      await list();
      const result=await p.evaluate(()=>{
        const list=document.querySelector('#ov-list'),old=window.refs;
        const nodes=Array.from(list.children);
        return [nodes.length,nodes.filter((e,i)=>old.rows[i]===e).length,
          old.inner===list.innerHTML,new Set(nodes.map(el=>el.id)).size];
      });
      assert.equal(result[0],n);
      assert.equal(result[1],reuse?n:0);
      assert.equal(result[3],n);
      if(same)assert(result[2]);
    };
    const open=async()=>{
      await p.locator('#ov-list .ov-row').first().press('Enter');
      await p.waitForSelector('#ov-record');
    };
    const back=async()=>p.locator('#ov-record .ov-rail a').first().press('Enter');
    assert.equal(await save(),total);
    await open();await back();
    await verify(true,total,true);
    await p.fill('#ov-q','моне');
    const narrow=await save();
    assert(narrow>1&&narrow<total);
    await open();await back();
    await verify(true,narrow,true);
    await p.click('.ov-filters button[type=reset]');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'ov-q');
    assert.equal(await save(),total);
    await p.click('[data-ov-filter=images]');
    await p.click('.ov-filters button[type=reset]');
    await verify(true,total,true);
    await save();
    await p.clock.setFixedTime(new Date('2027-01-17T20:59:30Z'));
    await p.click('[data-ov-mode="1"]');
    await verify(false,total);
    await save();
    await open();
    // The retained list crosses midnight in Moscow while a detail is open.
    // All rows keep their identity, but stale status badges must be replaced.
    const work='#ov-ru-polenov-moscow-courtyard';
    assert(await p.evaluate(id=>window.refs.list.querySelector(id+' .ov-badge.current')!==null,work));
    await p.clock.setFixedTime(new Date('2027-01-17T21:00:01Z'));
    await back();await verify(true,total);
    assert.equal(await p.locator(work+' .ov-badge.ended').count(),1);
    assert.equal(await p.locator(work+' .ov-badge.current').count(),0);
    await save();
    await p.click('#langBtn');
    await p.waitForSelector('html[lang|=en] #ov-list .ov-row');
    await verify(false,total);
    await save();
    await p.evaluate(()=>{window.WeakRef=undefined;});
    await open();await back();
    await verify(false,total,true);
    assert.deepEqual(errors,[]);
    console.log('PASS ·',total,'rows, subset',narrow,'keyboard return, reset, language, date, layout and no WeakRef');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
