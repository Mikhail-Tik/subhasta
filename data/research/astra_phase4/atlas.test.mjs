import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {dateLabel,modules,kinds,makeAtlas,loadAtlas} from './atlas.mjs';
import {basisLabel} from './date-basis.mjs';
import {hasScale} from './object-scale.mjs';

const read = async id=>JSON.parse(await readFile(new URL(id+'.json',import.meta.url),'utf8'));
const a=await loadAtlas(read);
test('the catalogue links work from either end and canonical records cannot be edited',()=>{
  for(const item of a.list()) {
    assert.ok(Object.isFrozen(item));
    for(const edge of a.nearby(item.id)) assert.ok(a.nearby(edge.id).includes(item));
    for(const id of item.sources) assert.ok(a.source(id).url.startsWith('https://'));
    for (const lang of ['ru','en']) assert.ok(item.title[lang] && item.text[lang]);
    if(item.geo){
      const pin=a.pin(item.id);
      assert.deepEqual(pin.ll,[item.geo.lon,item.geo.lat]);
      assert.equal(pin.lng,item.geo.lon);
      assert.equal(pin.grade,item.geo.grade);
    }
  }
  for (const venue of a.list('institutions')) assert.ok(a.nearby(venue.id).length,venue.id);
  assert.throws(()=>{a.get('art-ivanov').title.ru='test';});
});
test('catalogue indexes preserve import order and never expose mutable cache arrays',()=>{
  const all=a.list();
  for(const kind of [undefined,...kinds,'unknown']){
    const expected=all.filter(r=>!kind || a.kind(r.id)===kind);
    a.list(kind).reverse();
    a.search('  ','en',kind).splice(0);
    assert.deepEqual(a.list(kind),expected);
    assert.deepEqual(a.search('','ru',kind),expected);
  }
  const ids=(...args)=>a.search(...args).map(r=>r.id);
  for(const lang of ['ru','en']){
    assert.deepEqual(ids('  ж‑3398  ',lang),['collectors-hay-m','inst-pushkin-museum']);
    assert.deepEqual(ids('Ж—3398',lang),ids('Ж-3398',lang));
    assert.deepEqual(ids('ФЁДОР',lang),ids('федор',lang));
    assert.ok(ids('федор',lang,'actors').includes('letters-dostoevsky'));
    assert.ok(ids('Alexander Ivanov',lang,'actors').includes('art-ivanov'));
    assert.ok(ids('Александр Иванов',lang,'actors').includes('art-ivanov'));
    assert.ok(ids(a.get('map-e-baptism').code,lang,'mappings').includes('map-e-baptism'));
    a.search('A 3225',lang,'institutions').pop();
    // The same letter has two links, only the holder is indexed by inventory.
    assert.deepEqual(ids('A 3225',lang,'institutions'),['inst-orsay']);
    assert.ok(a.showcase('inst-louvre').custody.includes('collectors-letter'));
  }
});
test('each date basis distinguishes the dated milestone in both languages',()=>{
  const codes=new Set(a.list().map(r=>r.dateBasis).filter(Boolean));
  assert.ok(codes.size);
  for(const key of codes){
    const ru=basisLabel(key,'ru'),en=basisLabel(key,'en');
    assert.ok(ru.trim() && en.trim(),key);
    assert.notEqual(ru,en,key);
  }
  for(const lang of ['ru','en'])assert.equal(basisLabel('not-a-milestone',lang),'');
});
test('an S link keeps a verified address at S for that stop alone',()=>{
  const stop=a.stops('letters-european-houses')[1];
  assert.equal(stop.step.grade,'S');
  assert.equal(stop.pin.grade,'S');
  assert.equal(a.pin(stop.pin.id).grade,'V');
});
test('scale rejects missing evidence or axes and preserves independent versions of works',()=>{
  const d=(height,width,depth)=>({catalog:'source',dimensionsCm:{height,width,depth}});
  for(const invalid of [d(0,12),d(-1,5),d(10),d(10,2,0),d(Infinity,20),d(10,'23'),{dimensionsCm:d(20,25).dimensionsCm}])
    assert.equal(hasScale(invalid),false);
  assert.equal(hasScale(a.get('region-appeal')),false);
  for(const [id,h,w] of [['collectors-boulevard',61,80],['collectors-hay-m',64.5,87],
    ['collectors-hay-s',60.5,81.5],['institutions-rail',75,105],['institutions-parc',72.7,54.3]]){
    const item=a.get(id);
    assert.ok(hasScale(item) && item.sources.includes(item.catalog),id);
    assert.deepEqual(item.dimensionsCm,{height:h,width:w});
  }
});
test('each painting has a cited route and collection, with explicit regional exceptions',()=>{
  const paintings=a.list('artifacts').filter(o=>o.medium==='painting');
  assert.equal(paintings.filter(x=>!x.id.startsWith('region-')).length,23);
  assert.deepEqual(paintings.filter(x=>!x.inventory).map(x=>x.id),['region-appeal']);
  assert.deepEqual(paintings.filter(x=>!x.creation).map(x=>x.id).sort(),['region-appeal','region-aya']);
  for(const p of paintings){
    assert.ok(a.source(p.catalog).url,p.id);
    if(!p.inventory)assert.ok(p.grade==='S' && p.gaps.ru && p.gaps.en);
    assert.equal(a.kind(p.holder),'institutions',p.id);
    if(p.creation)assert.ok(a.pin(p.creation),p.id);
    else assert.ok(!a.stops(p.id)[0].pin && a.evidence(p.id).gap.en);
    if(p.creationGrade==='U')assert.equal(a.stops(p.id)[0].pin.grade,'U');
    const trails=a.nearby(p.id,'provenance_trails').filter(t=>t.artifact===p.id);
    assert.equal(trails.length,1,p.id);
    assert.ok(a.stops(trails[0].id).length>=2,p.id);
    assert.notEqual(p.display?.live,true);
  }
});
test('two haystacks, two museums, no invented sale price',()=>{
  assert.equal(a.search('Ж-3398','ru','artifacts')[0].id,'collectors-hay-m');
  assert.equal(a.get('collectors-hay-m').holder,'inst-pushkin-museum');
  assert.equal(a.get('collectors-hay-s').holder,'inst-hermitage');
  const dispute=a.get('collectors-discrepancy').transaction;
  assert.equal(dispute.settledAmount,null);
  assert.equal(dispute.publishAsPrice,false);
  assert.equal(dispute.valuesForReview.length,3);
  assert.equal(a.get('collectors-letter').custodian,'inst-louvre');
  assert.equal(a.get('collectors-letter').holder,'inst-orsay');
});
test('one year is not one day and projected dates are labelled',()=>{
  const m=a.get('science-periodic-law'), s=a.get('state-suez');
  assert.equal(m.date.os,'1869-02-17');
  assert.equal(m.date.ns,'1869-03-01');
  assert.equal(s.date.ns,'1869-11-17');
  assert.match(dateLabel(a.get('state-ice').date,'en'),/proleptic/);
  assert.equal(dateLabel({year:988}),'988');
  assert.equal(dateLabel({year:1830,endYear:1833}),'1830–1833');
  assert.equal(a.stops(s.id)[0].pin.id,'state-port-said');
});
test('all quests can be edited and shared without embedding teacher keys',()=>{
  const qs=a.list('quest_hooks');
  assert.ok(qs.length>=10);
  for(const q of qs){
    const d=a.compose(q.id);
    assert.equal(q.steps.reduce((n,s)=>n+s.minutes,0),q.minutes);
    for(const lang of ['ru','en']) {
      assert.ok(d.view(lang,true).every(c=>c.answer && c.prompt && c.sources.length));
      assert.ok(d.view(lang).every(c=>!Object.hasOwn(c,'answer')));
    }
    const pristine=d.export();
    d.move(0,1); d.remove(0);
    d.add('collectors-letter','Which archive stores the autograph?');
    const json=JSON.stringify(d.export());
    assert.ok(!json.includes('"answer"'));
    const second=a.compose();
    second.restore(JSON.parse(json));
    assert.deepEqual(d.view('en'),second.view('en'));
    assert.deepEqual(a.compose(q.id).export(),pristine);
    assert.throws(()=>second.restore({...pristine,steps:[pristine.steps[0],{target:'invalid'}]}));
    assert.deepEqual(d.view('ru'),second.view('ru'));
  }
  assert.throws(()=>a.compose().export());
  assert.throws(()=>a.compose().add('art-ivanov','   '));
});
test('rejection of broken URLs, duplicate IDs, missing references and tampered templates',async()=>{
  const docs=await Promise.all(modules.map(read));
  const bad=fn=>{const copy=structuredClone(docs);fn(copy[0]);assert.throws(()=>makeAtlas(copy));};
  bad(d=>{d.sources[0].url='javascript:void(0)';});
  bad(d=>d.actors.push(d.artifacts[0]));
  bad(d=>d.actors[0].links.push('unknown-key'));
  const out=a.compose(a.list('quest_hooks')[0].id).export();
  out.steps[0].index=999;
  assert.throws(()=>a.compose().restore(out));
});

