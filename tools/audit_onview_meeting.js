'use strict';
// All requests are mocked. Scan the public stop on a fresh device with no saved walk.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {chromium}=require('playwright');
const root='https://example.test/index.html',base=root+'#onview/',shots=process.env.OV_SHOTS;
const html=fs.readFileSync(path.resolve(__dirname,'../docs/index.html'));
const qr=vm.runInNewContext(fs.readFileSync(require.resolve('../src/onview_qr.js'),'utf8')+'\novQr;');
const walk='spb-samoilov.spb-sheremetev-palace~history~4~2026-12-27T14:40~spb-samoilov-ball~p1:spb-sheremetev-fir';
const stop=base+'lens/saint-petersburg/art/spb-sheremetev-palace/point/spb-sheremetev-fir';
const doc=day=>'https://theatremuseum.ru/event/'+day+'12ShDK';
const errors=[];
async function device(browser,lang,mobile,theme){
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,
    hasTouch:mobile,timezoneId:mobile?'Pacific/Honolulu':'Europe/Moscow',serviceWorkers:'block',reducedMotion:'reduce'});
  p.setDefaultTimeout(30000);
  p.on('pageerror',err=>errors.push(err.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.route('**/*',r=>{
    const dest=r.request().url().split('#')[0];
    if(dest===root)return r.fulfill({body:html,contentType:'text/html;charset=utf-8'});
    return dest.endsWith('.json')?r.fulfill({body:'{}',contentType:'application/json'}):r.fulfill({status:204});
  });
  await p.addInitScript(({lang,theme})=>{
    localStorage.setItem('subhasta.seen','true');localStorage.setItem('subhasta.lang',lang);
    localStorage.setItem('subhasta.theme',JSON.stringify(theme));
    window.fixes=0;
    Object.defineProperty(navigator,'geolocation',{value:{
      watchPosition(ok){
        window.fixes++;
        setTimeout(()=>ok({coords:{latitude:59.921234,longitude:30.351234,accuracy:8}}),1);return 5;
      },clearWatch(){}
    }});
    Object.defineProperty(navigator,'share',{value:async data=>{window.sent=data;}});
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copy=text;}}});
  },{lang,theme});
  await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
  return p;
}
async function inspect(p,selector,expected){
  const image=p.locator(selector+' svg[role=img]');
  const modules=await image.evaluate(n=>[n.viewBox.baseVal.width,n.querySelector('path').getAttribute('d')]);
  const rows=qr(expected);
  assert.equal(modules[0],rows.length+8);
  assert.equal(modules[1],rows.map((row,i)=>row.map((dark,j)=>dark?'M'+(j+4)+' '+(i+4)+'h1v1h-1z':'').join('')).join(''));
}
const layout=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&
  [...document.querySelectorAll('.ol-preview,.ol-point,.ol-point select,.ol-point a')].every(el=>el.scrollWidth<=el.clientWidth+1)));
