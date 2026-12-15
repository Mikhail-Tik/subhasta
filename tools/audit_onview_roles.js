'use strict';
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const {OV_ROLE_DECKS,OV_PEOPLE}=require('./check_onview');
const assert=require('node:assert/strict');
const fs=require('node:fs');
async function audit(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const errors=[],dir=process.env.OV_SHOTS;
  if(dir)fs.mkdirSync(dir,{recursive:true});
  const base='http://127.0.0.1:'+server.address().port+'/index.html#onview';
  try{
    const context=await browser.newContext({colorScheme:'light',reducedMotion:'reduce'});
    const page=await context.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    const get=selector=>page.locator(selector);
    const jump=async hash=>{
      await page.goto(base+hash);
      await page.waitForSelector('.or-game');
    };
    await page.goto(base);
    await page.click('.op-open-game');
    await page.waitForSelector('.or-game');
    const language=async lang=>{
      if(await page.getAttribute('html','lang')!==lang)await page.click('#langBtn');
      await page.waitForSelector('html[lang='+lang+'] .or-game');
    };
    let n=0;
    for(const [li,lang] of ['ru','en'].entries()){
      await language(lang);
      for(const d of OV_ROLE_DECKS){
        await get('#or-set').selectOption(d.id);
        for(const [i,[work,right,wrong,,prompt]] of d.rounds.entries()){
          await page.waitForFunction(q=>document.querySelector('#or-question')?.textContent===q,prompt[li]);
          const pick=(li+i)%2?wrong:right;
          if(dir&&li===0&&i===0&&['gifts','sitters','scenery','music-in-the-studio','portraits-and-studies','studio','records'].includes(d.id)){
            await page.setViewportSize({width:1440,height:1700});
            await get('.or-game').screenshot({path:dir+'/'+d.id+'.jpg',quality:91});
          }
          if(dir&&i===1&&d.id==='winter-stage'){
            await page.setViewportSize({width:390,height:1610});
            await get('.or-game').screenshot({path:dir+'/winter-stage-'+lang+'.jpg',quality:93});
          }
          assert.equal(await get('.or-answers button').count(),2);
          const url=page.url();
          const proof=id=>OV_PEOPLE.find(p=>p.id===id).links.find(e=>e.workId===work);
          assert.equal(await get('.or-evidence a').getAttribute('href'),proof(right).url);
          await get('[data-or-pick="'+pick+'"]').click();
          assert.equal(page.url(),url);
          await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
          assert.equal(await page.evaluate(()=>document.activeElement.id),'or-result',work+' / '+lang);
          const text=await get('.or-proof p').allTextContents();
          assert.deepEqual(text.sort(),[proof(right).relation[li],proof(wrong).relation[li]].sort());
          assert((await get('#or-verdict').textContent()).includes(OV_PEOPLE.find(p=>p.id===right).name[li]));
          assert.equal(await get('.or-answers').count(),0);
          if(i<2)await page.click('.or-next');
          else{
            assert((await get('.or-end strong').textContent()).endsWith((li?1:2)+' / 3'));
            await page.click('#or-again');
            await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
            assert.equal(await page.evaluate(()=>document.activeElement?.id),'or-question');
            assert.equal(await get('.or-answers button').count(),2);
            assert.equal(await get('.or-turns [aria-current]').getAttribute('href'),'#onview/roles/'+d.id+'/'+d.rounds[0][0]);
          }
          n++;
        }
      }
    }
    await page.goto(base+'/ru-roerich-kiss');
    await page.click('.op-related .or-open');
    await page.waitForSelector('.or-answers');
    await page.click('[data-or-pick="vaslav-nijinsky"]');
    await page.reload();
    await page.waitForSelector('#or-result');
    await page.click('.or-proof a[href*="igor-stravinsky"]');
    await page.waitForSelector('.op-text');
    await page.goBack();
    await page.waitForFunction(()=>document.activeElement?.matches('.or-proof a[href*="igor-stravinsky"]'));
    await page.setViewportSize({width:320,height:680});
    await get('.or-next').focus();await page.keyboard.press('Enter');
    await page.waitForFunction(()=>document.activeElement?.id==='or-question');
    assert(await page.evaluate(()=>document.activeElement.getBoundingClientRect().top>=72&&
      document.querySelector('.or-answers button:last-child')?.getBoundingClientRect().bottom<=innerHeight));
    await page.click('.or-answers button');
    await page.goBack();
    await page.waitForFunction(()=>document.activeElement?.matches('.or-next'));
    assert((await get('.or-next').getAttribute('href')).endsWith('ru-serebryakova-snowflakes'));
    await page.goto(base+'/connections/igor-stravinsky/ivan-bilibin/1');
    await page.click('.on-proof .or-open');
    await page.waitForSelector('#or-result');
    await page.goBack();
    await page.waitForFunction(()=>document.activeElement?.matches('.on-proof .or-open'));
    await jump('/roles/stage/ru-roerich-kiss');
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    let views=0;
    for(const lang of ['ru','en']){
      await language(lang);
      for(const theme of ['dark','light']){
        if((await page.getAttribute('html','data-theme')||'light')!==theme)await page.click('#themeBtn');
        for(const [width,height] of [[1920,1080],[1440,900],[834,1112],[390,844],[320,720]]){
          await page.setViewportSize({width,height});
          await page.evaluate(()=>document.fonts.ready);
          for(const [name,path] of [['feedback','/roles/stage/ru-roerich-kiss'],['question','/roles/met/met-336615']]){
            await jump(path);
            await page.waitForSelector(name==='feedback'?'#or-result':'.or-answers');
            const fit=await page.evaluate(async()=>{
              await Promise.all([...document.querySelectorAll('.or-work img')].map(img=>img.decode()));
              return [...document.querySelectorAll('.or-game,.or-work,.or-top,.or-answers,.or-scene,.or-panel,.or-turns a,.or-answers button')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.className);
            });
            assert.deepEqual(fit,[],[name,lang,theme,width].join('/'));
            if(dir&&[390,1440].includes(width)){
              await page.evaluate(()=>window.scrollTo(0,0));
              await page.setViewportSize({width,height:2300});
              await get('.or-game').screenshot({path:dir+'/'+[name,lang,theme,width].join('-')+'.jpg',quality:92});
              await page.setViewportSize({width,height});
            }
            if(width===320||width===1440){
              const issues=await page.evaluate(async()=>(await axe.run({include:['.or-game']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes[0]?.target]));
              assert.deepEqual(issues,[]);
            }
            views++;
          }
        }
      }
    }
    const guest=await context.newPage();
    await guest.goto(base+'/roles/stage/ru-roerich-kiss');
    await guest.waitForSelector('.or-answers');
    await guest.close();
    assert.deepEqual(errors,[]);
    console.log('PASS ·',views,'game layouts,',n,'rounds, answers, sources, keyboard focus, replay, reload, return and separate tab');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());

