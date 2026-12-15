'use strict';
const {chromium}=require('playwright');
const {server}=require('./audit_onview');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const shots=process.env.OV_SHOTS;
async function audit(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/index.html#onview/';
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  const errors=[];
  try{
    const p=await browser.newPage({colorScheme:'light',viewport:{width:1440,height:900},reducedMotion:'reduce'});
    p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
    p.on('pageerror',e=>{errors.push(e.stack);console.error(e.message);});
    p.setDefaultTimeout(7500);
    p.setDefaultNavigationTimeout(30000);
    const get=s=>p.locator(s),click=s=>get(s).first().click();
    await p.addInitScript(()=>{
      localStorage.setItem('subhasta.seen','true');
      window.checks={geo:0,camera:0,compass:0,stopped:0};
      window.allow=false;
      Object.defineProperty(navigator,'geolocation',{value:{
        watchPosition(ok,err){
          window.fix=(latitude,longitude,accuracy)=>ok({coords:{latitude,longitude,accuracy}});
          checks.geo++;if(!window.manualFix)setTimeout(()=>window.allow?ok({coords:{latitude:55.747,longitude:37.605,accuracy:9}}):err({}),20);
          return 41;
        },
        clearWatch(id){if(id===41)checks.stopped++;}
      }});
      DeviceOrientationEvent.requestPermission=async()=>{checks.compass++;return window.allow?'granted':'denied';};
      navigator.mediaDevices.getUserMedia=async options=>{
        checks.camera++;
        if(!window.allow||options.audio!==false)throw Error('denied');
        const canvas=document.createElement('canvas');
        window.stream=canvas.captureStream();
        canvas.getContext('2d').fillRect(20,20,200,100);
        if(window.delayed)await new Promise(res=>{window.finishVideo=res;});
        return window.stream;
      };
    });
    await p.goto(url+'lens/moscow/art/msk-pushkin-gallery');
    await p.waitForSelector('#ol-place article');
    await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    await p.waitForFunction(()=>document.querySelector('.ol .ov-map canvas').width>100);
    assert.deepEqual(await p.evaluate(()=>window.checks),{geo:0,camera:0,compass:0,stopped:0});
    const bridge=await get('#ol-place article').evaluate(e=>({...e.dataset}));
    assert.equal(bridge.venueId,'msk-pushkin-gallery');assert.equal(bridge.lensId,'art');assert(bridge.routeId&&Number(bridge.lat)>55);
    assert.equal(await get('.ol-links button:disabled').count(),2);
    // The globe follows the city. Nearby addresses and the diagram retain
    // the user's framing, even when motion is reduced.
    {
      const globe=get('.ol .ov-map canvas');
      const view=()=>globe.evaluate(c=>[c.dataset.center,c.dataset.zoom]);
      const home=await view();
      await click('.ol [data-ov-move="+"]');await globe.press('ArrowLeft');
      const manual=await view();
      assert.notEqual(manual[0],home[0]);assert.notEqual(manual[1],home[1]);
      await click('[data-ol-step="1"]');
      const venue=await get('#ol-place article').getAttribute('data-venue-id');
      assert.notEqual(venue,bridge.venueId);assert.deepEqual(await view(),manual);
      await click('[data-ol-layer=map]');
      assert.equal(await get('#ol-map .picked[aria-pressed=true]').getAttribute('data-ov-marker'),venue);
      await click('[data-ol-step="-1"]');
      assert.equal(await get('#ol-map .picked[aria-pressed=true]').getAttribute('data-ov-marker'),bridge.venueId);
      await click('[data-ol-layer=globe]');
      await p.waitForFunction(()=>document.querySelector('.ol .ov-map canvas').width>100);
      assert.deepEqual(await view(),manual);
      if(shots){
        fs.mkdirSync(shots,{recursive:true});
        await get('.ol .ov-map').screenshot({path:shots+'/camera-return.jpg',quality:92});
      }
      await globe.press('Home');assert.deepEqual(await view(),home);
    }
    const pointer=()=>get('#ol-pointer').getAttribute('transform');
    const initial=await pointer();
    await get('#ol-heading').fill('96');
    assert.notEqual(await pointer(),initial);
    for(const sensor of ['geo','camera','compass']){
      await click('#ol-'+sensor);
      await p.waitForFunction(()=>document.querySelector('.ol-message').textContent.length>0);
      assert.equal(await get('#ol-'+sensor).getAttribute('aria-pressed'),'false');
    }
    await p.evaluate(()=>window.allow=true);
    await click('#ol-geo');
    await p.waitForFunction(()=>document.querySelector('#ol-mode').textContent.includes('GPS'));
    await click('#ol-compass');
    await p.evaluate(()=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientationabsolute',{absolute:true,alpha:80})));
    await p.waitForFunction(()=>document.querySelector('.ol output').textContent==='280°');
    // Repeated bearings must not rewrite the readout. A fractional turn
    // still moves the pointer, even if rounded degrees stay unchanged.
    const motion=await p.evaluate(async()=>{
      const at=id=>document.getElementById('ol-'+id);
      const yaw=alpha=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientationabsolute',{absolute:true,alpha}));
      const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      const changes=[];
      const observe=new MutationObserver(list=>changes.push(...list));
      observe.observe(at('dial'),{attributes:true,attributeFilter:['transform']});
      for(const el of [at('mode'),at('angle'),at('range'),document.querySelector('.ol-heading output')]){
        observe.observe(el,{childList:true,characterData:true,subtree:true});
      }
      const pointer=()=>at('pointer').getAttribute('transform');
      const start=pointer();
      yaw(80);await tick();
      const idle=changes.splice(0).length;
      yaw(79.875);await tick();
      const fine=pointer()!==start&&at('dial').getAttribute('transform')==='rotate(-280.125)';
      const matrix=at('dial').getScreenCTM();
      const aligned=Math.abs(Math.atan2(matrix.b,matrix.a)*180/Math.PI-79.875)<.001;
      const text=changes.splice(0).filter(r=>r.target!==at('dial')).length;
      yaw(78);window.fix(55.747,37.605,9);yaw(75);await tick();await tick();
      observe.disconnect();
      return {idle,fine,aligned,text,turns:changes.filter(r=>r.target===at('dial')).length,last:at('heading').value};
    });
    assert.deepEqual(motion,{idle:0,fine:true,aligned:true,text:0,turns:1,last:'285'});
    await click('#ol-camera');
    await p.waitForSelector('#ol-video:visible');
    assert(!p.url().includes('55.747'));
    await click('[data-ov-layer="1"]');
    await p.waitForSelector('#ov-event-day');
    await p.waitForFunction(()=>window.stream.getTracks()[0].readyState==='ended');
    assert.equal(await p.evaluate(()=>checks.stopped),2);
    await p.goto(url+'plan/volkhonka');
    await click('.ol-enter');
    await p.waitForSelector('#ol-map:visible');
    assert.equal(await get('#ol-map .ov-locator').count(),3);
    assert.equal(await get('#ol-place article').getAttribute('data-venue-id'),'msk-pushkin-museum');
    assert.equal(await get('#ol-map .ow-trail').count(),1);
    await click('[data-ol-next]');
    assert.equal(await get('#ol-place article').getAttribute('data-venue-id'),'msk-pushkin-gallery');
    await click('[data-ol-step="1"]');
    await click('[data-ol-lens="books"]');
    assert.equal(await get('#ol-map .ov-locator').count(),3);
    assert.equal(await get('#ol-place article').getAttribute('data-venue-id'),'msk-ges-2');
    await click('#ol-geo');
    await p.waitForFunction(()=>document.querySelector('#ol-mode').textContent.includes('GPS'));
    assert.equal(await get('#ol-place article').getAttribute('data-venue-id'),'msk-ges-2');
    await click('#ol-map [data-ov-marker="msk-ges-2"]');
    assert.equal(await get('#ol-place article').getAttribute('data-venue-id'),'msk-ges-2');
    await p.evaluate(()=>window.delayed=true);
    await click('#ol-camera');
    await p.waitForFunction(()=>!!window.finishVideo);
    await p.goto(url+'hockney-pool');
    await p.waitForSelector('#ov-record');
    await p.evaluate(()=>window.finishVideo());
    await p.waitForFunction(()=>window.stream.getTracks()[0].readyState==='ended');
    await p.goto(url+'lens/saint-petersburg/books/spb-brodsky');
    await p.waitForSelector('#ol-list');
    if(shots)fs.mkdirSync(shots,{recursive:true});
    let samples=0;
    for(const lang of ['en','ru']){
      if(lang==='ru'){await click('#langBtn');await p.waitForSelector('html[lang=ru] #ol-list');}
      for(const theme of ['light','dark']){
        const current=await p.evaluate(()=>document.documentElement.dataset.theme||'light');
        if(current!==theme)await click('#themeBtn');
        for(const [width,height] of [[1920,1080],[1440,900],[834,1112],[390,844]]){
          await p.setViewportSize({width,height});
          for(const mode of ['globe','map']){
            await click('[data-ol-layer="'+mode+'"]');
            await p.evaluate(async()=>{await document.fonts.ready;window.scrollTo(0,0);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
            const faults=await p.evaluate(()=>{
              const issues=[];
              if(document.documentElement.scrollWidth>innerWidth+1)issues.push('body');
              for(const el of document.querySelectorAll('.ol-scope,.ol-readout,.ol-stage,.ol-switches,.ol button,.ov-head button,.ol-links,#ol-place')){
                if(el.scrollWidth>el.clientWidth+3)issues.push(el.className||el.innerText);
              }
              const pins=Array.from(document.querySelectorAll('.ol .ov-city-pin:not([hidden])'),e=>e.getBoundingClientRect()).filter(r=>r.width);
              for(const [j,a] of pins.entries())for(const b of pins.slice(j+1)){
                if(Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>1)issues.push('pin overlap');
              }
              return issues;
            });
            const label=[lang,theme,mode,width].join('-');
            if(faults.length)errors.push([label,faults]);
            if(shots)await p.screenshot({path:shots+'/'+label+'.jpg',quality:85,fullPage:true});
            samples++;
          }
        }
        const v=await p.evaluate(async()=>(await axe.run({include:['#v-onview']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes.slice(0,2).map(n=>n.target)]));
        if(v.length)errors.push(v);
      }
    }
    await get('#ol-city').selectOption('Moscow');
    for(const lens of ['hidden','art','history','books']){
      await click('[data-ol-lens="'+lens+'"]');
      assert.equal(await get('#ol-place article').getAttribute('data-lens-id'),lens);
    }
    for(const [slug,city] of [['nn-kremlin','Nizhny Novgorod'],['kazan-light','Kazan'],['ural-collectors','Yekaterinburg'],['saransk-theatre','Saransk'],['nsk-prospect','Novosibirsk'],['tul-stage','Tula']]){
      await p.goto(url+'plan/'+slug);
      await p.waitForFunction(c=>document.querySelector('#ow-city')?.value===c,city);
      await click('.ol-enter');
      await p.waitForSelector('#ol-jump');
      await click('#ol-jump');
      await p.waitForFunction(()=>document.querySelector('#ol-target').getBoundingClientRect().bottom<innerHeight);
      await click('[data-ov-layer="1"]');
      await p.waitForSelector('#ov-event-city');
      assert.equal(await get('#ov-event-city').inputValue(),city);
      assert(await get('[data-ov-programme]').count()>0);
    }
    for(const [slug,n] of [['saransk-theatre',2],['nn-kremlin',3],['spb-fontanka',4]]){
      await p.goto(url+'plan/'+slug);
      await click('.ol-enter');
      await p.waitForSelector('#ol-jump');
      assert.equal(await get('#ol-list button').count(),n);
      assert.match(await get('#ol-leg').textContent(),/^1 \//);
      const tasks=[];
      for(let i=0;i<n;i++){
        const ids=await get('[data-ol-task]').evaluateAll(bs=>bs.map(b=>b.dataset.olTask));
        tasks.push(...ids);
        for(const id of ids)await click('[data-ol-task="'+id+'"]');
        if(i<n-1)await click('[data-ol-next]');
      }
      assert.deepEqual(tasks,['0','1','2']);
      await click('#ol-tip > a');
      await p.waitForSelector('#ow-score');
      assert.match(await get('#ow-score').textContent(),/3 \/ 3/);
    }
    await p.evaluate(()=>{window.manualFix=true;});
    await p.goto(url+'lens/moscow/art/msk-pushkin-museum');
    await p.waitForSelector('[data-venue-id="msk-pushkin-museum"]');
    const publicView=p.url();
    await click('#ol-geo');
    await p.evaluate(()=>window.fix(59.942744,30.350289,4));
    assert.equal(await get('#ol-city').inputValue(),'Saint Petersburg');
    assert.equal(p.url(),publicView);
    assert(await get('#ol-pin').isVisible());
    await click('[data-ol-lens=books]');
    assert.equal(p.url(),publicView);
    await click('#ol-geo');
    assert.equal(p.url(),publicView);
    assert.equal(await get('#ol-place article').getAttribute('data-venue-id'),'msk-pushkin-museum');
    assert.equal(await get('#ol-pin').count(),0);
    await click('#ol-geo');
    await p.evaluate(()=>window.fix(59.942744,30.350289,4));
    const chosen=await get('#ol-place article').getAttribute('data-venue-id');
    await click('#ol-pin');
    assert.equal(p.url(),url+'lens/saint-petersburg/art/'+chosen);
    assert.equal(await get('#ol-pin').count(),0);
    await click('#ol-geo');
    assert.equal(p.url(),url+'lens/saint-petersburg/art/'+chosen);
    await click('#ol-geo');
    await p.evaluate(()=>window.fix(59.942744,30.350289,4));
    await click('[data-ol-lens=books]');
    assert.equal(p.url(),url+'lens/saint-petersburg/art/'+chosen);
    await click('[data-ol-id="spb-brodsky"]');
    assert.equal(p.url(),url+'lens/saint-petersburg/books/spb-brodsky');
    await click('#ol-geo');
    await p.goto(url+'events/msk-bashmet-mozart');
    await p.waitForSelector('#ov-feature .ov-event-lens');
    await click('[data-ov-layer="3"]');
    await p.waitForSelector('#ol-target');
    await click('#ol-geo');
    await p.evaluate(()=>window.fix(59.942744,30.350289,800000));
    assert.equal(await get('#ol-city').inputValue(),'Moscow');
    await p.evaluate(()=>window.fix(59.942744,30.350289,4));
    assert.match(p.url(),/moscow.*event\/msk-bashmet-mozart$/);
    await click('[data-ov-layer="1"]');
    await p.waitForSelector('#ov-feature .ov-event-lens');
    assert.match(p.url(),/events\/msk-bashmet-mozart$/);
    await p.goto(url+'lens/moscow/art/msk-pushkin-gallery/event/pushkin-fayet');
    await p.waitForSelector('#ol-list');
    await click('#ol-geo');
    await p.evaluate(()=>window.fix(55.727875,37.60164,5000));
    await get('[data-ol-id="msk-mamm"]').focus();
    await p.evaluate(()=>window.fix(55.745668,37.605123,28));
    assert.match(await get('#ol-precision').textContent(),/±15°/);
    assert.match(await get('#ol-spread').getAttribute('d'),/A85 85/);
    const cone=await get('#ol-spread').getAttribute('d');
    await p.evaluate(()=>window.fix(55.745668,37.605123,7));
    assert.match(await get('#ol-precision').textContent(),/±4°/);
    assert.notEqual(await get('#ol-spread').getAttribute('d'),cone);
    if(shots){
      await p.setViewportSize({width:390,height:1150});
      await p.evaluate(()=>window.scrollTo(0,0));
      await get('.ol-scope').screenshot({path:shots+'/precision.jpg',quality:90});
    }
    await p.evaluate(()=>window.fix(55.746668,37.605123,4));
    assert.equal(await get('#ol-list button').first().getAttribute('data-ol-id'),'msk-pushkin-gallery');
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.olId),'msk-mamm');
    assert.equal(await get('#ol-pointer').evaluate(n=>n.style.visibility),'hidden');
    assert.match(p.url(),/event\/pushkin-fayet$/);
    assert.equal(await get('#ol-spread').getAttribute('d'),null);
    assert.match(await get('#ol-precision').textContent(),/табличкой|street number/);
    await click('#ol-geo');
    assert.equal(await get('#ol-precision').textContent(),'');
    assert.equal(await get('#ol-spread').getAttribute('d'),null);
    await p.evaluate(()=>window.fix(NaN,0,-1));
    assert(!/NaN/.test(await get('#ol-origin').textContent()));
    await p.goto(url+'lens/saint-petersburg/books/spb-brodsky');
    await p.waitForSelector('#ol-place [data-venue-id="spb-brodsky"]');
    const walkLink=await get('.ol-links a').getAttribute('href');
    await click('[data-ov-layer="2"]');
    await p.waitForSelector('#ow-size');
    assert.equal(new URL(p.url()).hash,walkLink);
    assert.match(walkLink,/~books~/);
    await p.goto(url+'lens/moscow/art/msk-ges-2');
    await p.waitForSelector('#ol-compass');
    await p.evaluate(()=>{
      window.requests=0;
      DeviceOrientationEvent.requestPermission=()=>new Promise(resolve=>{
        window.requests++;window.grantCompass=()=>resolve('granted');
      });
    });
    await click('#ol-compass');
    assert.equal(await get('#ol-compass').getAttribute('aria-busy'),'true');
    await click('#ol-compass');
    const oldHeading=await get('#ol-heading').inputValue();
    await p.evaluate(async()=>{
      window.grantCompass();
      await new Promise(r=>requestAnimationFrame(r));
      window.dispatchEvent(new DeviceOrientationEvent('deviceorientationabsolute',{absolute:true,alpha:123}));
      await new Promise(r=>requestAnimationFrame(r));
    });
    assert.equal(await p.evaluate(()=>window.requests),1);
    assert.equal(await get('#ol-compass').getAttribute('aria-pressed'),'false');
    assert.equal(await get('#ol-compass').getAttribute('aria-busy'),null);
    assert.equal(await get('#ol-heading').inputValue(),oldHeading);
    const {OV_QUIZZES,OV_EVENTS,OV_WALKS}=require('./check_onview');
    let answered=0;
    for(const {routeId:slug,stops} of OV_WALKS){
      const questions=OV_QUIZZES[slug];
      // Observation slots follow the walk. Programme records stay with the venue.
      const slots=stops.length===2?[0,1,1]:stops.length===3?[0,1,2]:[1,2,3];
      await p.goto(url+'plan/'+slug);
      await p.waitForFunction(id=>document.querySelector('#ow-template')?.value===id,slug);
      if(shots&&['moscow-room-memory','petersburg-set-design','yar-volga','yar-governor-hill','tul-stage','spb-actors','paris-marais','msk-pocket-show','msk-arbat-fable','spb-gart-duet','spb-suitcase','spb-poem-score','kzn-two-banks','nn-winter-games','venice-drawing-glass','spb-fan-dream','venice-two-views','kzn-symbols','nn-original'].includes(slug)){
        await p.setViewportSize({width:1440,height:2000});
        await get('.ow-layout').screenshot({path:shots+'/'+slug+'.jpg',quality:90});
      }
      await click('.ol-enter');
      await p.waitForSelector('#ol-jump');
      const visited=[];
      for(let index=0;index<4;index++){
        const current=await get('#ol-place article').getAttribute('data-venue-id');
        if(await get('.ol-quiz').count()){
          await click('.ol-quiz summary');
          const rows=await get('.ol-quiz [data-question]').evaluateAll(rows=>rows.map(r=>Number(r.dataset.question)));
          for(const i of rows){
            const q=questions[i];
            const docs=(q.events||[]).map(id=>OV_EVENTS.find(e=>e.id===id).venueId);
            const address=i===2&&docs.length>1?stops[Math.max(...docs.map(id=>stops.indexOf(id)))]:docs[0]||stops[slots[i]];
            assert.equal(address,current,slug+' / '+i);
            const row=get('[data-question="'+i+'"]');
            const answerGroup=row.getByRole('group',{name:await row.locator('h4').textContent(),exact:true});
            assert.equal(await answerGroup.getByRole('button').count(),q.choices.length,slug+' / '+i);
            const proofs=get('[data-question="'+i+'"] a[href^="https://"]');
            assert(await proofs.count()>=q.works.length+(q.events?.length||0));
            if(slug==='yar-volga'&&!i){
              const urls=await proofs.evaluateAll(rows=>rows.map(a=>a.href));
              assert(urls.some(x=>x.includes('zh_4056/'))&&urls.some(x=>x.includes('zh-7928/')));
              assert(urls.includes('https://yarartmuseum.ru/exhibitions/ilya-repin/'));
            }
            answered++;
            await click('[data-question="'+i+'"] [data-answer="'+q.correct+'"]');
            visited.push(i);
          }
        }
        if(!await get('[data-ol-next]').count())break;
        await click('[data-ol-next]');
      }
      if(['kzn-two-banks','nn-winter-games','venice-drawing-glass','spb-fan-dream','venice-two-views','kzn-symbols','nn-original'].includes(slug)){
        assert.deepEqual(visited,[0,1,2],slug);
      }
      assert.deepEqual(visited.sort(),[0,1,2]);
      await click('#ol-tip > a');
      await p.waitForSelector('#ow-quiz-score');
      assert.match(await get('#ow-quiz-score').textContent(),/3 \/ 3/);
    }
    assert.equal(answered,3*OV_WALKS.length);
    await p.setViewportSize({width:390,height:844});
    await p.goto(url+'lens/moscow/history/msk-peredelkino');
    const railVisible=()=>p.waitForFunction(()=>{
      const list=document.querySelector('#ol-list'),current=list?.querySelector('[aria-pressed=true]');
      if(!current)return false;
      const a=list.getBoundingClientRect(),b=current.getBoundingClientRect();
      return b.top>=a.top-1&&b.bottom<=a.bottom+1;
    });
    await p.waitForSelector('#ol-place [data-venue-id="msk-peredelkino"]');
    await railVisible();
    await click('[data-ol-layer=map]');
    await p.setViewportSize({width:320,height:680});
    await railVisible();
    await get('#ol-list').evaluate(e=>{e.scrollTop=0;});
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await p.setViewportSize({width:390,height:844});
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    assert.equal(await get('#ol-list').evaluate(e=>e.scrollTop),0);
    const pins='#ol-map [data-ov-marker]';
    assert.equal(await get(pins+'[tabindex="0"]').count(),1);
    assert.equal(await get(pins+'[role=button]').count(),await get(pins).count());
    await get(pins+'[tabindex="0"]').focus();
    const firstPin=await get(pins).first().getAttribute('data-ov-marker');
    await p.keyboard.press('Home');
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.ovMarker),firstPin);
    assert(p.url().endsWith('/msk-peredelkino'));
    await p.keyboard.press('Enter');
    assert(p.url().endsWith('/'+firstPin));
    await railVisible();
    await p.keyboard.press('ArrowRight');
    assert.equal(await get(pins).nth(1).getAttribute('tabindex'),'0');
    await p.keyboard.press('Space');
    assert.equal(await get(pins).nth(1).getAttribute('aria-pressed'),'true');
    await p.goto(url+'lens/saint-petersburg/books/spb-brodsky');
    await p.waitForSelector('#ol-place [data-venue-id="spb-brodsky"]');
    await click('[data-ol-lens=history]');
    assert(p.url().endsWith('/history/spb-brodsky'));
    await p.goto(url+'lens/tokyo/books');
    await p.waitForSelector('#ol-all');
    await click('#ol-all');
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.olLens),'history');
    // A marker hidden on the far side must not keep an old pressed state.
    await click('[data-ol-layer=globe]');
    for(const city of ['New York','Tokyo']){
      await get('#ol-city').selectOption(city);
      await p.waitForFunction(name=>document.querySelector('.ol .ov-map .ov-city-pin[aria-pressed=true]:not([hidden])')?.dataset.ovCity===name,city);
      assert.equal(await get('.ol .ov-map .ov-city-pin[aria-pressed=true]').count(),1);
    }
    await p.goto(url+'plan/accademia-bridge');
    await click('.ol-enter');await click('[data-ol-next]');
    const section='#ol-tip .ol-quiz:not(.ol-listing)';
    if(!await get(section).evaluate(node=>node.open))await click(section+' summary');
    const source=section+' .ow-quiz-doc a[href*="#onview/events/"]';
    const returned=await get(source).first().getAttribute('href');
    await get(source).first().click();
    await p.waitForSelector('#ov-feature');
    await p.goBack();
    await p.waitForFunction(href=>document.activeElement?.getAttribute('href')===href,returned);
    const rect=await get(source).first().boundingBox();
    assert(rect&&rect.y>52&&rect.y<832);
    if(shots)await p.screenshot({path:shots+'/back-to-source.jpg',quality:91});
    const language=await p.getAttribute('html','lang');
    await click('#langBtn');
    await p.waitForFunction(old=>document.documentElement.lang!==old,language);
    await p.waitForSelector(section+'[open]');
    assert.deepEqual(await p.evaluate(async()=>(
      await axe.run({include:['#v-onview']},{runOnly:['heading-order']})).violations.map(v=>v.id)),[]);
    await p.setViewportSize({width:320,height:680});
    await p.goto(url+'lens/moscow/art/msk-pushkin-gallery/event/pushkin-food');
    await p.waitForSelector('#ol-jump:only-child');
    await click('#ol-jump');
    await p.waitForFunction(()=>document.activeElement.id==='ol-heading'&&document.querySelector('#ol-street').getBoundingClientRect().bottom<innerHeight);
    assert(p.url().endsWith('/event/pushkin-food'));
    const guest='join/spb-bdt-fontanka.spb-marina-gisich.spb-mariinsky.spb-new-holland~books~5~2026-12-26T13:00~~p1:spb-bdt-happiness.gisich-ragimov-dream.spb-zifergauz';
    await p.goto(url+guest);
    await click('.ol-enter');
    await p.waitForSelector('#ol-jump');
    for(const lang of ['ru','en']){
      if(await p.getAttribute('html','lang')!==lang)await click('#langBtn');
      await p.waitForSelector('html[lang='+lang+'] #ol-reference');
      for(const [width,height] of [[390,844],[320,680]]){
        await p.setViewportSize({width,height});
        await click('[data-ol-id=spb-bdt-fontanka]');
        await p.waitForFunction(()=>document.querySelector('#ol-leg').textContent.startsWith('1 / 4'));
        assert.equal(await get('#ol-delta').textContent(),lang==='ru'?'Старт':'Start');
        for(const ref of ['01','02','03']){
          await click('[data-ol-next]');
          await p.waitForFunction(n=>document.querySelector('#ol-reference').textContent.endsWith(n),ref);
          assert(await get('#ol-leg span:first-child').evaluate(node=>{
            const range=document.createRange();range.selectNodeContents(node);
            return range.getClientRects().length===1;
          }));
        }
        assert.match(await get('#ol-street').textContent(),/Адмиралтейского|Admiralty/);
        assert.match(await get('#ol-range').textContent(),/^528 /);
        assert.match(await get('#ol-leg').textContent(),/1[.,]29/);
        assert.equal(await get('[data-ol-id=spb-new-holland] span:last-child').textContent(),await get('#ol-range').textContent());
        await p.waitForFunction(()=>['#ol-target','#ol-street','#ol-reference','#ol-range','#ol-leg'].every(q=>{
          const el=document.querySelector(q),r=el.getBoundingClientRect();
          return r.top>50&&r.bottom<innerHeight&&el.scrollWidth<=el.clientWidth+1;
        }));
        if(shots)await p.screenshot({path:shots+'/admiralty-'+lang+'-'+width+'.jpg',quality:91});
        const selected=p.url();
        await click('[data-ol-leg-open]');
        await p.waitForSelector('.ol-passage[open] .ol-passage-head button:focus');
        assert.deepEqual(await get('.ol-passage [data-ov-marker] text').allTextContents(),['3','4']);
        assert.equal(await get('.ol-passage .ow-trail').count(),1);
        assert.equal(await get('.ol-passage .ol-passage-stop').count(),2);
        assert.match(await get('.ol-passage-length').textContent(),/528 /);
        assert.match(await get('.ol-passage-length').textContent(),/1[.,]29/);
        assert(await get('.ol-passage .ow-diff').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        const directions=new URL(await get('.ol-passage-link a').getAttribute('href'));
        assert.deepEqual([...directions.searchParams.keys()],['api','travelmode','origin','destination']);
        assert.equal(directions.searchParams.get('travelmode'),'walking');
        if(shots)await p.screenshot({path:shots+'/leg-'+lang+'-'+width+'.jpg',quality:91});
        if(width===320)await p.keyboard.press('Escape');
        else await click('.ol-passage-head button');
        await p.waitForSelector('.ol-passage',{state:'detached'});
        await p.waitForSelector('[data-ol-leg-open]:focus');
        assert.equal(p.url(),selected);
        await click('[data-ol-step="-1"]');
        assert.match(await get('#ol-reference').textContent(),/02$/);
        assert.match(await get('#ol-range').textContent(),/1[.,]03/);
      }
    }
    const meeting=p.url();
    const geoPaint=()=>get('#ol-geo').evaluate(b=>getComputedStyle(b).backgroundColor);
    const inactive=await geoPaint();
    await p.evaluate(()=>window.manualFix=true);
    await click('#ol-geo');
    await p.evaluate(()=>window.fix(59.92566,30.295962,8));
    assert.match(await get('#ol-reference').textContent(),/GPS ± 8/);
    await p.waitForFunction(color=>getComputedStyle(document.querySelector('#ol-geo')).backgroundColor!==color,inactive);
    assert.equal(await get('#ol-geo').getAttribute('aria-pressed'),'true');
    assert.match(await get('#ol-range').textContent(),/0 m/);
    assert.equal(p.url(),meeting);
    await click('#ol-geo');
    await p.waitForFunction(color=>getComputedStyle(document.querySelector('#ol-geo')).backgroundColor===color,inactive);
    assert.match(await get('#ol-reference').textContent(),/02$/);
    assert.match(await get('#ol-range').textContent(),/1[.,]03/);
    // A source opens its venue in one step. Neither a GPS fix nor a
    // different work at this museum may displace the chosen record.
    await p.setViewportSize({width:320,height:680});
    for(const [path,entry,venue] of [
      ['events/pushkin-food','.ov-event-lens','msk-pushkin-gallery'],
      ['ru-pushkin-van-loo-comedy','.ov-work-lens','msk-pushkin-museum']
    ]){
      await p.goto(url+path);
      await click(entry);
      await p.waitForSelector('#ol-heading:focus');
      assert.equal(await get('#ol-place article').getAttribute('data-venue-id'),venue);
      assert.equal(await get('#ol-back').getAttribute('href'),'#onview/'+path);
      assert(await get('.ol-facts a[href="#onview/'+path+'"]').count());
      for(const sel of ['#ol-target','#ol-back','#ol-heading'])assert(await get(sel).evaluate(el=>{
        const r=el.getBoundingClientRect();
        return r.top>52&&r.bottom<innerHeight&&r.width>0;
      }));
      if(shots)await p.screenshot({path:shots+'/'+(path.startsWith('events/')?'event':'record')+'-shortcut.jpg',quality:91});
      const recordURL=p.url();
      await click('#ol-geo');
      await p.evaluate(()=>window.fix(59.942744,30.350289,4));
      assert.equal(await get('#ol-place article').getAttribute('data-venue-id'),venue);
      assert.equal(p.url(),recordURL);
      await click('#ol-geo');
      await click('#ol-back');
      await p.waitForSelector(entry+':focus');
      assert.equal(p.url(),url+path);
    }
    await p.goto(url+'ru-serebryakova-peasants');
    await p.waitForSelector('#ov-record');
    assert.equal(await get('.ov-work-lens').count(),0);
    await p.goto(url+'lens/moscow/art/msk-pushkin-gallery/work/ru-pushkin-van-loo-comedy');
    await p.waitForSelector('#ol-target');
    assert.equal(await get('#ol-back').isVisible(),false);
    if(await p.getAttribute('html','lang')!=='ru')await click('#langBtn');
    await p.goto(url+'events/moscow');
    for(const back of [true,false]){
      await p.waitForSelector('.ov-event-lens');
      await get('#ov-event-search').fill('Искусство про еду');
      await get('#ov-event-day').fill('2026-12-26');
      const origin='.ov-event-lens[href*="pushkin-food"]';
      await click(origin);
      await p.waitForSelector('#ol-heading:focus');
      assert(!p.url().includes('2026-12-26'));
      if(back)await p.goBack();else await click('#ol-back');
      await p.waitForSelector(origin+':focus');
      assert.equal(await get('#ov-event-search').inputValue(),'Искусство про еду');
      assert.equal(await get('#ov-event-day').inputValue(),'2026-12-26');
    }
    // Public rendezvous cards cannot reissue an expired invitation or a host copy.
    const expired='msk-tretyakov-kadashi.msk-tretyakov-engineering.msk-tretyakov-lavrushinsky~books~4~2020-01-10T12:00~tretyakov-icon-symbolism-2026~92223333abcdefff~p1:tretyakov-bakst-2026.tretyakov-polenov-2026';
    const publicStop=url+'lens/moscow/art/msk-tretyakov-engineering/point/tretyakov-bakst-2026';
    await p.evaluate(()=>{
      window.posts=[];
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>posts.push(text)}});
      Object.defineProperty(navigator,'share',{value:async data=>posts.push(data)});
    });
    for(const path of ['walk/'+expired,'join/'+expired.replace('~92223333abcdefff','')]){
      await p.goto(url+path);
      await p.waitForSelector('.ol-enter');
      assert(await get('[data-ow=share]').isDisabled());
      await click('.ol-enter');
      await click('[data-ol-id=msk-tretyakov-engineering]');
      await click('[data-ol-lens=history]');
      const original=p.url();
      await click('#ol-meet');
      assert.equal(await get('.ol-url').textContent(),publicStop);
      assert(await get('.ol-preview').evaluate(el=>el.scrollWidth<=el.clientWidth));
      await p.keyboard.press('Escape');
      await p.waitForSelector('#ol-meet:focus');
      assert.deepEqual(await p.evaluate(()=>window.posts),[]);
      await click('#ol-meet');
      if(shots)await p.screenshot({path:shots+'/meeting-point.jpg',quality:90});
      await click('[data-ol-copy]');
      await click('[data-ol-send]');
      const [copied,shared]=await p.evaluate(()=>window.posts.splice(0));
      assert.equal(shared.url,publicStop);
      assert.equal(copied,shared.text+'\n'+publicStop);
      assert.doesNotMatch(copied,/\?|~|2020|92223333|books|history|kadashi|polenov|GPS/);
      await click('[data-ol-cancel]');
      assert.equal(p.url(),original);
      await click('#ol-route a');
      await p.waitForSelector('.ol-enter');
      assert.equal(p.url(),url+path);
      assert(await get('[data-ow=share]').isDisabled());
    }
    const beforePoint=await p.evaluate(()=>window.checks);
    await p.goto(publicStop);
    await p.waitForSelector('#ol-heading:focus');
    assert.equal(await get('#ol-place article').getAttribute('data-venue-id'),'msk-tretyakov-engineering');
    assert.equal(await get('#ol-back').getAttribute('href'),'#onview/events/tretyakov-bakst-2026');
    assert.equal(await get('#ol-meet:visible,#ol-route a,#ol-tip button,.ol-links a,.ol a[href*="/join/"],.ol a[href*="/walk/"]').count(),0);
    assert.deepEqual(await p.evaluate(()=>window.checks),beforePoint);
    await p.goto(url+'lens/moscow/art/msk-pushkin-gallery/point/tretyakov-bakst-2026');
    await p.waitForSelector('#ol-place [data-venue-id=msk-pushkin-gallery]');
    assert.equal(p.url(),url+'lens/moscow/art/msk-pushkin-gallery/point');
    assert.equal(await get('#ol-back:visible,.ol-facts').count(),0);
    const decoded=expired.replace('~92223333abcdefff','');
    for(const [venue,code] of [
      ['msk-tretyakov-engineering',expired+'/guest'],
      ['msk-tretyakov-engineering',decoded+'/guest/extra'],
      ['msk-pushkin-gallery',decoded+'/guest'],
      ['msk-tretyakov-engineering',decoded+'/guest/'],
      ['msk-tretyakov-engineering',decoded+'/owner']
    ]){
      await p.goto(url+'lens/moscow/books/'+venue+'/'+code);
      await p.waitForURL(url+'lens/point');
      await p.waitForSelector('.ol h2');
      assert.equal(await get('#ol-meet,.ol-enter,#ol-route,#ol-heading,.ol a[href*="/walk/"]').count(),0);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · '+answered+' paired challenges · '+samples+' field layouts, permission denial, GPS, true bearing, video tracks, deferred grant, route pins, public points, invalid guest codes, 4 lenses, axe');
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
