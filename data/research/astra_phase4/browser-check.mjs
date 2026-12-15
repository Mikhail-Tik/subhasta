/* Optional native DOM integration check. Uses Playwright from the repo root.
 * Intercepts only an isolated local test origin. No server or HTML build required. */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { modules } from './atlas.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
// Optional compact ES build. Use the project's pinned Vite, without reading
// the host config, writing a dist directory or importing test code into entry.
async function entryScript(){
  if(process.env.CHECK_BUNDLE!=='1')return readFile(process.env.SANDBOX_BUNDLE || new URL('entry.mjs',import.meta.url));
  assert.ok(!process.env.SANDBOX_BUNDLE,'Choose either the external bundle or the in-memory build');
  const {build,version}=createRequire(new URL('../../../chrono/package.json',import.meta.url))('vite');
  const result=await build({
    root:fileURLToPath(new URL('.',import.meta.url)),configFile:false,publicDir:false,logLevel:'error',
    build:{write:false,minify:'oxc',target:'es2022',rolldownOptions:{
      input:fileURLToPath(new URL('entry.mjs',import.meta.url)),preserveEntrySignatures:'strict',output:{format:'es'}
    }}
  });
  assert.equal(result.output.length,1);
  const [chunk]=result.output;
  assert.deepEqual(chunk.exports,['openSandbox']);
  assert.deepEqual([...chunk.imports,...chunk.dynamicImports],[]);
  console.log('Vite',version,'ES bytes',Buffer.byteLength(chunk.code),'gzip',gzipSync(chunk.code).byteLength);
  return chunk.code;
}
const entry=await entryScript();
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
const base='http://127.0.0.1:38169/';
const errors=[], files=new Set([...modules.map(n=>n+'.json'),'atlas.mjs','sandbox.mjs','entry.mjs',
  'object-scale.mjs','scale-compare.mjs','date-basis.mjs']);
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
        body:name==='entry.mjs'?entry:await readFile(new URL(name,import.meta.url))});
    });
    await page.goto(base);
    const result=await page.evaluate(async({lang,teacher})=>{
      const {loadAtlas}=await import('./atlas.mjs');
      const {openSandbox}=await import('./entry.mjs');
      const a=await loadAtlas();
      window.testAtlas=a;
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
      for(const kind of ['artifacts','catalogue']){
        dropdown.value=kind;dropdown.dispatchEvent(new Event('change'));
        const label=lang==='ru'?'С размерами':'With dimensions';
        const filter=[...root.querySelectorAll('.filters button')].find(b=>b.textContent.startsWith(label));
        filter.click();
        const expected=a.list(kind).filter(x=>x.catalog && x.dimensionsCm?.height && x.dimensionsCm.width);
        const found=[...root.querySelectorAll('main .row')];
        if(found.length!==expected.length || expected.some((r,i)=>!found[i].textContent.includes(r.title[lang])))
          throw Error('dimension filter '+kind);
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
        const peer=root.querySelector('.visit .peer');
        if(!peer?.textContent.includes(a.get(v.visit.peer).title[lang]) || v.visit.steps[3].target!==v.visit.peer)
          throw Error('comparison must name the fourth stop, not the featured object '+venue.id);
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
      // Compare the rendered geometry with the catalogue, independently of the SVG generator.
      let figures=0,profiles=0,unlabelledSources=0,trailJumps=0,mapPins=0,unmapped=0;
      function checkScale(main,row){
        const d=row.dimensionsCm;
        const figuresHere=main.querySelectorAll('figure.object-scale');
        if(!d?.height || !d.width){
          if(figuresHere.length)throw Error('scale inferred from an incomplete measurement '+row.id);
          return;
        }
        const figure=figuresHere[0], svg=figure?.querySelector('svg[role="img"]');
        const measure=[d.height,d.width,d.depth].filter(n=>n!=null)
          .map(n=>String(n).replace('.',lang==='ru'?',':'.')).join(' × ');
        const accessible=svg?.getAttribute('aria-label');
        if(figuresHere.length!==1 || !accessible?.includes(measure) || !accessible.includes('170')
          || !figure.querySelector('.scale-title')?.textContent.includes('U')
          || !figure.querySelector('figcaption .dimensions')?.textContent.includes(measure))
          throw Error('missing or mislabelled scale '+row.id+' '+measure);
        const material=row.material?.[lang]??row.credit?.[lang];
        if(material && !figure.querySelector('.material')?.textContent.includes(material))
          throw Error('material '+row.id);
        const frame=svg.getBoundingClientRect();
        const box=selector=>{
          const b=svg.querySelector(selector)?.getBoundingClientRect();
          if(!b || b.left<frame.left-1 || b.right>frame.right+1 || b.top<frame.top-1 || b.bottom>frame.bottom+1)
            throw Error('missing or clipped '+selector+' '+row.id);
          return b;
        };
        const unit=box('path[data-height="170"]').height/170;
        const close=(px,cm)=>unit>0 && Math.abs(px-cm*unit)<0.1;
        if(!close(box('line[data-cm="100"]').height,100))throw Error('scale bar '+row.id);
        for(const axis of ['width','depth']){
          const selector='rect[data-axis="'+axis+'"]';
          if(!d[axis]){
            if(svg.querySelector(selector))throw Error('invented '+axis+' '+row.id);
            continue;
          }
          const b=box(selector);
          if(!close(b.height,d.height) || !close(b.width,d[axis]))throw Error('wrong '+axis+' ratio '+row.id);
          if(axis==='depth')profiles++;
        }
        figures++;
      }
      const trails=a.list('provenance_trails');
      const dateLabels=new Map([
        ['inst-tretyakov',lang==='ru'?'Начало собрания':'Collection begun'],
        ['state-livonian',lang==='ru'?'Год перевода':'Year of translation']
      ]);
      for(const row of a.list()){
        api.open(row.id);
        if(root.querySelector('h2')?.textContent!==row.title[lang])throw Error(row.id);
        const main=root.querySelector('main');
        if(dateLabels.has(row.id) && !main.querySelector('.date-basis')?.textContent.includes(dateLabels.get(row.id)))
          throw Error('missing date basis '+row.id);
        if(['artifacts','catalogue'].includes(a.kind(row.id))){
          checkScale(main,row);
          const buttons=[...main.querySelectorAll('.object-trail[data-trail]')];
          const expected=trails.filter(t=>t.artifact===row.id);
          if(buttons.length!==expected.length)throw Error('provenance links '+row.id);
          for(const trail of expected){
            const jump=[...main.querySelectorAll('.object-trail[data-trail]')].find(b=>b.dataset.trail===trail.id);
            if(!jump)throw Error('wrong provenance link '+row.id);
            jump.click();
            if(main.querySelector('h2')?.textContent!==trail.title[lang])throw Error('wrong destination '+row.id);
            main.querySelector('button').click();
            if(main.querySelector('h2')?.textContent!==row.title[lang])throw Error('return to object '+row.id);
            trailJumps++;
          }
          for(const caveat of [row.gaps,a.evidence(row.id)?.gap]){
            if(caveat && !main.textContent.includes(caveat[lang]))throw Error('omitted catalogue or provenance caveat '+row.id);
          }
        }
        for(const [field,selector] of [[row.creationNote,'.creation-note'],[row.dateQualifier,'.date-qualifier']]){
          const content=main.querySelector(selector)?.textContent;
          if(field && (!content || content===field || (field[lang] && !content.includes(field[lang]))))
            throw Error('missing '+selector+' '+row.id);
        }
        const d=row.display;
        if(d){
          const box=main.querySelector('.display');
          if(d.note && !box?.querySelector('.display-note')?.textContent.includes(d.note[lang]))
            throw Error('missing display caveat '+row.id);
          const label=d.label?.[lang]??d.room;
          if(label && !box?.querySelector('.display-label')?.textContent.includes(label))
            throw Error('missing catalogue location '+row.id);
          if(d.sources?.length){
            const links=[...box?.querySelectorAll('details a')??[]].map(x=>x.href);
            if(!d.sources.every(id=>links.includes(new URL(a.source(id).url).href)))
              throw Error('missing display citation '+row.id);
            if(!label)unlabelledSources++;
          }
        }
        if(['walking_routes','provenance_trails'].includes(a.kind(row.id))){
          const parts=main.querySelectorAll('article');
          if(parts.length!==row.steps.length)throw Error('omitted stops '+row.id);
          for(const [i,step] of row.steps.entries()){
            const show=[...parts[i].querySelectorAll('button')].find(b=>/Show on globe|Показать на глобусе/.test(b.textContent));
            if(Boolean(show)!==Boolean(step.place))throw Error('map button '+row.id+' #'+i);
            if(!show){unmapped++;continue;}
            const pin=a.pin(step.place);
            const grade=['U','S','V'].find(g=>g===step.grade || g===pin.grade);
            window.focused=null; show.click();
            if(window.focused?.id!==pin.id || window.focused.grade!==grade)
              throw Error('incorrect location or certainty '+row.id+' #'+i);
            mapPins++;
          }
        }
        if(main.scrollWidth>main.clientWidth+1)overflow++;
        main.querySelector('button').click();
      }
      return {visits:venues.length,duels:a.list("duels").length,items:a.list().length,quests:qs.length,checked,
        guided:guided.length,figures,profiles,unlabelledSources,trailJumps,mapPins,unmapped,overflow};
    },{lang,teacher});
    console.log(browser.version(),lang,result);
    assert.equal(result.overflow,0);
    assert.ok(result.quests>=160 && result.checked>=150 && result.duels>=40 && result.visits>=75);
    const shot=async name=>{if(out)await page.screenshot({path:join(out,name+'-'+lang+'.png'),fullPage:true});};
    if(out)for(const id of ['art-appearance','art-peaches','museum-sketch']){
      await page.evaluate(id=>api.open(id),id);
      await shot(id);
    }
    // Exercise a linear sample by default. Release review can opt into the
    // full ordered matrix (A/B and B/A may have different layout constraints).
    const pairs=await page.evaluate(({lang,all})=>{
      const atlas=window.testAtlas;
      const root=document.querySelector('#panel').firstElementChild.shadowRoot;
      const main=root.querySelector('main');
      const records=atlas.list().filter(r=>r.catalog && r.dimensionsCm?.height && r.dimensionsCm.width);
      const before=JSON.stringify(api.exportRoute());
      let n=0;
      for(const [i,first] of records.entries()){
        api.open(first.id);
        main.querySelector('[data-compare]').click();
        const select=main.querySelector('#compare-object');
        if(select.options.length!==records.length || [...select.options].some(o=>o.value===first.id))
          throw Error('wrong comparison pool '+first.id);
        for(const second of all ? records : [records[(i+1)%records.length]]){
          if(first===second)continue;
          const id=first.id+' / '+second.id;
          select.value=second.id;
          select.dispatchEvent(new Event('change'));
          const svg=main.querySelector('figure.object-scale svg');
          const unit=svg.querySelector('[data-height="170"]').getBoundingClientRect().height/170;
          const bounds=svg.getBoundingClientRect();
          for(const [item,axis] of [[first,'width'],[second,'comparison']]){
            if(!svg.getAttribute('aria-label')?.includes(item.title[lang]) ||
               !main.querySelector('figure.object-scale figcaption').textContent.includes(item.title[lang]))
              throw Error('unnamed object in comparison '+id);
            const rect=svg.querySelector('[data-axis="'+axis+'"]').getBoundingClientRect();
            if(!unit || Math.abs(rect.height-item.dimensionsCm.height*unit)>0.1 ||
               Math.abs(rect.width-item.dimensionsCm.width*unit)>0.1 ||
               rect.left<bounds.left-1 || rect.right>bounds.right+1 ||
               rect.top<bounds.top-1 || rect.bottom>bounds.bottom+1)throw Error('wrong scale '+id);
          }
          const panel=main.querySelector('.peer-info');
          if(!panel.textContent.includes(second.title[lang]) ||
             panel.querySelector('a').href!==new URL(atlas.source(second.catalog).url).href ||
             main.scrollWidth>main.clientWidth+1)throw Error('comparison details '+id);
          n++;
        }
        main.querySelector('.peer-info .line button').click();
        if(select.value || main.querySelector('[data-axis="comparison"], .peer-info'))throw Error('clear '+first.id);
      }
      if(JSON.stringify(api.exportRoute())!==before)throw Error('comparison changed the itinerary');
      return n;
    },{lang,all:process.env.CHECK_ALL_PAIRS==='1'});
    console.log(lang,'ordered comparisons',pairs);
    await page.evaluate(()=>api.open('art-appearance'));
    await page.locator('[data-compare]').focus();
    await page.keyboard.press('Enter');
    assert.ok(await page.locator('#compare-object').evaluate(s=>s.matches(':focus')));
    await page.locator('#compare-object').selectOption('art-peaches');
    await page.locator('.scale-plot').evaluate(e=>e.scrollIntoView({block:'start'}));
    await shot('compare');
    await page.locator('.peer-info button').first().click();
    assert.equal(await page.locator('[data-compare]').getAttribute('data-compare'),'art-peaches');
    await page.locator('main > button').first().click();
    assert.equal(await page.locator('#compare-object').inputValue(),'art-peaches');
    assert.equal(await page.locator('[data-axis="comparison"]').count(),1);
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
