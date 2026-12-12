/* Optional native DOM integration check. Uses Playwright from the repo root.
 * Intercepts only an isolated local test origin. No server or HTML build required. */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { modules } from './atlas.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
const base='http://127.0.0.1:38169/';
const errors=[], files=new Set([...modules.map(n=>n+'.json'),'atlas.mjs','sandbox.mjs','entry.mjs']);
const out=process.argv[2];
if(out)await mkdir(out,{recursive:true});
try {
  for(const lang of ['ru','en']){
    const teacher=lang==='ru';
    const page=await browser.newPage({viewport:teacher?{width:630,height:850}:{width:390,height:800}});
    page.setDefaultTimeout(6000);
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.route('**/*',async route=>{
      const url=route.request().url(), name=url.slice(base.length);
      if(url===base)return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset=utf-8><div id="panel"></div>'});
      if(!url.startsWith(base)||!files.has(name)){errors.push(url);return route.abort();}
      return route.fulfill({contentType:name.endsWith('json')?'application/json':'text/javascript',
        body:await readFile(name==='entry.mjs' && process.env.SANDBOX_BUNDLE || new URL(name,import.meta.url))});
    });
    await page.goto(base);
    const result=await page.evaluate(async({lang,teacher})=>{
      const {loadAtlas}=await import('./atlas.mjs');
      const {openSandbox}=await import('./entry.mjs');
      const a=await loadAtlas();
      const host=document.querySelector('#panel');
      document.body.style.cssText='background:#10161c;margin:0;--sandbox-height:76vh';
      window.api=openSandbox(host,{lang,teacher,onFocus:pt=>window.focused=pt});
      const root=host.firstElementChild.shadowRoot;
      const dropdown=root.querySelector('select');
      dropdown.value='duels';dropdown.dispatchEvent(new Event('change'));
      root.querySelectorAll('.filters button')[1].click();
      const conflicts=a.list('duels').filter(p=>p.relation==='contradiction');
      const shown=[...root.querySelectorAll('main .row')];
      if(shown.length!==conflicts.length || !conflicts.every(p=>shown.some(el=>el.textContent.includes(p.title[lang]))))
        throw Error('missing comparison filter');
      dropdown.value='mappings';dropdown.dispatchEvent(new Event('change'));
      for(const [index,match] of [[-2,x=>x.exam!=='vpr'&&Number.isInteger(x.task)],[-1,x=>x.id.startsWith('map-collection-')]]){
        [...root.querySelectorAll('.filters button')].at(index).click();
        const expected=a.list('mappings').filter(match);
        const cards=[...root.querySelectorAll('main .row')];
        if(cards.length!==expected.length||!expected.every(x=>cards.some(el=>el.textContent.includes(x.title[lang]))))
          throw Error('exam filter mismatch '+index);
      }
      dropdown.value='quest_hooks';dropdown.dispatchEvent(new Event('change'));
      let overflow=0;
      let checked=0;
      const qs=a.list('quest_hooks');
      for(const q of qs){
        api.open(q.id);
        root.querySelector('button.accent').click();
        if(api.exportRoute().steps.length!==q.steps.length)throw Error(q.id);
        if(q.steps[0].choices) {
          const choices=root.querySelectorAll('.pick'),key=q.steps[0].correct;
          if(choices.length<3 || root.querySelector('.feedback').textContent)throw Error('initial options '+q.id);
          choices[(key+1)%3].click();
          if(!root.querySelector('.pick[data-checked=false]') || root.querySelector('.feedback').textContent.includes(q.steps[0].answer[lang]))throw Error('incorrect answer '+q.id);
          choices[key].click();
          if(!root.querySelector('.pick[data-checked=true]') || !root.querySelector('.feedback').textContent.includes(q.steps[0].answer[lang]))throw Error('answer feedback '+q.id);
          checked++;
        }
        if(root.querySelectorAll('.answer').length!==(teacher?q.steps.length:0))throw Error('key '+q.id);
        if(root.querySelector('main').scrollWidth>root.querySelector('main').clientWidth+1)overflow++;
      }
      const guided=a.list('walking_routes').filter(w=>a.canCompose(w.id));
      for(const route of guided){
        api.open(route.id);
        root.querySelector('button.accent').click();
        const exported=api.exportRoute();api.loadRoute(exported);
        if(root.querySelectorAll('main article').length!==route.steps.length)throw Error('missing stops '+route.id);
        for(const [i,box] of [...root.querySelectorAll('main article')].entries()){
          const step=route.steps[i];
          if(!box.textContent.includes(step.text[lang]) || !box.textContent.includes(step.prompt[lang]))throw Error('missing instructions '+route.id);
          const map=[...box.querySelectorAll('button')].find(b=>/Show on globe|Показать на глобусе/.test(b.textContent));
          if(!map)throw Error('missing pin '+route.id);
          map.click();
          if(window.focused.grade!==a.stops(route.id)[i].pin.grade)throw Error('changed certainty '+route.id);
        }
      }
      for(const pair of a.list('duels')){
        api.open(pair.id);
        if(root.querySelectorAll('.voices article').length!==2 || root.querySelector('.verdict').open)throw Error('voices '+pair.id);
        const note=root.querySelector('#conclusion');
        note.value='Independent interpretation';note.dispatchEvent(new Event('input'));
        root.querySelector('.verdict summary').click();
        if(!root.querySelector('.verdict').textContent.includes(pair.answer[lang]))throw Error('missing comparison');
        api.open('state-ice');root.querySelector('main > button').click();
        if(root.querySelector('#conclusion')?.value!==note.value)throw Error('lost note');
        if(JSON.stringify(api.exportRoute()).includes(note.value))throw Error('exported note');
      }
      const venues=a.list('institutions');
      for(const venue of venues){
        api.open(venue.id);
        const v=a.showcase(venue.id);
        const cards=[...root.querySelectorAll('[data-holding]')];
        if(cards.length!==v.inventory.length)throw Error('holdings '+venue.id);
        for(const [i,card] of cards.entries()){
          const item=v.inventory[i];
          if(card.dataset.holding!==item.id || (item.inventory&&!card.textContent.includes(item.inventory)))throw Error('label '+item.id);
          if(item.url && card.querySelector('a')?.href!==new URL(item.url).href)throw Error('catalogue link '+item.id);
        }
        root.querySelector('[data-visit]').click();
        const file=api.exportRoute();
        if(file.steps.length!==4 || file.steps[2].target!==v.visit.focus)throw Error('visit export '+venue.id);
        api.loadRoute(file);
        const stops=root.querySelectorAll('main article');
        if(stops.length!==4)throw Error('visit length '+venue.id);
        for(const [i,step] of v.visit.steps.entries()){
          if(!stops[i].textContent.includes(step.prompt[lang]))throw Error('visit question '+venue.id);
          [...stops[i].querySelectorAll('button')].find(b=>/Show on globe|Показать на глобусе/.test(b.textContent)).click();
          const pin=a.pin(step.place);
          if(window.focused.id!==pin.id || window.focused.grade!==pin.grade)throw Error('visit pin '+venue.id);
        }
        if(root.querySelector('main').scrollWidth>root.querySelector('main').clientWidth+1)overflow++;
      }
      for(const row of a.list()){
        api.open(row.id);
        if(root.querySelector('h2')?.textContent!==row.title[lang])throw Error(row.id);
        const main=root.querySelector('main');
        if(main.scrollWidth>main.clientWidth+1)overflow++;
        main.querySelector('button').click();
      }
      return {visits:venues.length,duels:a.list("duels").length,items:a.list().length,quests:qs.length,checked,guided:guided.length,overflow};
    },{lang,teacher});
    console.log(browser.version(),lang,result);
    assert.equal(result.overflow,0);
    assert.ok(result.quests>=160 && result.checked>=150 && result.duels>=40 && result.visits>=75);
    const shot=async name=>{if(out)await page.screenshot({path:join(out,name+'-'+lang+'.png'),fullPage:true});};
    await page.evaluate(()=>api.open('inst-radishchev'));
    await shot('collection');
    await page.locator('[data-visit]').click();
    await shot('visit');
    await page.evaluate(()=>api.open('map-next-igor-river'));
    await shot('literature');
    await page.evaluate(()=>api.open('duel-museum-kremlin'));
    await shot('debate');
    await page.evaluate(()=>api.open('duel-1831-extra'));
    await shot('pushkin');
    await page.evaluate(()=>api.open('duel-1831'));
    await shot('duel');
    await page.evaluate(()=>api.open('region-yaroslavl'));
    await shot('region');
    await page.evaluate(()=>api.open('walk-dostoevsky'));
    await page.getByRole('button',{name:teacher?'Заменить текущий маршрут':'Replace current route',exact:true}).click();
    await shot('walk');
    await page.evaluate(()=>api.open('forensic-korsun'));
    await page.locator('button.accent').click();
    await shot('forensics');
    await page.evaluate(()=>api.open('sandbox-1869'));
    await page.locator('button.accent').click();
    await shot('quest');
    const old=await page.evaluate(()=>api.exportRoute());
    await page.locator('article').first().getByText('↓',{exact:true}).click();
    assert.equal((await page.evaluate(()=>api.exportRoute())).steps[0].target,old.steps[1].target);
    await page.locator('article').first().getByText(teacher?'Убрать':'Remove',{exact:true}).click();
    await page.locator('nav button').first().click();
    await page.locator('select').first().selectOption('artifacts');
    await page.locator('input[type=search]').fill('Ж-3398');
    await page.locator('main .row').first().click();
    await shot('object');
    await page.getByText(teacher?'Показать на глобусе':'Show on globe',{exact:true}).first().click();
    const event=await page.evaluate(()=>window.focused);
    assert.equal(event.id,'collectors-giverny');
    assert.deepEqual(event.ll,[event.lng,event.lat]);
    const hostile='<b>Use plain text</b>';
    await page.locator('textarea').fill(hostile);
    await page.locator('button.accent').click();
    assert.equal(await page.locator('article b').count(),0);
    const route=await page.evaluate(()=>api.exportRoute());
    assert.equal(route.steps.at(-1).prompt,hostile);
    assert.equal(route.steps.length,old.steps.length);
    const download=page.waitForEvent('download');
    await page.getByText(teacher?'Скачать JSON':'Export JSON',{exact:true}).click();
    const file=await download;
    assert.deepEqual(JSON.parse(await readFile(await file.path(),'utf8')),route);
    await page.locator('input[type=file]').setInputFiles({name:'route.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await page.waitForFunction(()=>!api.exportRoute().steps.at(-1).prompt);
    assert.deepEqual(await page.evaluate(()=>api.exportRoute()),old);
    await page.evaluate(()=>api.dispose());
    assert.equal(await page.locator('#panel > div').count(),0);
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS · loads, map, reorder, removal, custom prompts, export, restore, dispose, console');
}finally{await browser.close();}