test('learner feedback checks every answer without embedding the key in the portable file',()=>{
  const q=a.list('quest_hooks').filter(x=>x.id.startsWith('forensic-'));
  assert.ok(q.length>=30);
  for(const item of q){
    const d=a.compose(item.id);
    const step=item.steps[0];
    assert.equal(step.choices.length,3);
    for(const lang of ['ru','en']){
      assert.equal(new Set(d.view(lang)[0].choices).size,3);
      assert.ok(!Object.hasOwn(d.view(lang)[0],'correct'));
      for(let i=0;i<3;i++){
        const result=d.assess(0,i,lang);
        assert.deepEqual(result,i===step.correct?{ok:true,explanation:step.answer[lang]}:{ok:false});
      }
    }
    assert.throws(()=>d.assess(0,-1));
    assert.throws(()=>d.assess(0,'1'));
    assert.doesNotMatch(JSON.stringify(d.export()),/"(?:choices|correct|answer)":/);
    const copy=a.compose();copy.restore(d.export());copy.move(0,1);
    assert.ok(copy.assess(1,step.correct).ok);
  }
});
test('evidence agrees with each work, and topic-level matches must share a real node',()=>{
  for(const p of a.list('artifacts').filter(x=>x.medium==='painting')){
    const e=a.evidence(p.id);
    assert.equal(a.get(e.trail).artifact,p.id);
    assert.equal(a.evidence(e.trail),e);
    assert.ok(e.sources.length && e.sources.every(id=>a.source(id).locator));
  }
  for(const task of [...a.list('quest_hooks'),...a.list('walking_routes')]){
    for(const match of a.examLinks(task.id)){
      if(!match.mapping)continue;
      const m=match.mapping;
      assert.ok(match.shared.length && match.shared.every(x=>m.links.includes(x)));
      assert.equal(m.skill,task.skill);
      assert.ok(a.nearby(m.id).includes(task));
    }
  }
});
test('indexed exam links agree with direct overlap, tie order and skill-only fallback',()=>{
  const mappings=a.list('mappings');
  for (const r of [...a.list('quest_hooks'),...a.list('walking_routes')]) {
    if(!r.skill)continue;
    const ids=new Set([r.id,...(r.links??[]),...r.steps.flatMap(s=>[s.target,s.place,...(s.links??[])])]);
    const expected=['ege','oge','vpr'].flatMap(exam=>{
      const group=mappings.filter(m=>m.exam===exam && m.skill===r.skill);
      const exact=group.map(mapping=>({mapping,shared:mapping.links.filter(id=>ids.has(id))}))
        .filter(x=>x.shared.length).sort((a,b)=>b.shared.length-a.shared.length);
      return group.length && !exact.length ? [{mapping:null,exam,skill:r.skill}] : exact;
    });
    assert.deepEqual(a.examLinks(r.id),expected,r.id);
  }
});
test('all ten urban walks distinguish the source of the historic view from the exhibit',()=>{
  const walks=a.list('walking_routes').filter(w=>w.city);
  assert.equal(walks.length,10);
  for(const w of walks){
    assert.equal(a.kind(w.exhibit),'artifacts');
    assert.ok(a.stops(w.id).every(s=>s.pin));
    assert.ok(w.pastSources.length && w.pastSources.every(x=>a.source(x).url));
    for(const lang of ['ru','en'])assert.ok(w.past[lang] && w.bridge[lang]);
  }
});

