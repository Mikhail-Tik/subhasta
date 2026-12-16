'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { OV_COLLECTION, OV_EVENTS, ovDimensions, ovStatusAt } = require('./check_onview');

function read(name) {
  const file = path.join(__dirname, '../audit/on-view/evidence', name + '.csv');
  const rows = fs.readFileSync(file, 'utf8').trimEnd().split(/\r?\n/);
  const keys = rows.shift().split(',');
  return rows.map(line => {
    const values = Array.from((line + ',').matchAll(/("(?:[^"]|"")*"|[^",]*),/g),
      m => m[1].startsWith('"') ? m[1].slice(1,-1).replaceAll('""','"') : m[1]);
    assert.equal(values.length,keys.length);
    return Object.fromEntries(keys.map((k,i) => [k,values[i]]));
  });
}
const rows = read('russian-folio');
const shows = read('russian-folio-history');
const documents = read('russian-folio-sources');
const works = new Map(OV_COLLECTION.map(w => [w.id, w]));

test('Russian folio preserves the source axes, unit caveats and distinct catalogue identities', () => {
  assert.equal(rows.length, 22);
  for (const key of ['id','url','inventory']) assert.equal(new Set(rows.map(r => r[key])).size, rows.length, key);
  for (const r of rows) {
    const w = works.get(r.id), c = w.collection;
    assert.match(r.sourceSHA256,/^[a-f0-9]{64}$/);
    assert(documents.some(d => d.url === r.sourceDocument && d.sha256 === r.sourceSHA256 && Number(d.bytes) > 0), r.id);
    assert(r.locator && r.originalArtist && r.originalTitle && r.originalMedium && r.originalYear, r.id);
    assert.deepEqual([c.institutionId,c.inventory,c.url], [r.institution,r.inventory,r.url]);
    assert.deepEqual([w.artist,w.artistRu,w.title,w.titleRu,w.year,w.yearRu || w.year,w.size,...w.medium,w.checked],
      [r.artist,r.artistRu,r.title,r.titleRu,r.year,r.yearRu,r.size,r.mediumRu,r.medium,r.checked]);
    const { height, width } = ovDimensions(w.size);
    assert.deepEqual([height,width],r.originalDimensions.replaceAll(',','.').replace(/ cm$/,'').split(/[xх×]/).map(Number));
    assert.equal(w.sizeEvidence,r.unitEvidence === 'unit-unprinted' ? 'unit-unprinted' : undefined);
    assert.equal(c.venueId,undefined);
    assert.equal(w.sale,undefined);
    assert.equal(w.image,undefined);
  }
  assert.equal(rows.filter(r => r.unitEvidence === 'unit-unprinted').length,13);
});

test('The nine historical exhibits are tied to the archive and their individual item pages', () => {
  assert.equal(shows.length,9);
  assert.equal(new Set(shows.map(r => r.id)).size,9);
  assert.equal(shows.filter(r => r.eventId === 'rm-catherine-2018').length,4);
  assert.equal(shows.filter(r => r.eventId === 'hermitage-dutch-flemish-met-1988').length,5);
  for (const r of rows) {
    const w = works.get(r.id), x = w.show, h = shows.find(t => t.id === w.id);
    assert.equal(r.eventId,h?.eventId || '');
    assert.equal(ovStatusAt(x,w.checked),h ? 'ended' : 'missing');
    if (!h) { assert.equal(x,null); continue; }
    const e = OV_EVENTS.find(t => t.id === h.eventId);
    assert.equal(e.workIds.filter(id => id === w.id).length,1);
    assert.deepEqual([e.url,e.from,e.to,e.venueId], [h.archiveURL,h.fromDate,h.toDate,x.venueId]);
    assert.deepEqual([x.from,x.to],[e.from,e.to]);
    assert.deepEqual([x.url,x.extraUrl].sort(),[h.archiveURL,h.workEvidence].sort());
    assert(h.excerpt.includes(r.inventory));
    if (r.institution === 'hermitage') {
      assert.equal(x.url,r.url);
      assert.equal(r.sourceSHA256,'6a0c351370c0459912effae8144523761ef1f189878d0531e9ef5ee8dffe2a54');
    } else assert(documents.some(d => d.url === h.workEvidence));
  }
});

test('Related paintings, a documented bequest and alternative dates retain their separate meanings', () => {
  const b = works.get('ru-bakst-menton'), f = works.get('ru-fedotov-major-rm'), l = works.get('ru-lampi-catherine-4561');
  assert.equal(b.collection.inventory,'Р-2660');
  assert.match(b.collection.provenance[0],/завещала галерее Марина Гриценко/);
  assert.equal(b.comparisonUrl,works.get('ru-bakst-gritsenko-portrait').collection.url);
  const other = works.get('ru-fedotov-major'), bust = works.get('ru-lampi-catherine-bust');
  assert.deepEqual([f.comparisonUrl,f.year,other.year],[other.collection.url,'c. 1851','1848']);
  assert.deepEqual([l.comparisonUrl,l.collection.inventory,bust.collection.inventory],[bust.collection.url,'Ж-4561','Ж-4564']);
  assert.deepEqual([l.size,bust.size],['42.5 × 33 cm','68.5 × 54.5 cm']);
  assert.match(l.medium[0],/картон/i);
  assert.match(bust.medium[0],/холст/i);
  assert.equal(works.get('ru-hals-glove').year,'1640s, dates vary');
  assert.equal(works.get('ru-ruisdael-marsh').year,'1660–1670 or 1665–1669');
});
