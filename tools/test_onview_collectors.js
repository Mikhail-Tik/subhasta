'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {OV_COLLECTION:works,OV_PEOPLE:people,OV_ROLE_DECKS:decks,ovConnection,validatePeople,validateRoles}=require('./check_onview');
const person=id=>people.find(p=>p.id===id);
const edge=(p,w)=>person(p).links.find(l=>l.workId===w);
const ivan='ivan-morozov',mikhail='mikhail-morozov',sergei='sergei-shchukin';
const samary='ru-renoir-jeanne-samary-pushkin',full='ru-renoir-jeanne-samary-full';
function readCSV(name){
  const lines=fs.readFileSync(path.join(__dirname,'../audit/on-view/evidence/'+name+'.csv'),'utf8').trimEnd().split(/\r?\n/);
  const cols=lines.shift().split(',');
  return lines.map(line=>{
    const row=Array.from((line+',').matchAll(/("(?:[^"]|"")*"|[^",]*),/g),m=>
      m[1].startsWith('"')?m[1].slice(1,-1).replaceAll('""','"'):m[1]);
    assert.equal(row.length,cols.length);
    return Object.fromEntries(cols.map((c,i)=>[c,row[i]]));
  });
}
test('collector and artist registers bind each link to an individual work',()=>{
  const records=readCSV('people-catalogues'),proof=readCSV('people-collectors');
  const catalogue=new Map(records.map(r=>[r.workId,r]));
  assert.equal(catalogue.size,61);
  assert.equal(proof.length,120);
  const seen=new Set();
  for(const r of proof){
    const w=works.find(w=>w.id===r.workId),src=catalogue.get(r.workId),link=edge(r.personId,r.workId);
    const key=r.personId+'/'+r.workId;
    assert(w&&src&&link&&!seen.has(key),key);
    seen.add(key);
    for(const doc of [r,src]){
      assert.deepEqual([doc.inventory,doc.year,doc.medium,doc.artistRu,doc.titleRu,doc.size,doc.checked],
        [w.collection.inventory,w.year,w.medium[0],w.artistRu,w.titleRu,w.size,w.checked]);
      assert.match(doc.sha256,/^[a-f0-9]{64}$/);
      assert(doc.excerpt.length>19);
    }
    assert.equal(w.collection.url,src.url);
    assert.equal(link.url,r.url);
    assert.equal(link.kind,r.kind);
    if(src.url===r.url)assert.equal(src.sha256,r.sha256);
    if(r.kind==='artist')assert.equal(src.url,r.url);
    else if(r.personId===ivan)assert.match(r.excerpt,/Ivan Morozov|Иван[а]? Морозов|Морозов Иван|И\.\s*А\. Морозов/);
    else if(r.personId===mikhail)assert.match(r.excerpt,/Mikhaïl Morozov|Морозов Михаил|М\.\s*А\. Морозов/);
    else assert.match(r.excerpt,/Sergei Shchukin|Сергея Щукина|Щукин Сергей/);
  }
});
test('collector names, supporting pages and exhibition context are not interchangeable',()=>{
  const all=new Set();
  for(const [who,count] of [[sergei,30],[ivan,25],[mikhail,5]]){
    const p=person(who);
    assert.equal(p.links.length,count);
    validatePeople([p]);
    for(const e of p.links){assert(!all.has(e.workId));all.add(e.workId);}
    assert.throws(()=>validatePeople([{...p,name:person(who===ivan?mikhail:ivan).name}]));
  }
  const change=(who,id,edit)=>{
    const p=structuredClone(person(who));edit(p.links.find(e=>e.workId===id));
    assert.throws(()=>validatePeople([p]));
  };
  change(ivan,samary,l=>{l.url=works.find(w=>w.id===samary).collection.url;});
  change(mikhail,full,l=>{l.kind='donor';});
  change(sergei,'ru-matisse-pink-studio',l=>{l.kind='former-collection';});
  assert.equal(edge(sergei,'ru-matisse-pink-studio').kind,'exhibition-context');
  assert.equal(edge(ivan,samary).kind,'former-collection');
  assert.equal(edge(mikhail,full).kind,'former-collection');
  assert(edge(ivan,samary).url.endsWith('#page=33'));
  assert(!edge(ivan,full)&&!edge(mikhail,samary));
  assert(!edge(ivan,'ru-serov-mika-morozov'));
  const a=structuredClone(person(ivan));
  a.links.push(edge(mikhail,full));
  assert.throws(()=>validatePeople([a]),/collector/);
});
test('Renoir connects the Samary portraits without creating an alias for any other artist',()=>{
  const p=person('auguste-renoir');
  validatePeople([p]);
  for(const id of [samary,full])assert.equal(edge(p.id,id).kind,'artist');
  assert.throws(()=>validatePeople([{...p,id:'other-renoir'}]));
  assert.throws(()=>validatePeople([{...p,name:[p.name[0],'Another Renoir']}]));
  const collectors=decks.find(d=>d.id==='collectors');
  validateRoles([collectors]);
  assert.equal(collectors.rounds[1][1],mikhail);
  assert.equal(collectors.rounds[2][1],ivan);
  const route=ovConnection(ivan,sergei);
  assert.equal(route.length,2);
  assert.notEqual(route[0].workId,route[1].workId);
  assert(route.every(step=>edge(step.from,step.workId)&&edge(step.to,step.workId)));
});