test('walk stops keep their questions, map pins and references after a round trip',()=>{
  for(const w of a.list('walking_routes').filter(x=>x.city)){
    assert.ok(a.canCompose(w.id));
    const d=a.compose(w.id),copy=a.compose();
    copy.restore(d.export());
    assert.deepEqual(d.view('ru',true),copy.view('ru',true));
    assert.equal(w.minutes,w.steps.reduce((n,s)=>n+s.minutes,0));
    assert.ok(copy.view('en').every(s=>s.prompt && a.pin(s.target) && !s.answer));
    assert.doesNotMatch(JSON.stringify(copy.export()),/"answer":/);
  }
});

test('guided regional and urban assignments preserve every instruction and the less precise location',()=>{
  const guided=a.list('walking_routes').filter(x=>a.canCompose(x.id));
  assert.ok(guided.length>=19);
  for(const r of guided){
    const restored=a.compose();
    restored.restore(a.compose(r.id).export());
    const stops=restored.view('ru');
    assert.equal(stops.reduce((sum,s)=>sum+s.minutes,0),r.minutes);
    for(const [i,s] of stops.entries()){
      assert.equal(s.instructions,r.steps[i].text.ru);
      if(r.steps[i].grade==='U')assert.equal(s.pin.grade,'U');
    }
    while(restored.references().length>1)restored.remove(0);
    assert.ok(restored.view()[0].pin);
    assert.throws(()=>restored.export());
  }
  const regions=guided.filter(r=>r.id.startsWith('region-'));
  assert.equal(regions.length,9);
  for(const w of regions){
    const mapped=a.examLinks(w.id).filter(item=>item.shared?.includes(w.id));
    assert.deepEqual([...new Set(mapped.map(item=>item.mapping.exam))].sort(),['ege','oge']);
  }
});

