'use strict';
// Test the same HTTP build as Pages, including live files and the real Russian language pack.
const {chromium} = require('playwright');
const {ON_VIEW:lots, OV_COLLECTION, OV_COLLECTION_OWNERS, OV_VENUES} = require('./check_onview');
const ON_VIEW=[...lots,...OV_COLLECTION];
// The first document on a sale card is the object record, even when the
// stored price was published separately in a press release or results index.
const documentOf=w=>{
  if(w.collection)return w.collection.url;
  const s=w.sale;
  if(s.house==='Sotheby’s')return [s.url,s.extraUrl].find(url=>url&&/\/en\/(buy\/auction|auctions)\//.test(url));
  return w.id==='warhol-flowers'?s.extraUrl:s.url;
};
const ownerCity=w=>w.sale?.city||(w.collection.institutionId?OV_COLLECTION_OWNERS[w.collection.institutionId]:OV_VENUES.find(v=>v.venueId===w.collection.venueId)).city;
const assert = require('node:assert/strict');
const {createServer} = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'../docs');
// v67: titles without a validated titleRu are shown in Russian from OVX_RU (src/onview_calendar.js), since #v-onview is outside the page dictionary.
const OVX_RU=new Map(Object.entries(JSON.parse('{'+(fs.readFileSync(path.join(__dirname,'../src/onview_calendar.js'),'utf8').match(/const OVX_RU=new Map\(Object\.entries\(\{([\s\S]*?)\n\}\)\);/)||['',''])[1]+'}')));
const ruTitle=w=>w.titleRu||OVX_RU.get(w.title)||w.title;

