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
        await page.selectOption('#ow-first','art');
        await page.selectOption('#ow-second','art');
        const next=page.locator('[data-ow-page="3"]');
        await next.click();
        const option=page.locator('.ow-pick').first();
        await option.locator('summary').click();
        const choice=option.locator('button').first();
        const id=await choice.getAttribute('data-choose-event');
        if(await choice.getAttribute('aria-pressed')!=='true')await choice.click();
        const marker=page.locator('.ow-pair').first();
        const tag=await marker.locator('[data-friend-pair]').getAttribute('data-friend-pair');
        await page.click('[data-ow-page="-3"]');
        assert.notEqual(await marker.locator('[data-friend-pair]').getAttribute('data-friend-pair'),tag);
        await next.focus();await page.keyboard.press('Enter');
        assert.equal(await marker.locator('[data-friend-pair]').getAttribute('data-friend-pair'),tag);
        assert.equal(await page.locator('[data-choose-event="'+id+'"][aria-pressed=true]').count(),1);
        assert(await page.evaluate(()=>document.activeElement.hasAttribute('data-ow-page')));
        await page.click('[data-budget="15"]');
        assert(await page.locator('[data-ow-page="-3"]').isDisabled());
        const violations=await page.evaluate(async()=>(await axe.run({include:['.ow-find[open]']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]));
        if(violations.length)errors.push([lang,theme,violations]);
      }
    }
    // An unconfirmed suggestion must never reach a new walk through
    // an earlier date. The pinned subject and original choice survive.
    await page.goto(base.replace('/plan/','/walk/')+'msk-pushkin-gallery.msk-pushkin-museum~art~4~2026-12-26T12:00~pushkin-food');
    await page.waitForSelector('#ow-pin',{state:'attached'});
    await page.locator('.ow-find').first().locator('summary').first().click();
    await page.click('[data-find=friends]');
    await page.selectOption('#ow-first','books');
    await page.selectOption('#ow-second','history');
    await page.click('[data-budget="30"]');
    await page.click('[data-ow-page="3"]');
    const card=page.locator('.ow-pair').filter({has:page.locator('[data-friend-pair="msk-pushkin-gallery.msk-scriabin"]')});
    const option=card.locator('[data-pick-at="msk-scriabin"]');
    const draft=card.locator('[data-friend-pair]');
    await option.locator('summary').click();
    await option.locator('[data-choose-event="msk-berezovsky-pupils"]').click();
    assert.match(await draft.getAttribute('href'),/msk-berezovsky-pupils/);
    const date=async day=>{
      await page.fill('#ow-when',day+'T12:00');
      await page.locator('#ow-when').blur();
      await page.waitForFunction(d=>location.hash.includes(d),day);
    };
    await date('2026-12-27');
    assert.equal(await card.locator('.ow-omitted').count(),1);
    const revised=await draft.getAttribute('href');
    assert(revised.includes('pushkin-food')&&!revised.includes('msk-berezovsky-pupils'));
    if(process.env.OV_SHOTS){
      await page.setViewportSize({width:1440,height:1700});
      await page.locator('.ow-find').first().screenshot({path:process.env.OV_SHOTS+'/date.jpg',quality:90});
    }
    await date('2026-12-26');
    assert.equal(await card.locator('.ow-omitted').count(),0);
    assert.match(await draft.getAttribute('href'),/msk-berezovsky-pupils/);
    // Keep the second exhibition without losing the artwork or mutating the host's invitation.
    for(const [lang,subject] of [['ru','ru-monet-luncheon-pushkin'],['en','pushkin-food']]){
      await page.setViewportSize({width:320,height:720});
      if(await page.getAttribute('html','lang')!==lang)await page.click('#langBtn');
      const url=base.replace('/plan/','/walk/')+'msk-pushkin-gallery.msk-pushkin-museum~art~4~2026-12-26T12:00~'+subject+
        '~p1:'+(lang==='ru'?'pushkin-food.':'')+'pushkin-japonism';
      await page.goto(url);
      await page.waitForSelector('#ow-keep',{state:'attached'});
      const panel=page.locator('.ow-find').first();
      if(!await panel.evaluate(d=>d.open))await panel.locator('summary').first().click();
      await page.click('[data-find=friends]');
      await page.selectOption('#ow-second','art');
      await page.click('[data-budget="30"]');
      const fixed=page.locator('#ow-keep');
      const links=()=>page.locator('[data-friend-pair]').evaluateAll(rows=>rows.map(a=>a.hash));
      assert.equal(await fixed.inputValue(),lang==='ru'?'':'pushkin-food');
      assert.equal(await fixed.locator('option').count(),3);
      await fixed.selectOption('');
      const firstPair=page.locator('.ow-pair').filter({has:page.locator('[data-friend-pair="msk-pushkin-gallery.msk-pushkin-museum"]')});
      const second=firstPair.locator('[data-pick-at="msk-pushkin-museum"]');
      await second.locator('summary').click();
      await second.locator('[data-choose-event="pushkin-japonism"]').click();
      assert(!(await firstPair.locator('[data-friend-pair]').getAttribute('href')).includes('pushkin-japonism'));
      await fixed.selectOption('pushkin-japonism');
      const choices=await links();
      assert.equal(choices.length,3);
      assert(choices.every(h=>h.includes('msk-pushkin-museum')&&h.includes('pushkin-japonism')));
      if(lang==='ru')assert(choices.every(h=>h.includes(subject)));
      else assert(choices.slice(1).every(h=>!h.includes('pushkin-food')));
      assert.equal(await panel.locator('[data-choose-event="pushkin-japonism"]:disabled').count(),3);
      assert.equal(page.url(),url);
      assert(await page.locator('#ow-keep-info').isVisible());
      for(const [width,height] of sizes){
        await page.setViewportSize({width,height});
        assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
        if(width===390&&process.env.OV_SHOTS){
          await page.locator('#ow-friends').screenshot({path:process.env.OV_SHOTS+'/fixed-'+lang+'.jpg',quality:92});
        }
      }
      await firstPair.locator('[data-friend-pair]').click();
      await page.waitForFunction(s=>location.hash===s,choices[0]);
      assert(await page.locator('[data-selected-event="pushkin-japonism"]').count());
      await page.goBack();
      await page.waitForFunction(s=>location.href===s&&document.querySelector('#ow-keep')?.value==='pushkin-japonism',url);
      assert(await panel.evaluate(d=>d.open));
      await fixed.selectOption('');
      assert(!(await firstPair.locator('[data-friend-pair]').getAttribute('href')).includes('pushkin-japonism'));
      assert.equal(page.url(),url);
    }
    // Last entry is visible in recommendations before creating a plan.
    for(const lang of ['ru','en']){
      if(await page.getAttribute('html','lang')!==lang)await page.click('#langBtn');
      const id='msk-tretyakov-lavrushinsky.msk-tretyakov-engineering';
      const url=base.replace('/plan/','/walk/')+id+'~art~4~2026-12-26T19:59~tretyakov-polenov-2026';
      await page.goto(url);
      await page.waitForSelector('#ow-pin',{state:'attached'});
      const pane=page.locator('.ow-find').first();
      if(!await pane.evaluate(el=>el.open))await pane.locator('summary').first().click();
      await page.click('[data-find=friends]');
      await page.selectOption('#ow-first','art');
      await page.selectOption('#ow-second','art');
      await page.click('[data-budget="30"]');
      const example=page.locator('.ow-pair').filter({has:page.locator('[data-friend-pair="'+id+'"]')});
      for(let pageNo=0;pageNo<25&&!await example.count();pageNo++)await page.click('[data-ow-page="3"]:enabled');
      const rows=example.locator('.ow-pair-time');
      assert.equal(await rows.count(),2);
      assert.deepEqual(await example.locator('time').allTextContents(),['19:59','20:01']);
      const risk=example.locator('.ow-pair-time[data-risk]');
      assert.equal(await risk.count(),1);
      assert.equal(await risk.getAttribute('data-arrival'),'after-last-entry');
      assert.match(await risk.locator('a').innerText(),/20:00/);
      const keys=()=>pane.locator('[data-friend-pair]').evaluateAll(as=>as.map(a=>a.dataset.friendPair));
      const list=await keys();
      const pick=example.locator('[data-pick-at="msk-tretyakov-engineering"]');
      await pick.locator('summary').click();
      const choice=pick.locator('[data-choose-event="tretyakov-bakst-2026"]');
      // Reopening the same host link restores the previous language's choices.
      if(await choice.getAttribute('aria-pressed')==='true')await choice.click();
      for(const active of [true,false,true]){
        await choice.click();
        assert.deepEqual(await keys(),list);
        assert.equal(await risk.count(),1);
        assert.equal((await example.locator('[data-friend-pair]').getAttribute('href')).includes('tretyakov-bakst-2026'),active);
      }
      await pick.locator('summary').click();
      for(const [width,height] of sizes){
        await page.setViewportSize({width,height});
        assert(await example.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
        if(width===390&&process.env.OV_SHOTS)await example.screenshot({path:process.env.OV_SHOTS+'/arrival-'+lang+'.jpg',quality:92});
      }
      assert.equal(page.url(),url);
      await example.locator('[data-friend-pair]').click();
      await page.waitForSelector('.ow-arrival[data-risk] time[datetime="2026-12-26T20:01"]');
    }
    // All three suggested pairs can be compared before the host leaves the current plan.
    for(const id of ['msk-tretyakov-lavrushinsky.msk-tretyakov-engineering','spb-rusmuseum-mikhailovsky.spb-rusmuseum-benois','kzn-hermitage.kzn-khazine','nn-art-xx.nn-gorky-drama']){
      const url=base.replace('/plan/','/walk/')+id+'~art~4~2026-12-26T12:00~';
      await page.goto(url);
      await page.waitForFunction(key=>document.querySelector('.ol-enter')?.getAttribute('href')?.includes(key),id);
      const pane=page.locator('.ow-find').first();
      await pane.locator('summary').first().click();
      await page.click('[data-find=friends]');
      await page.selectOption('#ow-first','art');
      await page.selectOption('#ow-second','art');
      await page.click('[data-budget="30"]');
      const previews=page.locator('.ow-option-leg details');
      assert.equal(await previews.count(),3);
      const links=()=>pane.locator('[data-friend-pair]').evaluateAll(rows=>rows.map(a=>a.hash));
      const before=await links();
      for(const item of await previews.all()){
        await item.locator('summary').click();
        assert.equal(await item.locator('.ow-trail').count(),1);
        assert.equal(await item.locator('.ow-guide').count(),0);
        const scale=item.locator('.ov-scale');
        assert.match(await scale.textContent(),/^\d+ [мm]$/);
        assert(await scale.evaluate(el=>{
          const line=el.ownerSVGElement.querySelector('.ov-ruler').getBBox();
          return el.getBBox().x>line.x+line.width+4;
        }));
        assert.equal(await item.locator('[data-ov-marker]').count(),2);
      }
      assert.deepEqual(await links(),before);
      assert.equal(page.url(),url);
      for(const [width,height] of sizes){
        await page.setViewportSize({width,height});
        assert(await previews.evaluateAll(rows=>rows.every(el=>el.scrollWidth<=el.clientWidth+1&&
          el.getBoundingClientRect().right<=innerWidth+1)));
      }
      await page.setViewportSize({width:1440,height:1900});
      const defects=await page.evaluate(async()=>(await axe.run({include:['.ow-find[open]']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes[0].target]));
      assert.deepEqual(defects,[]);
      if(process.env.OV_SHOTS)await pane.screenshot({path:process.env.OV_SHOTS+'/streets-'+id.slice(0,3).replace('-','')+'.jpg',quality:91});
    }
    // A pinned start with an unavailable second interest offers a deliberate
    // switch. The earlier meeting, group size and first programme must survive.
    const venice=base.replace('/plan/','/walk/')+'venice-rezzonico.venice-guggenheim~art~4~2026-12-26T11:00~venice-rubelli';
    const panelV=page.locator('.ow-find').first();
    for(const lang of ['en','ru']){
      await page.goto(venice);
      await page.waitForSelector('[data-selected-event=venice-rubelli]');
      if(!(await page.getAttribute('html','lang')).startsWith(lang))await page.click('#langBtn');
      await page.waitForSelector('html[lang|='+lang+'] #ow-size');
      if(!await panelV.evaluate(el=>el.open))await panelV.locator('summary').first().click();
      await page.click('[data-find=friends]');
      await page.selectOption('#ow-first','art');
      await page.selectOption('#ow-second','books');
      await page.click('[data-budget="15"]');
      assert.equal(await panelV.locator('[data-friend-pair]').count(),0);
      assert.equal(await page.locator('#ow-second').inputValue(),'books');
      assert.doesNotMatch(await panelV.innerText(),/открепите|unpin the event/i);
      await page.setViewportSize({width:390,height:844});
      await panelV.locator('[data-switch-interest=second][data-interest=history]').click();
      assert.equal(await page.locator('#ow-second').inputValue(),'history');
      assert(await page.locator('#ow-pin').isChecked());
      assert.equal(page.url(),venice);
      const first=panelV.locator('.ow-pair').first();
      assert.equal(await panelV.locator('.ow-pair:focus').count(),1);
      await page.waitForFunction(()=>{
        const card=document.querySelector('.ow-pair:focus');
        if(!card)return false;
        const y=card.getBoundingClientRect().top;
        return y>=0&&y<150;
      });
      assert.equal(await first.evaluate(el=>el.getAttribute('aria-labelledby').split(' ').filter(id=>el.contains(document.getElementById(id))).length),2);
      if(process.env.OV_SHOTS)await page.screenshot({path:process.env.OV_SHOTS+'/first-venice-'+lang+'.jpg',quality:92});
      for(const end of ['venice-guggenheim','venice-palazzo-grassi']){
        const key='venice-rezzonico.'+end;
        const link=page.locator('[data-friend-pair="'+key+'"]');
        assert((await link.getAttribute('href')).includes(key+'~art~4~2026-12-26T11:00~venice-rubelli'));
        const card=panelV.locator('.ow-pair').filter({has:link});
        assert.equal(await card.locator('.ow-pair-game').count(),1);
        assert.equal(await card.locator('.ow-chart').count(),1);
        for(const [width,height] of sizes){
          await page.setViewportSize({width,height});
          assert(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        }
      }
      if(process.env.OV_SHOTS){
        await page.setViewportSize({width:390,height:3100});
        await page.evaluate(()=>window.scrollTo(0,0));
        await panelV.screenshot({path:process.env.OV_SHOTS+'/venice-'+lang+'.jpg',quality:92});
      }
      await panelV.locator('[data-friend-pair="venice-rezzonico.venice-palazzo-grassi"]').click();
      await page.waitForSelector('.ow-question[data-question="2"]');
      assert.equal(await page.locator('[data-question]').count(),3);
      for(const event of ['armitage','kanwar']){
        await page.goto(base.replace('/plan/','/join/')+'venice-rezzonico.venice-palazzo-grassi~hidden~4~2026-12-26T11:00~venice-rubelli~p1:venice-'+event);
        await page.waitForSelector('[data-selected-event=venice-'+event+']');
        assert.equal(await page.locator('.ow-route-note').count(),Number(event==='armitage'));
        assert.equal(await page.locator('[data-question] a[href$="/venice-kanwar"]').count(),2);
        if(event==='armitage'){
          assert.equal(await page.locator('[data-check-event="venice-armitage"]').count(),1);
          if(process.env.OV_SHOTS)await page.locator('.ow-route-note').locator('..').screenshot({path:process.env.OV_SHOTS+'/two-listings-'+lang+'.jpg',quality:92});
        }
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · '+count+' two-interest layouts, Moscow and Saint Petersburg, RU/EN, both themes, axe');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