test('each decade has two separately dated voices and an explicit limit to the conclusion',()=>{
  const pairs=a.list('duels');
  assert.deepEqual([...new Set(pairs.map(p=>p.decade))].sort(),Array.from({length:10},(_,i)=>1801+10*i));
  for(const p of pairs){
    for(const voice of [p.official,p.witness]){
      assert.ok(voice.date && voice.sources.length);
      for(const ref of voice.sources)assert.ok(a.source(ref).locator);
    }
    for(const lang of ['ru','en']){
      assert.notEqual(p.witness.text[lang],p.official.text[lang]);
      assert.ok(p.prompt[lang] && p.answer[lang] && p.limit[lang]);
    }
    // A catalogue can reproduce both a minister's words and a witness statement.
    assert.notDeepEqual([...p.witness.sources].sort(),[...p.official.sources].sort());
  }
  assert.equal(a.get('duel-1801').relation,'scope');
  assert.equal(a.get('duel-1851-extra').relation,'contradiction');
});
test('count different objects in provenance, including reference numbers and uncertainties',()=>{
  const trails=a.list('provenance_trails');
  const objects=trails.map(t=>a.get(t.artifact));
  assert.equal(new Set(objects.map(o=>o.id)).size,trails.length);
  assert.ok(objects.filter(o=>o.inventory).length>=40);
  for(const m of ['painting','sculpture','book','instrument'])assert.ok(objects.some(o=>o.medium===m));
  for(const item of trails)assert.ok(item.steps.length>=2 && item.steps.every(s=>s.sources.length));
});