const mime = {'.html':'text/html; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'};
const server = createServer((req,res)=>{
  const url = new URL(req.url,'http://localhost');
  const file = path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if (!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
async function run() {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const address='http://127.0.0.1:'+server.address().port+'/index.html';
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
  try {
    const errors=[];
    const page=await browser.newPage({viewport:{width:1440,height:900},colorScheme:'light',reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url);});
    await page.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    const find=selector=>page.locator(selector);
    const nav=async hash=>{
      await page.goto(address+hash);
      await page.waitForFunction(h=>location.hash===h,hash);
    };
    const fit=async label=>{
      const excess=await page.evaluate(()=>{
        const mast=document.querySelector('.tools').getBoundingClientRect().right;
        const body=document.documentElement;
        const lang=document.querySelector('#langBtn .tx').getBoundingClientRect().width;
        return Math.max(body.scrollWidth-body.clientWidth,mast-innerWidth,16-lang);
      });
      assert(excess<=1,label+' overflow or hidden language control: '+excess);
    };
    await nav('#onview');
    await page.waitForSelector('.ov-row');
    assert.equal(await find('.ov-row').count(),ON_VIEW.length);
    if(process.argv.includes('--shots')){
      const directory=path.join(__dirname,'../audit/on-view');
      fs.mkdirSync(directory,{recursive:true});
      await page.setViewportSize({width:1440,height:1250});
      await page.click('#langBtn');
      await page.waitForSelector('html[lang="ru"] .ov-gallery');
      const take=async(name,last)=>{
        await page.mouse.move(3,15);
        await page.evaluate(async()=>{
          window.scrollTo(0,0);
          await document.fonts.ready;
          const images=[...document.querySelectorAll('#v-onview img')].slice(0,4);
          await Promise.all(images.map(img=>img.decode()));
        });
        await page.waitForTimeout(500);
        const bottom=await find(last).first().evaluate(el=>el.getBoundingClientRect().bottom);
        await page.setViewportSize({width:page.viewportSize().width,height:Math.ceil(bottom)+18});
        await page.waitForTimeout(380);
        await page.screenshot({path:path.join(directory,name+'.jpg'),quality:93,animations:'disabled'});
      };
      await take('gallery-ru','#ov-list li');
      await page.setViewportSize({width:412,height:1580});
      await take('phone-ru','#ov-list li');
      await page.setViewportSize({width:1440,height:1250});
      await nav('#onview/hockney-pool');
      await page.waitForSelector('#ov-record');
      await take('hockney-ru','.ov-method');
      await nav('#onview/monet-meules');
      await page.waitForFunction(()=>document.querySelector('#ov-record h1')?.textContent==='Meules');
      await take('monet-ru','.ov-method');
      await nav('#onview');
      await page.click('#langBtn');
      await page.waitForSelector('html[lang="en"] .ov-gallery');
      await page.click('#themeBtn');
      await page.click('[data-ov-filter="current"]');
      await take('museum-en','#ov-list li');
      await page.click('[data-ov-filter="pilot"]');
      await page.click('[data-ov-mode="1"]');
      await take('pilot-en','#ov-list li:last-child');
      assert.deepEqual(errors,[]);
      console.log('Captured the gallery, mobile layout, Hockney, Monet, museum displays and pilot in '+directory);
      return;
    }

    const order=await find('#nav > button[data-v]').evaluateAll(els=>els.map(e=>e.dataset.v));
    assert.deepEqual(order,['world','floor','eye','school','ask','navigator','hammer','onview','walls']);
    // Exercise an actual camera flight before switching to reduced motion for the bulk checks.
    await page.emulateMedia({reducedMotion:'no-preference'});
    // Record each frame in the page. A delayed browser round-trip can
    // otherwise read the completed flight twice on a loaded test runner.
    await page.waitForSelector('.ov-map canvas[data-center]');
    await page.evaluate(()=>{
      const map=document.querySelector('.ov-map canvas');
      window.ovTestCentres=new Set([map.dataset.center]);
      const observer=new MutationObserver(()=>{
        window.ovTestCentres.add(map.dataset.center);
        if(window.ovTestCentres.size>=3)observer.disconnect();
      });
      observer.observe(map,{attributes:true,attributeFilter:['data-center']});
    });
    await page.click('[data-ov-step="1"]');
    await page.waitForFunction(()=>window.ovTestCentres.size>=3,null,{timeout:8000});
    await page.waitForTimeout(700);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.click('[data-ov-step="-1"]');
    for(const width of [1101,1280,1366,1440,1600]){
      await page.setViewportSize({width,height:900});
      await page.waitForTimeout(300);
      await fit('masthead '+width);
      assert(await find('#nav [data-v="onview"]').isVisible(),'nav folded at '+width);
    }
    const headerLabel=await find('#nav').getAttribute('aria-label');
    await page.click('#langBtn');
    await page.waitForSelector('html[lang="ru"] .ov-filters');
    // One scene for the whole catalogue, synchronised in both directions.
    const map=find('.ov-map canvas');
    const reset=()=>page.click('.ov-line [type=reset]');
    const pill=key=>page.click('[data-ov-filter="'+key+'"]');
    const city=name=>find('.ov-city-pin[data-ov-city="'+name+'"]');
    const listed=()=>find('.ov-row').evaluateAll(rows=>rows.map(a=>a.dataset.ovWork));
    const routes=async(a,b)=>{
      // The canvas first paints in ResizeObserver. A title may already be
      // present while this new map still has no backing surface.
      // Locator.waitFor owns its temporary remote handle. Holding even
      // one canvas per check keeps the entire detached article alive.
      await find('.ov-map[data-origin][data-destination] canvas[data-center]').waitFor({state:'visible',timeout:6000});
      const host=find('.ov-map');
      assert.equal(await host.getAttribute('data-origin'),a,page.url());
      assert.equal(await host.getAttribute('data-destination'),b);
    };
    await page.waitForFunction(()=>document.querySelector('.ov-map canvas')?.width>250);
    await routes('New York','Paris');
    const initial=await map.getAttribute('data-center');
    const rect=await map.boundingBox();
    await page.mouse.move(rect.x+rect.width*.45,rect.y+rect.height*.6);
    await page.mouse.down();
    await page.mouse.move(rect.x+rect.width*.68,rect.y+rect.height*.48,{steps:8});
    await page.mouse.up();
    assert.notEqual(await map.getAttribute('data-center'),initial);
    await page.click('.ov-zoom [data-ov-move="+"]');
    assert(Number(await map.getAttribute('data-zoom'))>1);
    await page.click('.ov-zoom [data-ov-move="Home"]');
    assert.equal(await map.getAttribute('data-center'),initial);
    await city('Paris').focus();
    await page.keyboard.press('Enter');
    assert.equal(await find('#ov-city').inputValue(),'Paris');
    assert.deepEqual(await listed(),ON_VIEW.filter(w=>ownerCity(w)==='Paris'||w.collection?.historicSale?.city==='Paris'||w.show?.city==='Paris').map(w=>w.id));
    assert(await city('Paris').evaluate(e=>document.activeElement===e),'lost city focus');
    await page.click('[data-ov-step="1"]');
    assert.equal(await city('Paris').getAttribute('aria-pressed'),'true');
    await reset();
    await city('New York').click();
    assert.equal(await find('#ov-city').inputValue(),'New York');
    await city('New York').click();
    assert.equal(await find('#ov-city').inputValue(),'');
    await page.hover('[data-ov-work="carrington-dagobert"]');
    await routes('New York','Buenos Aires');
    assert.notEqual(await map.getAttribute('data-center'),initial);
    await page.mouse.move(1,1);
    await page.fill('#ov-q','Хокни');
    assert.equal((await listed()).length,ON_VIEW.filter(w=>w.artist==='David Hockney').length);
    assert.equal(await city('New York').locator('b').textContent(),'1');
    assert.equal(await city('Munich').isVisible(),false);
    await page.click('[data-ov-mode="1"]');
    assert.equal(await map.count(),0);
    assert.equal(await find('#ov-q').inputValue(),'Хокни');
    await page.click('[data-ov-mode="0"]');
    await page.fill('#ov-q','9C');
    await page.click('[data-ov-work="hockney-pool"]');
    await page.waitForSelector('#ov-record');
    await routes('New York','Paris');
    assert.match(await find('#ov-record').innerText(),/90\s312\s500/);
    assert.match(await find('.ov-track').innerText(),/2018–2025/);
    await page.click('[data-ov-event=sale]');
    assert.match(await find('.ov-evidence').innerText(),/Christie’s/);
    await page.click('[data-ov-event=show]');
    assert.match(await find('.ov-evidence').innerText(),/Fondation Louis Vuitton/);
    await page.click('[data-ov-event=gap]');
    assert.match(await find('.ov-evidence').innerText(),/месте хранения/);
    await page.click('#ov-record summary');
    assert.match(await find('#ov-record .ov-method').innerText(),/A Bigger Splash/);
    await page.goBack();
    await page.waitForSelector('#ov-q');
    assert.equal(await find('#ov-q').inputValue(),'9C');
    await reset();
    await pill('pilot');
    assert.deepEqual(await listed(),ON_VIEW.filter(w=>w.pilot).map(w=>w.id));
    await page.click('.ov-row');
    await page.waitForSelector('#ov-record');
    await routes('New York','');
    assert.equal(await find('[data-ov-event=show]').count(),0);
    await page.click('#ov-record a[href="#onview"]');
    await page.waitForSelector('#ov-q');
    await pill('current');
    assert(await find('[data-ov-work="carrington-dagobert"]').isVisible());
    await pill('permanent');
    assert.deepEqual(await listed(),ON_VIEW.filter(w=>w.show?.permanent).map(w=>w.id));
    await pill('ended');
    await page.selectOption('#ov-city','Paris');
    await page.selectOption('#ov-house','Christie’s');
    assert(await find('[data-ov-work="hockney-pool"]').isVisible());
    await reset();
    await pill('images');
    assert.deepEqual(await listed(),ON_VIEW.filter(w=>w.image).map(w=>w.id));
    await pill('missing');
    assert.equal(await find('.ov-row').count(),ON_VIEW.filter(w=>!w.show).length);
    await page.fill('#ov-q','no results expected');
    assert(await find('.ov-empty').isVisible());
    await reset();

    await page.click('#nav [data-v=hammer]');
    await page.waitForSelector('a.ov-hammer');
    const lotLinks=await find('#rtbl a.ov-hammer').evaluateAll(links=>links.map(a=>[a.closest('[data-lot]').dataset.lot,a.hash]));
    assert.deepEqual(lotLinks.sort(),ON_VIEW.filter(w=>w.hammerId).map(w=>[w.hammerId,'#onview/'+w.id]).sort());
    for(const query of ['Хокни','9C','Hockney']){
      await page.fill('#rq',query);
      assert(await find('a.ov-hammer[href="#onview/hockney-pool"]').isVisible(),query);
    }
    await page.focus('a.ov-hammer[href="#onview/hockney-pool"]');
    await page.keyboard.press('Enter');
    await page.waitForSelector('#ov-record');
    assert.equal(new URL(page.url()).hash,'#onview/hockney-pool');
    await page.click('[href="#school/onview"]');
    await page.waitForSelector('#sc-onview[open]');
    for (const [i,key] of [0,1,1].entries()){
      const answer=v=>page.check('input[name="sc-ov-'+i+'"][value="'+v+'"]');
      const feedback=find('#sc-onview fieldset').nth(i).locator('[role=status]');
      await answer(1-key);
      assert.match(await feedback.innerText(),/Проверьте/);
      await answer(key);
      assert.match(await feedback.innerText(),/Верно/);
    }
    await page.click('#langBtn');
    await page.waitForSelector('html[lang="en"] #sc-onview[open]');
    assert.equal(await find('#sc-onview .correct').count(),3);
    assert.equal(await find('#nav [data-v="hammer"]').textContent(),'Hammer');
    assert.equal(await find('#nav').getAttribute('aria-label'),headerLabel);
    await page.click('#sc-onview a[href="#onview/hockney-pool"]');
    await page.waitForSelector('#ov-record');
    await page.click('#langBtn');
    await page.waitForSelector('html[lang="ru"] #ov-record');
    assert.match(await find('#ov-record').innerText(),/Показ завершён/);
    for(const width of [390,320,768,1280]){
      await page.setViewportSize({width,height:840});
      await page.waitForTimeout(300);
      await nav('#onview');
      await page.waitForSelector('#ov-list');
      await page.mouse.move(1,1);
      await page.waitForFunction(()=>document.querySelector('.ov-map canvas')?.width>100);
      const stats=await find('#v-onview').evaluate(root=>{
        const box=el=>el.getBoundingClientRect();
        const search=box(root.querySelector('#ov-q'));
        const methods=box(root.querySelector('summary'));
        const title=box(root.querySelector('h1'));
        const controls=box(root.querySelector('.ov-zoom'));
        const overlap=(a,b)=>Math.min(a.right,b.right)>Math.max(a.left,b.left)&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top);
        return {usable:search.width>95, title:!overlap(title,methods),
          cities:[...root.querySelectorAll('.ov-city-pin:not([hidden])')].filter(e=>overlap(controls,box(e))).map(e=>e.textContent)};
      });
      assert.deepEqual(stats,{usable:true,title:true,cities:[]},'collision at '+width+JSON.stringify(stats));
      await page.click('#v-onview summary');
      await fit('catalogue '+width);
      for(const w of ON_VIEW){
        await nav('#onview/'+w.id);
        await page.waitForFunction(([title,url])=>document.querySelector('#ov-record h1')?.textContent===title&&
          document.querySelector('#ov-record .ov-docs section a')?.getAttribute('href')===url,[ruTitle(w),documentOf(w)]);
        const sections=find('.ov-docs section');
        assert.equal(await sections.count(),2);
        assert.equal(await sections.first().locator('a').first().getAttribute('href'),documentOf(w));
        if(w.show)assert.equal(await sections.last().locator('a').first().getAttribute('href'),w.show.url);
        else assert.equal(await sections.last().locator('a').count(),0);
        assert.equal(await find('.ov-point').count(),w.show?1:0);
        assert.equal(await find('.ov-foot time').getAttribute('datetime'),w.checked);
        await routes(w.collection?.historicSale?.city||ownerCity(w),w.show?.city||'');
        if(w.image){
          const image=find('.ov-object img:not(.pl-strip img)').first();
          await image.evaluate(img=>img.decode());
          assert(await image.evaluate(img=>img.naturalWidth>100));
        } else {
          const ratio=require('./check_onview').ovDimensions(w.size).ratio;
          const frame=await find('.ov-object .ov-linen').boundingBox();
          assert(frame.height>0&&Math.abs(frame.width/frame.height-ratio)<.02,w.id+' frame ratio');
        }
        await fit(w.id+' '+width);
      }
      await nav('#school/onview');
      await page.waitForSelector('#sc-onview[open]');
      await fit('workshop '+width);
    }
    await page.reload();
    await page.waitForSelector('html[lang="ru"] #sc-onview[open]');
    await page.click('#themeBtn');
    await page.click('#sc-onview a[href="#onview/hockney-pool"]');
    await page.waitForSelector('#ov-record');
    await page.reload();
    await page.waitForSelector('html[lang="ru"] #ov-record');
    assert.match(await find('#ov-record').innerText(),/ХОКНИ|Хокни/);
    await fit('dark theme');
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    for(const theme of ['dark','light']){
      if(theme==='light')await page.click('#themeBtn');
      for(const [hash,section] of [['#onview','#v-onview'],['#onview/hockney-pool','#v-onview'],['#school/onview','#sc-onview']]){
        await nav(hash);
        await page.waitForSelector(section+' summary');
        await page.locator(section+' summary').evaluate(s=>{s.parentElement.open=true;});
        await page.waitForTimeout(300);
        const violations=await page.evaluate(async section=>{
          const report=await axe.run({include:[section,'.mast']});
          return report.violations.filter(v=>['critical','serious'].includes(v.impact))
            .map(v=>[v.id,v.nodes.map(n=>n.target)]);
        },section);
        assert.deepEqual(violations,[],theme+' '+hash+': '+JSON.stringify(violations));
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · rotation, city filters, hover, plate ratios, image decoding, timeline, '+ON_VIEW.length+' cards × 4 widths, '+lotLinks.length+' Hammer links, RU/EN, filters, history, reload, axe in both themes, 3 questions, no console or page errors');
  } finally {await browser.close();}
}
module.exports={server};
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
