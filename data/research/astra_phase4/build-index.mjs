/* Node 24. Reconcile pre-existing card keys. No terminal code execution.
 * Source text, citations and verdicts are never imported from those cards. */
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { modules, kinds, makeAtlas } from './atlas.mjs';
import { hasScale } from './object-scale.mjs';
import { judgeHost, namesBannedSource } from '../../../chrono/src/core/whitelist.ts';

const here = new URL('.',import.meta.url);
const file = rel => readFile(new URL(rel,here),'utf8');
const checksum = v => createHash('sha256').update(v).digest('hex');
const packs=[],files={};
for(const stem of modules){
  const raw=await file(stem+'.json'), obj=JSON.parse(raw);
  assert.equal(obj.module,stem);
  files[stem]={sha256:checksum(raw),bytes:Buffer.byteLength(raw)};
  packs.push(obj);
}
const atlas=makeAtlas(packs), counts={};
for(const kind of kinds) counts[kind]=atlas.list(kind).length;
const sum = keys => keys.sort().reduce((out,k)=>{out[k]=(out[k]??0)+1;return out;},{});
const actors=sum(atlas.list('actors').map(x=>x.role));
const geo=sum(atlas.list().filter(x=>x.geo).map(x=>x.geo.grade));
const grades=sum(atlas.list().map(x=>x.grade));
const works=atlas.list('artifacts');
const inventory=works.filter(r=>r.inventory && r.holder && r.catalog);
const tracked=works.filter(r=>atlas.nearby(r.id,'provenance_trails').some(t=>t.artifact===r.id));
const paintings=tracked.filter(x=>x.medium==='painting');
const references=packs.flatMap(m=>m.sources);
const hosts={};
for(const s of references){
  const host=new URL(s.url).hostname, verdict=judgeHost(s.url);
  assert.ok(verdict!=='banned' && !namesBannedSource(s.title+' '+s.locator),'Source requires removal '+s.id);
  hosts[host]??={verdict,example:s.id,records:0};
  hosts[host].records++;
}
const hostSummary=sum(Object.values(hosts).map(v=>v.verdict));
const questions=atlas.list('quest_hooks').reduce((n,q)=>n+q.steps.length,0);
const dates=atlas.list().flatMap(r=>[r,...(r.steps??[]),r.official,r.witness,r.display,...(r.transaction?.valuesForReview??[])].filter(Boolean)).map(r=>r.date).filter(Boolean);
const doubleDates=dates.filter(x=>x.os).length;
const metrics={counts,actors,grades,geo,withInventory:works.filter(x=>x.inventory).length,withInventoryHolderAndCatalogue:inventory.length,sourceRecords:references.length,
  distinctUrls:new Set(references.map(s=>s.url)).size,hostSummary,tracked:tracked.length,
  paintingsWithTrail:paintings.length,allPaintings:works.filter(r=>r.medium==='painting').length,
  paintingsWithId:paintings.filter(r=>inventory.includes(r)).length,questions,dates:dates.length,doubleDates};
const cases=atlas.list('quest_hooks').filter(q=>q.id.startsWith('forensic-'));
const mappingTargets=[...cases,...atlas.list('walking_routes').filter(r=>r.skill)];
const alignment=Object.fromEntries(mappingTargets.map(r=>[r.id,
  atlas.examLinks(r.id).filter(m=>m.mapping).map(m=>({id:m.mapping.id,shared:m.shared}))]));
