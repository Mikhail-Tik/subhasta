'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { OV_COLLECTION, OV_PEOPLE, OV_ROLE_DECKS, validatePeople, validateRoles, ovConnection } = require('./check_onview');
const people = new Map(OV_PEOPLE.map(p => [p.id, p]));
const works = new Map(OV_COLLECTION.map(w => [w.id, w]));
const edge = (person, work) => people.get(person).links.find(l => l.workId === work);
const csv = fs.readFileSync(path.join(__dirname, '../audit/on-view/evidence/people-petersburg.csv'), 'utf8')
  .trimEnd().split(/\r?\n/);
const header = csv.shift().split(',');
const evidence = csv.map(line => {
  const values = Array.from((line + ',').matchAll(/("(?:[^"]|"")*"|[^",]*),/g),
    m => m[1].startsWith('"') ? m[1].slice(1, -1).replaceAll('""', '"') : m[1]);
  assert.equal(header.length, values.length);
  return Object.fromEntries(header.map((h,i) => [h,values[i]]));
});
const norm = s => s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/g,'');
test('Every added role uses the same individual item as its supporting museum label', () => {
  const seen = new Set(), hashes = new Map();
  for (const r of evidence) {
    const w=works.get(r.workId), l=edge(r.personId,r.workId);
    assert(w && l);
    const key=r.personId+'/'+r.workId;
    assert(!seen.has(key),key);
    seen.add(key);
    assert.deepEqual([l.kind,l.url,w.collection.url,w.collection.inventory,w.titleRu,w.artistRu,w.year,w.medium[0],w.size,w.checked],
      [r.kind,r.url,r.url,r.inventory,r.titleRu,r.artistRu,r.year,r.medium,r.size,r.checked]);
    assert.match(r.sha256,/^[0-9a-f]{64}$/);
    assert(r.excerpt.includes(r.inventory) && norm(r.excerpt).includes(norm(r.titleRu)),key);
    if(hashes.has(r.workId))assert.equal(hashes.get(r.workId),r.sha256);
    hashes.set(r.workId,r.sha256);
    if(r.kind==='artist')assert.equal(w.artistRu,people.get(r.personId).name[0]);
  }
  assert.equal(seen.size,56);
  assert.equal(hashes.size,34);
});
test('Petersburg collectors remain distinct from each other, from artists and from current owners', () => {
  const records=evidence.filter(r=>r.kind==='former-collection');
  assert.equal(records.length,17);
  const credited = new Map([
    ['sergei-shchukin','Щукин Сергей Иванович'],
    ['ivan-morozov','Морозов Иван Абрамович'],
    ['mikhail-morozov','М.А. Морозова и М.К. Морозовой (с 1903)']
  ]);
  for (const r of records) {
    assert.equal(r.sourceKind,'hermitage');
    assert(r.excerpt.includes(credited.get(r.personId)));
    assert(r.excerpt.includes('Инв.: '+r.inventory+' Инв. ГМНЗИ:'));
    for(const p of credited.keys()) if(p!==r.personId) assert(!edge(p,r.workId));
  }
  const joint=edge('mikhail-morozov','ru-bonnard-over-fence');
  assert.match(joint.relation[0],/Маргариту Морозову с 1903/);
  assert.match(joint.relation[1],/Margarita Morozova from 1903/);
  assert(!records.some(r=>r.workId==='ru-matisse-sunflowers-vase'));
  const copy=structuredClone(people.get('ivan-morozov'));
  copy.links.push(joint);
  assert.throws(()=>validatePeople([copy]),/collector/);
});
test('Repin, Kustodiev and Grabar each have a separate documented role on the State Council canvas', () => {
  const work='ru-repin-council';
  for(const [id,kind,proof] of [
    ['ilya-repin','artist','Сам Репин исполнял главную центральную часть'],
    ['boris-kustodiev','studio-assistant','периферийной левой части'],
    ['igor-grabar','critic','По словам И. Э. Грабаря']
  ]){
    const r=evidence.find(row=>row.workId===work&&row.personId===id);
    assert.equal(r.kind,kind);
    assert.equal(r.inventory,'Ж-4088');
    assert(r.excerpt.includes(proof));
    const p=structuredClone(people.get(id));
    p.links.find(l=>l.workId===work).kind=kind==='critic'?'studio-assistant':'critic';
    assert.throws(()=>validatePeople([p]),/State Council role/);
  }
  assert.equal(edge('igor-grabar','ru-kustodiev-grabar').kind,'depicted');
  assert.equal(edge('boris-kustodiev','ru-kustodiev-grabar').kind,'artist');
  const p=structuredClone(people.get('boris-kustodiev'));
  p.links.find(l=>l.workId==='ru-kustodiev-grabar').kind='studio-assistant';
  assert.throws(()=>validatePeople([p]),/State Council role/);
});
test('Portraits, recollections and literary credits preserve their different roles', () => {
  const blok=edge('alexander-blok','ru-samokhvalov-blok');
  assert.equal(blok.kind,'depicted');
  assert.match(blok.relation[0],/знаком не был/);
  assert.match(blok.relation[1],/did not know him personally/);
  assert(evidence.some(r=>r.personId==='alexander-blok'&&r.excerpt.includes('Я никогда не был знаком с А. Блоком')));
  assert.equal(edge('mstislav-dobuzhinsky','ru-kustodiev-dobuzhinsky').kind,'depicted');
  assert.equal(edge('mstislav-dobuzhinsky','yar-dobuzhinsky-babenchikov').kind,'artist');
  for(const id of ['studio','records']){
    const d=OV_ROLE_DECKS.find(d=>d.id===id);
    validateRoles([d]);
    for (const [work,a,b] of d.rounds) {
      const refs=evidence.filter(r=>r.workId===work&&[a,b].includes(r.personId));
      assert.equal(refs.length,2);
      assert.equal(refs[0].sha256,refs[1].sha256);
      assert.notEqual(refs[0].kind,refs[1].kind);
    }
  }
  const path=ovConnection('alexander-samokhvalov','mstislav-dobuzhinsky');
  assert.equal(path[0].workId,'ru-samokhvalov-blok');
  assert.equal(path[0].to,'alexander-blok');
});
