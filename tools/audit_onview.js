'use strict';
// Test the same HTTP build as Pages, including live files and the real Russian language pack.
const {chromium} = require('playwright');
const {ON_VIEW} = require('./check_onview');
const assert = require('node:assert/strict');
const {createServer} = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'../docs');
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
    const order=await find('#nav > button[data-v]').evaluateAll(els=>els.map(e=>e.dataset.v));
    assert.deepEqual(order,['world','floor','eye','school','ask','navigator','hammer','onview','walls']);
    for(const width of [1101,1280,1366,1440,1600]){
      await page.setViewportSize({width,height:900});
      await page.waitForTimeout(300);
      await fit('masthead '+width);
      assert(await find('#nav [data-v="onview"]').isVisible(),'nav folded at '+width);
    }
    const headerLabel=await find('#nav').getAttribute('aria-label');
    await page.click('#langBtn');
    await page.waitForSelector('html[lang="ru"] .ov-filters');
    await page.fill('#ov-q','хокни');
    assert.equal(await find('.ov-row').count(),1);
    await page.click('.ov-row');
    await page.waitForSelector('#ov-record');
    assert.match(await find('#ov-record').innerText(),/90\s312\s500/);
    assert.match(await find('.ov-track').innerText(),/2018–2025/);
    await page.click('#ov-record summary');
    assert.match(await find('#ov-record .ov-method').innerText(),/A Bigger Splash/);
    await page.goBack();
    await page.waitForSelector('#ov-q');
    assert.equal(await find('#ov-q').inputValue(),'хокни');
    await page.click('.ov-tools [type=reset]');
    await page.check('.ov-tools input');
    assert.equal(await find('.ov-row').count(),10);
    await page.uncheck('.ov-tools input');
    await page.selectOption('#ov-status','current');
    assert(await find('[href="#onview/carrington-dagobert"]').isVisible());
    await page.selectOption('#ov-status','ended');
    await page.selectOption('#ov-city','Paris');
    await page.selectOption('#ov-house','Christie’s');
    assert(await find('a[href="#onview/hockney-pool"]').isVisible());
    await page.click('.ov-tools [type=reset]');
    await page.selectOption('#ov-status','missing');
    assert.equal(await find('.ov-row').count(),ON_VIEW.filter(w=>!w.show).length);
    await page.fill('#ov-q','no results expected');
    assert(await find('.ov-empty').isVisible());
    await page.click('.ov-tools [type=reset]');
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
      await page.click('#v-onview summary');
      await fit('catalogue '+width);
      for(const w of ON_VIEW){
        await nav('#onview/'+w.id);
        await page.waitForFunction(title=>document.querySelector('#ov-record h1')?.textContent===title,w.title);
        const sections=find('.ov-docs section');
        assert.equal(await sections.count(),2);
        assert.equal(await sections.first().locator('a').first().getAttribute('href'),w.sale.url);
        if(w.show)assert.equal(await sections.last().locator('a').first().getAttribute('href'),w.show.url);
        else assert.equal(await sections.last().locator('a').count(),0);
        assert.equal(await find('.ov-point').count(),w.show?1:0);
        assert.equal(await find('.ov-foot time').getAttribute('datetime'),w.checked);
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
    console.log('PASS · '+ON_VIEW.length+' cards × 4 widths, '+lotLinks.length+' Hammer links, RU/EN, filters, history, reload, axe in both themes, 3 questions, no console or page errors');
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
