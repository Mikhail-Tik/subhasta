'use strict';
// Verify what the complete site shows for an unprinted unit, an archived
// dimension, an object with a third axis, and a fully specified measurement.
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const fs=require('node:fs'),assert=require('node:assert/strict');
async function audit(){
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const base='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
 const out=process.env.OV_SHOTS;
 if(out)fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
 const page=await browser.newPage({reducedMotion:'reduce',colorScheme:'light'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
 try{
 await page.goto(base+'ru-malevich-black-square');
 await page.waitForSelector('.ov-size-note');
 let rendered=0;
 for(const lang of ['ru','en'])for(const theme of ['light','dark'])for(const width of [390,834,1440,1920]){
  if(await page.getAttribute('html','lang')!==lang)await page.click('#langBtn');
  await page.waitForSelector('html[lang='+lang+'] #v-onview');
  if(((await page.getAttribute('html','data-theme'))||'light')!==theme)await page.click('#themeBtn');
  await page.setViewportSize({width,height:920});
  for(const [id,other,kind]of [
    ['ru-malevich-black-square',null,'unit'],
    ['ru-chahal-popolo',null,'axes'],
    ['ru-serov-window',null,'archive'],
    ['ru-malevich-black-square-rm',null,'normal'],
    ['ru-malevich-black-square','ru-malevich-black-square-rm','unit'],
    ['ru-malevich-black-square-rm','ru-malevich-black-square','unit'],
    ['ru-serov-window','ru-serov-yusupova','archive'],
    ['ru-savrasov-rooks','ru-levitan-eternal-peace','unit'],
    ['ru-repin-storm-volga-1873','ru-repin-storm-volga-reworked','normal']]){
   const key=[lang,theme,width,id,other??'card'].join('-');
   await page.goto(base+(other?'compare/'+id+'/'+other:id));
   await page.waitForSelector(other?'.oc-stage':'#ov-record .ov-medium');
   await page.evaluate(()=>document.fonts.ready);
   const info=await page.evaluate(()=>({
     note:document.querySelector('.ov-size-note')?.innerText||'',
     medium:document.querySelector('.ov-medium')?.innerText||'',
     pair:document.querySelector('.oc-stage')?.textContent||'',
     archive:document.querySelectorAll('a[href^="https://web.archive.org/"]').length,
     overflow:document.documentElement.scrollWidth>innerWidth+1,links:document.querySelectorAll('.oc-entry').length,
     baseline:document.querySelector('.oc-stage')?.getBoundingClientRect().width||0
   }));
   assert.equal(!!info.note,kind!=='normal',key);assert(!info.overflow,key+' overflow');
   if(kind==='archive')assert(info.archive,key);
   if(kind==='axes'){assert(!info.links);assert(info.medium.includes('3,2')||info.medium.includes('3.2'));}
   if(other){
     assert.equal(info.pair.includes('*'),kind!=='normal',key);
     await page.locator('[data-oc-mode="1"]').evaluate(e=>e.click());
     const view=await page.evaluate(()=>({pair:document.querySelector('.oc-stage').textContent,delta:document.querySelector('.oc-delta').textContent}));
     assert.equal(view.pair.includes('*'),kind!=='normal',key);
     assert.equal(/Предполагаем|Assuming/.test(view.delta),kind!=='normal',key);
     if(await page.locator('[data-oc-guess]').count()){
       const result=await page.locator('[data-oc-guess]').first().evaluate(e=>{e.click();return document.querySelector('.oc-game [role=status]').textContent});
       assert.equal(/Предполагаем|Assuming/.test(result),kind!=='normal',key);
     }
   }
   if(out&&width===390&&((kind==='axes'&&!other)||(kind==='archive'&&other)||(id==='ru-malevich-black-square'&&other))){
     await page.evaluate(()=>window.scrollTo(0,0));
     await page.screenshot({path:out+'/'+key+'.jpg',quality:92});
   }
   rendered++;
  }
 }
 console.log('PASS ·',rendered,'card and comparison renders. Browser errors',errors.length);assert.deepEqual(errors,[]);
 }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
