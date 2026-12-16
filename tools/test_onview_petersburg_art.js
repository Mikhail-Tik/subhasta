'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { OV_COLLECTION: works } = require('./check_onview');
const records = new Map(works.map(w => [w.id, w]));
const rows = fs.readFileSync(path.join(__dirname, '../audit/on-view/evidence/petersburg-art.csv'), 'utf8')
  .trimEnd().split(/\r?\n/);
const header = rows.shift().split(',');
const evidence = rows.map(line => {
  const values = Array.from((line + ',').matchAll(/("(?:[^"]|"")*"|[^",]*),/g),
    m => m[1].startsWith('"') ? m[1].slice(1, -1).replaceAll('""', '"') : m[1]);
  assert.equal(values.length, header.length);
  return Object.fromEntries(header.map((name, i) => [name, values[i]]));
});
const compact = s => s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/g,'');
test('Petersburg inventory records retain owner, date, support and measurements', () => {
  assert.equal(new Set(evidence.map(row => row.id)).size, 41);
  assert.equal(new Set(evidence.map(row => row.url)).size, 41);
  const inventories = new Set();
  for (const r of evidence) {
    const w = records.get(r.id), c = w.collection;
    assert.equal(r.http, '200');
    assert.match(r.sha256, /^[a-f0-9]{64}$/);
    const hermitage = r.institution === 'hermitage';
    assert.equal(new URL(c.url).hostname, hermitage ? 'www.newestmuseum.ru' : 'rusmuseumvrm.ru');
    assert.deepEqual([c.url, c.inventory, w.artistRu, w.titleRu, w.size, w.medium[0], w.checked],
      [r.url, r.inventory, r.artistRu, r.titleRu, r.size, r.mediumRu, r.checked]);
    assert.equal(compact(w.yearRu || w.year), compact(r.yearRu));
    const key = r.institution + '/' + compact(c.inventory);
    assert(!inventories.has(key));
    inventories.add(key);
    const author = r.artistRu.split(' ').at(-1);
    for(const text of [author,r.titleRu,r.mediumRu,r.yearRu,r.inventory])
      assert(compact(r.excerpt).includes(compact(text)), r.id + ' ' + text);
    const dimensions = r.excerpt.match(/(\d+(?:[.,]\d+)?)\s*[×xх]\s*(\d+(?:[.,]\d+)?)/);
    assert(dimensions,r.id);
    assert.equal(dimensions.slice(1).join(' × ').replaceAll(',','.') + ' cm',r.size);
    if(hermitage) assert(r.excerpt.includes('Инв.: ' + r.inventory + ' Инв. ГМНЗИ:'));
    if(w.comparisonUrl) assert(works.some(o => o.id !== w.id && o.collection.url === w.comparisonUrl));
  }
});
test('A gallery number is evidence for the listed date and the named building only', () => {
  const rooms = new Map([
    ['Ж-5262', ['mikhailovsky', '15']],
    ['Ж-3571', ['mikhailovsky', '16']],
    ['Ж-3476', ['engineers-castle', '204 а']],
    ['Ж-3293', ['engineers-castle', '232']],
    ['Ж-5813', ['engineers-castle', '235']]
  ]);
  assert.equal(evidence.filter(r=>r.gallery).length,rooms.size);
  for(const r of evidence){
    const w=records.get(r.id),c=w.collection,room=rooms.get(r.inventory);
    if(room){
      assert.equal(c.venueId,'spb-rusmuseum-'+room[0]);
      assert.equal(c.venueId,r.venueId);
      assert.equal(w.show.venueId,c.venueId);
      assert.equal(w.show.galleryAsOf,r.checked);
      assert.equal(w.show.url,r.url);
      assert.equal(w.show.permanent,undefined);
      assert(r.excerpt.includes('Экспонирование '+r.gallery));
      assert(r.gallery.endsWith(w.show.titleRu));
      assert(w.show.titleRu.startsWith('Зал '+room[1]));
    }else{
      assert.equal(c.institutionId,r.institution);
      assert.equal(c.venueId,undefined);
      assert.equal(r.venueId,'');
      assert.equal(r.gallery,'');
      assert.equal(w.show,null);
    }
  }
});
test('Bonnard views in Paris use distinct Hermitage numbers even where the historic numbers coincide', () => {
  const a=records.get('ru-bonnard-paris-evening'), b=records.get('ru-bonnard-paris-morning');
  assert.deepEqual([a.collection.inventory, b.collection.inventory], ['9105','9107']);
  assert.deepEqual([a.size,b.size], ['78 × 121 cm', '78 × 123 cm']);
  for(const w of [a,b]) assert(evidence.find(r=>r.id===w.id).excerpt.includes('Инв. ГМНЗИ: 264'));
  assert.equal(a.comparisonUrl,b.collection.url);
  assert.equal(b.comparisonUrl,a.collection.url);
});
