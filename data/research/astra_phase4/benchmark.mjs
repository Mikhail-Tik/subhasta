// Node only. Supply a trusted local ES module, never a URL or a revision name.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { kinds, modules, makeAtlas } from './atlas.mjs';

const args = process.argv.slice(2);
if (!global.gc || (args.length && (args.length!==2 || args[0]!=='--baseline'))) {
  throw new Error('Usage: node --expose-gc benchmark.mjs [--baseline /path/to/previous/atlas.mjs]');
}
const builds = [{name:'current',makeAtlas}];
if (args.length) {
  const baseline = await import(pathToFileURL(args[1]).href);
  assert.deepEqual(baseline.modules,modules,'Versions require different module sets');
  builds.unshift({name:'baseline',makeAtlas:baseline.makeAtlas});
}
const packs = modules.map(id=>JSON.parse(readFileSync(new URL(id+'.json',import.meta.url),'utf8')));
const queries = [
  ['Ж-24','ru'], ['Repin','en'], ['Тёр','ru'], ['Fyodor','en'], ['Ж-3398','ru'],
  ['A 3225','en'], ['Париж','ru'], ['19','en'], ['Нев','ru'], ['1853','en']
];
// Make four disjoint graphs in memory. Rename IDs and all references to them.
// This is a load test, not additional historical coverage.
function enlarged() {
  const ids=new Set(packs.flatMap(p=>[...kinds,'sources'].flatMap(k=>(p[k]??[]).map(x=>x.id))));
  const copies=Array.from({length:4},(_,i)=>
    JSON.parse(JSON.stringify(packs,(_,v)=>ids.has(v)?'copy-'+i+'-'+v:v)));
  return packs.map((p,i)=>Object.fromEntries(Object.entries(p).map(([key,value])=>
    [key,Array.isArray(value)?copies.flatMap(c=>c[i][key]):value])));
}
function check(data) {
  const models=builds.map(b=>b.makeAtlas(data));
  const ids=rows=>rows.map(x=>x.id);
  const expected=ids(models[0].list());
  for(const model of models.slice(1)){
    assert.deepEqual(ids(model.list()),expected);
    for(const kind of [undefined,...kinds])for(const [term,lang] of queries){
      assert.deepEqual(ids(model.search(term,lang,kind)),ids(models[0].search(term,lang,kind)),
        'Search order changed for '+[term,lang,kind??'all'].join(' / '));
    }
  }
  return expected.length;
}
function measure(build,data) {
  global.gc();
  const start=performance.now();
  const a=build.makeAtlas(data);
  const ready=performance.now();
  a.search(...queries[0]);
  const first=performance.now();
  a.search(...queries[1]); // Prime the other language before timing repeated queries.
  function repeated(kind) {
    const t=performance.now();
    for(const [term,lang] of queries)a.search(term,lang,kind);
    return (performance.now()-t)/queries.length;
  }
  return {init:ready-start,firstRU:first-ready,warmAll:repeated(),warmArtifacts:repeated('artifacts')};
}
console.log('Node',process.version,'· in-memory milliseconds, excluding JSON parsing, I/O and rendering.');
console.log('Median of 7 rounds after 2 warm-ups. Alternating builds, GC before each new model.');
console.log('First RU search on a fresh model. Warm columns average 10 alternating RU/EN searches per round.');
for(const data of [packs,enlarged()]){
  const snapshot=JSON.stringify(data);
  const count=check(data);
  const samples=builds.map(b=>({...b,runs:[]}));
  for(let round=0;round<9;round++){
    for(const sample of round%2?[...samples].reverse():samples){
      const result=measure(sample,data);
      if(round>=2)sample.runs.push(result);
    }
  }
  assert.ok(snapshot===JSON.stringify(data),'A build changed the shared input data');
  console.log(count,'rows',data===packs?'(catalogue)':'(4× synthetic)');
  if(builds.length>1)console.log((kinds.length+1)*queries.length,'ordered search comparisons passed');
  console.table(samples.map(({name,runs})=>({
    name,...Object.fromEntries(Object.keys(runs[0]).map(key=>
      [key,Number(runs.map(r=>r[key]).sort((a,b)=>a-b)[3].toFixed(4))]))
  })));
}