test('conflicting claims cover each decade even if broader comparisons are removed',()=>{
  const decades=new Set(a.list('duels').filter(d=>d.relation==='contradiction').map(d=>d.decade));
  for(let year=1801;year<=1891;year+=10)assert.ok(decades.has(year),String(year));
});

test('investigations have unique questions and no repeated thirty-answer sequence',()=>{
  const cases=a.list('quest_hooks').filter(r=>r.mode==='source-forensics');
  assert.ok(cases.length>=150);
  for(const lang of ['ru','en']){
    const prompts=cases.flatMap(c=>c.steps.map(s=>s.prompt[lang].trim()));
    assert.equal(new Set(prompts).size,prompts.length);
    for(const c of cases)assert.equal(new Set(c.steps[0].choices.map(s=>s[lang])).size,3);
  }
  const seq=cases.map(c=>c.steps[0].correct);
  const blocks=[0,30,60,90,120].map(i=>seq.slice(i,i+30).join(''));
  assert.equal(new Set(blocks).size,blocks.length);
  for(let i=0;i<3;i++)assert.equal(seq.slice(0,90).filter(x=>x===i).length,30);
});

test('the geolocation audit reproduces its offset measurements and flags distant reference points',async()=>{
  const g=await read('geo-audit');
  assert.equal(new Set(g.records.map(r=>r.url)).size,g.summary.urls);
  let compared=0,distant=0;
  const rad=x=>Math.PI*x/180;
  for(const row of g.records){
    const next=row.replacement;
    assert.notEqual(next.url,row.url);
    assert.ok(['opened','pdf'].includes(next.access));
    assert.equal(a.source(next.sourceId).url,next.url);
    for(const id of row.recordIds){
      const card=a.get(id), pin=a.pin(card.place??id);
      assert.ok(card.sources.includes(next.sourceId));
      assert.deepEqual(card.locationEvidence,{source:next.sourceId,grade:next.grade,scope:next.scope});
      if(next.scope==='coordinates'){
        assert.deepEqual(pin.ll,[next.lon,next.lat]);
        assert.equal(pin.grade,next.grade);
      }else{
        assert.equal(next.scope,'address');
        assert.equal(pin.grade,'U');
      }
    }
    const p=row.independent.position,b=row.input;
    // An event such as the theatre move is mapped through the venue it references.
    for(const id of row.recordIds)assert.ok(a.pin(id)||a.pin(a.get(id).place),id);
    if(!p)continue;
    const h=Math.sin(rad(p.lat-b.lat)/2)**2+
      Math.cos(rad(b.lat))*Math.cos(rad(p.lat))*Math.sin(rad(p.lon-b.lon)/2)**2;
    const meters=Math.round(2*6371008.8*Math.asin(Math.sqrt(h)));
    assert.ok(Math.abs(meters-p.offsetM)<=1,row.sourceId);
    compared++;
    if(p.offsetM>50){
      distant++;
      assert.equal(row.independent.positionStatus,'review_offset');
      for(const id of row.recordIds)assert.ok(a.get(id).positionNote?.ru && a.get(id).positionNote?.en,id);
    }
  }
  assert.equal(g.records.filter(x=>x.replacement.scope==='coordinates').length,9);
  assert.equal(g.records.filter(x=>x.replacement.grade==='V').length,16);
  assert.equal(compared,g.summary.comparisonPoints);
  assert.equal(distant,g.summary.offsetAbove50m);
});