async function audit(){
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  if(shots)fs.mkdirSync(shots,{recursive:true});
  try{
    for(const lang of ['ru','en']){
      const ru=lang==='ru';
      const hall=ru?'Белый зал':'White Hall',street=ru?'Фонтанки':'Fontanka';
      for(const mobile of [false,true]){
        const p=await device(browser,lang,mobile,'light'),get=s=>p.locator(s);
        const size=mobile?'phone':'desktop';
        await p.goto(base+'walk/'+walk);
        await get('[data-ow=postcard]').waitFor();
        if(!(await p.getAttribute('html','lang')).startsWith(lang))await get('#langBtn').click();
        await get('[data-ow=postcard]').click();await get('.ow-zoom-qr').click();
        await inspect(p,'#ow-scan',base+'join/'+walk);
        if(shots)await get('#ow-scan svg').screenshot({path:shots+'/group-'+lang+'-'+size+'.png'});
        await get('.ol-enter').click();await get('[data-ol-next]').click();
        assert.equal(await get('.ol-facts .ov-door a').getAttribute('href'),doc(27));
        await get('#ol-geo').click();await p.waitForFunction(()=>window.fixes===1);
        for(const theme of ['light','dark']){
          if(((await p.getAttribute('html','data-theme'))||'light')!==theme)await get('#themeBtn').click();
          const tag=lang+'-'+size+'-'+theme;
          const where=p.url();
          const open=get('#ol-meet');
          if(mobile)await open.tap();else{await open.focus();await p.keyboard.press('Enter');}
          await get('[data-ol-cancel]:focus').waitFor();
          assert.equal(await get('.ol-url').textContent(),stop);
          if(shots)await p.screenshot({path:shots+'/message-'+tag+'.jpg'});
          await get('[data-ol-copy]').click();await get('[data-ol-send]').click();
          const {copy,sent}=await p.evaluate(()=>({copy:window.copy,sent:window.sent}));
          assert.equal(sent.url,stop);assert.equal(copy,sent.text+'\n'+stop);
          assert(copy.includes(hall)&&copy.includes(street));
          assert.doesNotMatch(copy,/2026|14:40|59\.921|30\.351|samoilov|~|join\/|guest/);
          const btn=get('[data-ol-qr]');
          await btn.focus();await p.keyboard.press('Space');await inspect(p,'#ol-scan',stop);
          assert.equal(await btn.getAttribute('aria-expanded'),'true');
          if(mobile)await p.setViewportSize({width:320,height:568});
          for(const width of mobile?[320,390]:[1440]){
            if(width===390)await p.setViewportSize({width,height:844});
            await layout(p);
            assert(await get('#ol-scan svg').evaluate(svg=>{
              const a=svg.getBoundingClientRect(),b=svg.closest('.ow-diff').getBoundingClientRect();
              const c=svg.parentElement.getBoundingClientRect();
              return a.top>=b.top-1&&c.bottom<=b.bottom+1&&a.width>=200;
            }),'visible QR '+width+' '+tag);
            if(shots)await p.screenshot({path:shots+'/stop-'+width+'-'+tag+'.png'});
          }
          await p.keyboard.press('Enter');assert(await get('.ol-post').isVisible());
          await p.keyboard.press('Escape');await get('#ol-meet:focus').waitFor();assert.equal(p.url(),where);
          const friend=await device(browser,lang,!mobile,theme),find=s=>friend.locator(s);
          await friend.goto(sent.url);
          await find('#ol-heading:focus').waitFor();
          assert.equal(await friend.getAttribute('html','data-theme'),theme);
          assert((await friend.getAttribute('html','lang')).startsWith(lang));
          assert.equal(await friend.evaluate(()=>window.fixes),0);
          assert.equal(await find('#ol-route a,#ol-meet:visible,#ol-tip button,.ol a[href*="/join/"],.ol a[href*="/walk/"]').count(),0);
          assert((await find('#ol-street').innerText()).includes(street));
          assert((await find('.ol-point strong').innerText()).includes(hall));
          const choice=find('.ol-point select');
          assert.equal(await choice.inputValue(),'');
          assert.equal(await find('.ol a[href*="12ShDK"]').count(),0);
          await friend.keyboard.press('Shift+Tab');assert(await choice.evaluate(el=>el===document.activeElement));
          for(const day of [26,27]){
            await friend.keyboard.press('ArrowDown');
            assert.equal(await choice.inputValue(),'2026-12-'+day);
            assert.equal(await find('.ol-point a').getAttribute('href'),doc(day));
            assert.equal(friend.url(),stop);
          }
          await friend.keyboard.press('Tab');await find('.ol-point a:focus').waitFor();await layout(friend);
          if(shots)await friend.screenshot({path:shots+'/recipient-'+tag+'.jpg'});
          await choice.selectOption('');assert.equal(await find('.ol-point a').count(),0);
          await friend.goto(base+'lens/saint-petersburg/art/spb-akhmatova/point/spb-gart-native-soil');
          await find('#ol-heading:focus').waitFor();
          assert((await find('.ol-point').innerText()).includes('18+'));
          assert(!(await find('.ol-point').innerText()).includes('18:30'));
          await choice.selectOption('2026-12-27');
          assert((await find('.ol-point').innerText()).includes('18:30'));await layout(friend);
          await friend.goto(base+'lens/moscow/books/msk-bulgakov-house/point/msk-dog-heart');
          await find('#ol-heading:focus').waitFor();
          assert((await find('.ol-point strong').innerText()).includes(ru?'№ 1':'entrance 1'));
          assert((await find('.ol-point').innerText()).includes(ru?'мест':'seating'));
          await friend.goto(base+'lens/moscow/art/msk-bulgakov-flat/point/msk-dog-heart');
          await friend.waitForURL(base+'lens/moscow/art/msk-bulgakov-flat/point');
          assert.equal(await find('.ol-point strong,.ol-point a,#ol-back:visible').count(),0);
          assert((await find('#ol-street').innerText()).includes(ru?'подъезд 6':'entrance 6'));
          await friend.close();
          console.log('PASS · '+tag);
        }
        await p.close();
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
audit().catch(e=>{console.error(e);process.exitCode=1;});