Object.assign(metrics,{
  totalRecords:atlas.list().length,trailSteps:atlas.list('provenance_trails').reduce((n,t)=>n+t.steps.length,0),
  trackedWithIdentifier:tracked.filter(r=>r.inventory).length,
  sourceComparisons:sum(atlas.list('duels').map(r=>r.relation)),
  conflictingDecades:new Set(atlas.list('duels').filter(r=>r.relation==='contradiction').map(r=>r.decade)).size,
  forensics:cases.length,duelDecades:new Set(atlas.list('duels').map(r=>r.decade)).size,
  assessed:cases.flatMap(q=>q.steps).filter(s=>s.choices).length,
  cityWalks:atlas.list('walking_routes').filter(w=>w.city).length,
  regionalRoutes:atlas.list('walking_routes').filter(w=>w.id.startsWith('region-')).length,
  examBreakdown:sum(atlas.list('mappings').map(m=>m.exam)),
  fipiWithTask:atlas.list('mappings').filter(m=>m.exam!=='vpr'&&Number.isInteger(m.task)).length,
  collectionExercises:atlas.list('mappings').filter(m=>m.id.startsWith('map-collection-')).length,
  fipiTopics:sum(atlas.list('mappings').filter(m=>m.exam!=='vpr').map(m=>m.subject)),
  artsTopics:atlas.list('mappings').filter(m=>m.exam!=='vpr' && m.arts).length,
  topicMatches:cases.filter(q=>alignment[q.id].length).length,
  assessedBySkill:sum(cases.map(q=>q.skill)),
  evidence:packs.flatMap(p=>p.evidence??[]).length
});
const views=atlas.list('institutions').map(r=>atlas.showcase(r.id));
const labels=atlas.list('catalogue');
const measured=[...works,...labels].filter(hasScale);
metrics.scale={
  objects:measured.length, catalogueLabels:labels.filter(hasScale).length,
  paintingsWithTrail:paintings.filter(hasScale).length,
  withDepth:measured.filter(r=>r.dimensionsCm.depth).length,
  orderedPairs:measured.length*Math.max(0,measured.length-1)
};
const inventoryRows=views.flatMap(v=>v.inventory);
Object.assign(metrics,{
  museumLabels:labels.length,labelsByGrade:sum(labels.map(x=>x.grade)),
  labelsWithNumbers:labels.filter(o=>o.inventory).length,
  visits:views.length,holdings:inventoryRows.length,
  withNumberAndCatalogue:inventoryRows.filter(o=>o.inventory&&o.catalog).length,
  institutionsWithNumbers:views.filter(v=>v.inventory.some(o=>o.inventory&&o.catalog)).length,
  institutionsWithLinkedRoutes:views.filter(v=>v.routes.length).length,
  institutionsWithGuidedRoutes:views.filter(v=>v.routes.some(w=>w.guided)).length
});
const collectionFile='collection_showcases.json';
const cards=JSON.stringify({version:'1.0',views},null,2)+'\n';
if(process.argv.includes('--write'))await writeFile(new URL(collectionFile,here),cards);
else assert.ok(await file(collectionFile)===cards,'Stale collection showcases');
const collections={file:collectionFile,sha256:checksum(cards),bytes:Buffer.byteLength(cards)};
const targetMap={};
const pools={};
for (const table of ['HISTORY','RUSSIA']){
  const src=await file('../../../src/data_'+table.toLowerCase()+'.js');
  const line=src.split('const '+table+'=')[1].split('\n')[0].trim().replace(/;$/,'');
  pools[table]=JSON.parse(line);
}
function join(key, ids) {
  const [table,kind,id]=key.split('.');
  assert.ok(pools[table][kind].some(o=>o.id===id),'Unknown main key '+key);
  const checked=ids.split(' ').map(i=>atlas.get(i).id);
  assert.ok(!Object.hasOwn(targetMap,key),key);
  targetMap[key]=checked;
}
const people = ['pushkin','gogol','turgenev','dostoevsky','tolstoy','lermontov','chekhov'];
for(const person of people) join('RUSSIA.authors.'+person,'letters-'+person);
for(const person of ['pushkin','gogol','dostoevsky','tolstoy','chekhov','glinka','tchaikovsky','dickens','hugo'])
  join('HISTORY.people.'+person,'letters-'+person);
for(const person of ['darwin','faraday','mendeleev','marie-curie'])
  join('HISTORY.people.'+person,'science-'+person);
for(const [id,records] of Object.entries({
  'kiev-988':'state-baptism','kazan-1552':'state-kazan','st-petersburg-1703':'state-founding',
  'poltava-1709':'state-poltava','revolutions-1848':'state-spring state-frankfurt',
  'serfs-1861':'state-emancipation state-manifesto','crimean-war':'state-crimea state-sevastopol science-pirogov',
  'german-unification-1871':'state-germany','italian-unification':'state-italy state-rome',
  'origin-1859':'science-origin','darwin-beagle':'science-darwin','radio-1895':'science-popov',
  'decembrists-1825':'letters-gospel',
})) join('HISTORY.events.'+id,records);
for(const [id,record] of Object.entries({'vladimir-i':'vladimir','alexander-nevsky':'nevsky',
  'ivan-iv':'ivan','peter-i':'peter','alexander-i':'alexander-i','alexander-ii':'alexander-ii'}))
  join('RUSSIA.rulers.'+id,'state-'+record);
join('RUSSIA.stories.nevsky-1240-1242','state-ice state-novgorod state-livonian');
join('RUSSIA.stories.ivan-the-terrible','state-crowning state-kazan');
join('RUSSIA.stories.emancipation-1861','state-emancipation state-zemstvo state-justice');
join('RUSSIA.stories.peter-and-his-city','state-founding state-roth');
join('RUSSIA.stories.decembrists-1825','letters-gospel-trail');
for(const [name,item] of Object.entries({'government-inspector':'inspector','war-and-peace':'war-peace',
  'crime-and-punishment':'crime','dead-souls':'souls'}))join('RUSSIA.works.'+name,'letters-'+item);
const institutions=Object.fromEntries(atlas.list('institutions').map(r=>[r.id,atlas.nearby(r.id).map(x=>x.id).sort()]));
const index={version:'1.0',files,metrics,targetMap,alignment,institutions,collections,hosts:Object.fromEntries(Object.entries(hosts).sort(([a],[b])=>a<b?-1:a>b?1:0))};
const raw=JSON.stringify(index,null,2)+'\n';
if(process.argv.includes('--write')) await writeFile(new URL('index.json',here),raw);
else assert.ok(await file('index.json')===raw,'Stale index, run node build-index.mjs --write');
console.log(JSON.stringify({...metrics,anchors:Object.keys(targetMap).length},null,2));