test('artist receipts, sale lots and custody records preserve their distinct dates and meanings',()=>{
  const history=id=>a.nearby(id,'provenance_trails').find(r=>r.artifact===id).steps;
  const receipt=history('art-morozova').find(s=>s.sources.includes('painting-src-surikov-letters'));
  assert.equal(receipt.type,'document');
  assert.deepEqual(receipt.date,{os:'1887-05-21',ns:'1887-06-02'});
  const offer=history('art-haulers').find(s=>s.sources.includes('painting-src-repin-offer'));
  assert.equal(offer.type,'document');
  const sale=history('art-impression').find(s=>s.sources.includes('painting-src-ccfr-1878'));
  assert.equal(sale.date.ns,'1878-06-06');
  const dispute=a.get('collectors-discrepancy').transaction;
  assert.equal(dispute.settledAmount,null);
  assert.equal(dispute.publishAsPrice,false);
  const ivanov=history('art-appearance');
  assert.equal(ivanov.filter(s=>s.sources.some(id=>id.startsWith('painting-src-botkin'))&&s.type==='document').length,2);
  assert.equal(ivanov.find(s=>s.type==='accession').date.year,1925);
  assert.ok(history('art-demon').some(s=>s.type==='custody'&&!s.date));
});

test('exam links distinguish VPR, history, literature and the cross-curricular arts flag',()=>{
  const official=a.list('mappings').filter(r=>['ege','oge'].includes(r.exam));
  assert.ok(official.length>=150);
  assert.deepEqual([...new Set(official.map(m=>m.subject))].sort(),['history','literature']);
  for(const subject of ['history','literature']){
    for(const exam of ['ege','oge']){
      const tasks=official.filter(x=>x.exam===exam&&x.subject===subject);
      assert.ok(tasks.some(m=>m.arts));
      for(const task of tasks){
        assert.equal(task.editorial,true);
        assert.ok(task.sources.some(id=>new URL(a.source(id).url).hostname.endsWith('.fipi.ru')),task.id);
      }
    }
  }
  for(const anchor of ['baptism','ice','crowning','kazan','founding','poltava']){
    const key='state-'+anchor;
    assert.ok(a.examLinks(key).some(x=>official.includes(x.mapping)&&x.shared.includes(key)),key);
  }
  const cases=a.list('quest_hooks').filter(q=>q.mode==='source-forensics');
  assert.ok(cases.length>=150);
  for(const q of cases)assert.ok(a.examLinks(q.id).some(x=>x.shared?.length),q.id);
});

test('direct disagreements exclude different periods, scope and interpretation',()=>{
  const conflicts=a.list('duels').filter(x=>x.relation==='contradiction');
  assert.ok(conflicts.length>=40);
  for(const id of ['duel-late-gamberg','duel-late-daly','duel-late-martin'])
    assert.notEqual(a.get(id).relation,'contradiction');
  const signatures=conflicts.map(x=>[x.place,x.official.sources.map(k=>[a.source(k).url,a.source(k).locator]).sort(),
    x.witness.sources.map(k=>[a.source(k).url,a.source(k).locator]).sort()]).map(x=>JSON.stringify(x));
  assert.equal(new Set(signatures).size,conflicts.length);
});

