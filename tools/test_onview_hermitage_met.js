'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { OV_COLLECTION, OV_EVENTS, OV_VENUES, validateMuseums, ovDimensions, ovStatusAt } = require('./check_onview');

const file = path.join(__dirname, '../audit/on-view/evidence/hermitage-met-1988.csv');
const lines = fs.readFileSync(file, 'utf8').trimEnd().split(/\r?\n/);
const header = lines.shift().split(',');
const records = lines.map(line => {
  const values = Array.from((line + ',').matchAll(/("(?:[^"]|"")*"|[^",]*),/g),
    m => m[1].startsWith('"') ? m[1].slice(1,-1).replaceAll('""','"') : m[1]);
  assert.equal(values.length, header.length);
  return Object.fromEntries(header.map((name,i) => [name,values[i]]));
});
const eventId = 'hermitage-dutch-flemish-met-1988';
const pdf = 'https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=';
test('Hermitage loans to The Met in 1988 retain their distinct catalogue identities and dates', () => {
  const event = OV_EVENTS.find(e => e.id === eventId);
  const works = new Map(OV_COLLECTION.map(w => [w.id,w]));
  assert.equal(records.length, 32);
  for (const field of ['id','inventory','url','catalogueNumber']) {
    assert.equal(new Set(records.map(row => row[field])).size, records.length, field);
  }
  for (const r of records) {
    const w = works.get(r.id), c = w.collection, x = w.show;
    assert.equal(r.http, '200');
    assert.equal(r.sha256, '6a0c351370c0459912effae8144523761ef1f189878d0531e9ef5ee8dffe2a54');
    assert.equal(c.institutionId, 'hermitage');
    assert.equal(c.venueId, undefined);
    assert.equal(c.inventory, r.inventory);
    assert.equal(c.url, pdf + r.pdfPage);
    assert.equal(c.url, r.url);
    assert.equal(c.extraUrl || c.url, r.provenanceURL);
    assert([c.extraUrl,c.url].includes(r.dateURL));
    assert(r.dateQuote && r.provenanceQuote);
    assert.deepEqual([w.artist,w.artistRu,w.title,w.titleRu,w.year,w.yearRu || w.year,w.size,...w.medium,w.checked],
      [r.artist,r.artistRu,r.title,r.titleRu,r.year,r.yearRu,r.size,r.mediumRu,r.medium,r.checked]);
    assert(ovDimensions(w.size)?.ratio > 0);
    assert.deepEqual([x.url,x.extraUrl,x.venueId,x.from,x.to], [r.url,r.eventUrl,r.venueId,r.showFrom,r.showTo]);
    assert.deepEqual([r.eventId,event.url,event.venueId,event.from,event.to],
      [eventId,pdf + '5','new-york-met-fifth-avenue','1988-03-26','1988-06-05']);
    assert(event.workIds.includes(w.id));
    assert.equal(ovStatusAt(x,w.checked),'ended');
    assert.equal(w.sale,undefined);
  }
});

test('A nearby page, altered inventory, different PDF or missing event cannot prove a Hermitage loan', () => {
  const sample = OV_COLLECTION.find(w => w.id === records[0].id);
  for (const mutate of [
    w => { w.collection.url = w.show.url = pdf + '30'; },
    w => { w.collection.inventory = '3784'; },
    w => { w.collection.url = w.show.url = w.collection.url.replace('491977de','591977de'); },
    w => { w.show.extraUrl = pdf + '6'; },
    w => { w.show.from = '1988-03-25'; },
    w => { w.show = null; },
    (w,e) => { e.workIds = e.workIds.filter(id => id !== w.id); }
  ]) {
    const w = structuredClone(sample), e = structuredClone(OV_EVENTS.find(item => item.id === eventId));
    mutate(w,e);
    assert.throws(() => validateMuseums([w],[e],OV_VENUES), /collection owner evidence/);
  }
});
