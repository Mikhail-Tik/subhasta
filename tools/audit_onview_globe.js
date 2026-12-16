'use strict';
// Repeated navigation must not keep a full backing store for every closed work.
// Use locators here: a retained Playwright ElementHandle can pin an entire record.
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const {OV_COLLECTION}=require('./check_onview');
const assert=require('node:assert/strict');

async function audit(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  try{
    const errors=[];
    const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    const session=await page.context().newCDPSession(page);
    async function counts(){
      await session.send('HeapProfiler.collectGarbage');
      return session.send('Memory.getDOMCounters');
    }
    const canvas=page.locator('#ov-record .ov-map canvas[data-center]');
    async function open(id){
      await page.goto(base+id);
      await canvas.waitFor({state:'attached'});
    }
    await open('hockney-pool');
    await page.evaluate(()=>document.fonts.ready);
    // Keep only one old canvas on purpose. Even if an external inspection
    // holds it, the detached surface must have released its pixel memory.
    await canvas.evaluate(node=>{window.oldGlobe=node;});
    await open(OV_COLLECTION[0].id);
    assert.deepEqual(await page.evaluate(()=>{
      const cv=window.oldGlobe;
      delete window.oldGlobe;
      return [cv.isConnected,cv.width,cv.height,cv.onkeydown,cv.onpointerdown];
    }),[false,0,0,null,null]);
    const before=await counts();
    const items=OV_COLLECTION.slice(1,201);
    for(const {id} of items)await open(id);
    const after=await counts();
    assert(after.nodes<before.nodes+1600,'detached articles accumulated across visits');
    assert(after.jsEventListeners<before.jsEventListeners+80,'old listeners survived closed cards');
    assert.equal(await canvas.count(),1);
    assert.deepEqual(errors,[]);
    console.log('PASS ·',items.length,'globe replacements · nodes',before.nodes,'→',after.nodes,
      '· listeners',before.jsEventListeners,'→',after.jsEventListeners);
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());