test('every collection visit distinguishes the street, holder and peer after export',()=>{
  const venues=a.list('institutions');
  assert.ok(venues.length>=75);
  const all=[...a.list('artifacts'),...a.list('catalogue')];
  const numbered=new Set(), seen=new Set(), prompts={ru:new Set(),en:new Set()};
  for(const venue of venues){
    const v=a.showcase(venue.id);
    assert.ok(Object.isFrozen(v.visit.steps));
    assert.deepEqual(v.pin,a.pin(venue.id));
    assert.deepEqual(v.inventory.map(x=>x.id),all.filter(x=>x.holder===venue.id).map(x=>x.id));
    assert.deepEqual(v.custody,all.filter(x=>x.custodian===venue.id && x.holder!==venue.id).map(x=>x.id));
    assert.deepEqual(v.trails,a.list('provenance_trails').filter(t=>a.get(t.artifact).holder===venue.id).map(t=>t.id));
    for(const row of v.inventory){
      assert.ok(!seen.has(row.id));seen.add(row.id);
      const item=a.get(row.id);
      assert.equal(item.inventory??null,row.inventory);
      if(row.catalog){
        assert.equal(row.url,a.source(item.catalog).url);
        if(row.inventory)numbered.add(venue.id);
      }
    }
    assert.equal(v.visit.walk[1],venue.id);
    assert.notEqual(v.visit.walk[0],venue.id);
    assert.notEqual(v.visit.walk[0],v.visit.peer);
    assert.ok(v.visit.separationM>0 && v.visit.separationM<=2200);
    for(const route of v.routes){
      const r=a.get(route.id);
      assert.equal(a.kind(r.id),'walking_routes');
      if(route.reason==='stop')assert.ok(r.steps.some(s=>s.place===venue.id));
      else if(route.reason==='exhibit')assert.equal(a.get(r.exhibit).holder,venue.id);
      else {
        assert.equal(route.reason,'linked');
        assert.ok((venue.links??[]).includes(r.id)||v.inventory.some(row=>(a.get(row.id).links??[]).includes(r.id))||(r.links??[]).includes(venue.id));
      }
    }
    const peerHasObjects=all.some(x=>x.holder===v.visit.peer);
    for(const lang of ['ru','en']){
      const prompt=v.visit.steps[3].prompt[lang];
      if(peerHasObjects)assert.match(prompt,lang==='ru'?/хранителя/:/custodian/);
      else assert.match(prompt,lang==='ru'?/контекстное учреждение/:/contextual institution/);
    }
    const d=a.compose(venue.id), copy=a.compose();
    copy.restore(d.export());
    assert.equal(d.references().length,4);
    for(const lang of ['ru','en']){
      const stops=copy.view(lang);
      assert.deepEqual(stops,d.view(lang));
      assert.deepEqual(stops.slice(0,2).map(s=>s.pin.id),v.visit.walk);
      assert.equal(stops[2].target,v.visit.focus);
      assert.equal(stops[2].pin.id,a.get(v.visit.focus).holder);
      assert.ok(stops.every(s=>s.prompt && s.instructions && s.sources.length && s.pin));
      assert.equal(stops.reduce((n,s)=>n+s.minutes,0),v.visit.minutes);
      prompts[lang].add(stops[2].prompt);
    }
    assert.doesNotMatch(JSON.stringify(d.export()),/"(?:prompt|answer|correct)":/);
    const bad=d.export();bad.steps[2].target=venue.id;
    assert.throws(()=>copy.restore(bad));
  }
  assert.ok(numbered.size>=75);
  assert.equal(seen.size,all.filter(x=>x.holder).length);
  for(const set of Object.values(prompts))assert.equal(set.size,venues.length);
});

test('keep funding, physical custody and unresolved serial numbers distinct',()=>{
  assert.ok(a.showcase('inst-mhat-museum').inventory.some(x=>x.id==='venue-item-geltzer'));
  for(const id of ['inst-potanin','inst-mht']){
    assert.equal(a.showcase(id).inventory.length,0);
    assert.ok(a.showcase(id).visit.related);
    assert.notEqual(a.showcase(id).visit.focusHolder,a.showcase(id).visit.peer);
  }
  assert.equal(a.showcase('inst-hugo').inventory.length,0);
  assert.equal(a.get('letters-miserables').holder,null);
  assert.equal(a.get('letters-lookout').holder,null);
  assert.ok(a.showcase('inst-louvre').custody.includes('collectors-letter'));
  assert.ok(!a.showcase('inst-louvre').inventory.some(r=>r.id==='collectors-letter'));
  assert.equal(a.get('venue-item-lumiere').inventory,null);
  assert.equal(a.get('venue-item-lumiere').grade,'S');
  assert.equal(a.get('state-railway-map').identifierType,'group');
  assert.equal(a.search('Ж-240','ru','institutions')[0].id,'inst-radishchev');
  for(const r of a.list('artifacts').filter(x=>x.verifiedScope && x.grade==='V')){
    assert.ok(r.verifiedScope.en && r.verifiedScope.ru);
    if(r.inventory || r.identifierType){
      assert.ok(r.inventory && r.catalog && r.sources.includes(r.catalog));
    }
  }
});

test('museum identifier types survive the collection export without legacy names',()=>{
  const allowed=new Set(['inventory','accession','shelfmark','archival-reference','museum-number',
    'collection-reference','group']);
  const typed=a.list().filter(r=>r.identifierType);
  assert.ok(typed.length>=25);
  for(const r of typed)assert.ok(allowed.has(r.identifierType),r.id);
  assert.equal(a.get('venue-item-geltzer').identifierType,'archival-reference');
  assert.equal(a.get('letters-miserables').identifierType,'museum-number');
  for(const venue of a.list('institutions')){
    for(const row of a.showcase(venue.id).inventory){
      assert.equal(row.identifierType,a.get(row.id).identifierType??null,row.id);
    }
  }
});

test('numbered FIPI exercises have distinct educational targets and a direct way back from the catalogue',()=>{
  const rows=a.list('mappings').filter(m=>m.exam!=='vpr');
  const numbered=rows.filter(m=>Number.isInteger(m.task));
  const signatures=numbered.map(m=>JSON.stringify([m.exam,m.subject,m.code,m.task,m.skill,[...m.links].sort()]));
  assert.ok(new Set(signatures).size>=150);
  const labels=new Set(a.list('catalogue').map(c=>c.id));
  const collection=rows.filter(m=>m.id.startsWith('map-collection-'));
  assert.ok(collection.length>=16);
  for(const m of collection){
    const id=m.links.find(k=>labels.has(k));
    assert.ok(id && m.links.includes(a.get(id).holder),m.id);
    assert.ok(numbered.includes(m)&&a.examLinks(id).some(x=>x.mapping?.id===m.id),m.id);
  }
  for(const e of a.list('events').filter(x=>x.id.startsWith('state-'))){
    assert.ok(rows.some(m=>m.links.includes(e.id)),e.id);
  }
});

test('numbered exam exercises cite both a topic guide and task-format evidence',()=>{
  const topic=new Set([
    'exam-src-e1','exam-src-e2','exam-src-e3','exam-src-e4','exam-src-e6',
    'exam-src-o1','exam-src-o2','exam-src-o3','exam-src-o4','exam-src-o5',
    'exam-src-next-e-terms','exam-src-next-o-terms','exam-src-next-o-schism','exam-src-next-o-senate',
    'exam-src-next-le1','exam-src-next-le2','exam-src-next-lo1','exam-src-next-lo2','exam-src-next-lo3'
  ]);
  const format=new Set([
    'exam-src-et','exam-src-ec','exam-src-evar','exam-src-fipivar','exam-src-ot','exam-src-oc',
    'exam-src-next-e-term','exam-src-next-o-term','exam-src-next-lem','exam-src-next-lom'
  ]);
  const numbered=a.list('mappings').filter(m=>m.exam!=='vpr'&&Number.isInteger(m.task));
  assert.equal(numbered.length,153);
  for(const m of numbered){
    assert.ok(m.sources.some(id=>topic.has(id)),`${m.id}: topic guide`);
    assert.ok(m.sources.some(id=>format.has(id)),`${m.id}: task format`);
  }
});

test('source-forensics quests link every requested anchor epoch directly',()=>{
  const anchors=['state-baptism','state-ice','state-crowning','state-kazan','state-founding','state-poltava'];
  const quests=a.list('quest_hooks').filter(q=>q.mode==='source-forensics');
  for(const id of anchors)assert.ok(quests.some(q=>q.links.includes(id)),id);
});
