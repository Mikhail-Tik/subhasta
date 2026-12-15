'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {OV_COLLECTION, ovDimensions} = require('./check_onview');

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
const added = read('met-open-works');
const history = read('met-open-history');
const catalog = new Map(OV_COLLECTION.map(w => [w.id,w]));

test('The Met Open Access registers bind the object page, rights and actual JPEG bytes', () => {
  const archived = ['met-images','met-stage-images','met-tate-images','met-paper-evidence'].flatMap(read);
  const verified = new Set();
  for (const r of [...archived,...added]) {
    const w = catalog.get(r.id), img = w.image;
    assert(!verified.has(w.id),w.id);
    verified.add(w.id);
    assert.equal(img.file,w.id + '.jpg');
    assert.equal(img.credit,'The Metropolitan Museum of Art');
    assert.equal(img.url,r.catalogue || r.url);
    assert.equal(img.url,w.collection.url);
    assert.equal(img.url,'https://www.metmuseum.org/art/collection/search/' + w.id.slice(4));
    assert.equal(img.license,'CC0');
    assert.equal(img.license,r.license || r.licence);
    assert.equal(img.rights,r.museumPolicy || r.rights);
    assert.equal(img.licenseUrl,'https://creativecommons.org/publicdomain/zero/1.0/');
    assert.equal(r.displayRights || r.label,'Public Domain');
    assert.equal(new URL(r.sourceJPEG || r.originalJPEG || r.imageUrl).hostname,'images.metmuseum.org');
    const buf = fs.readFileSync(path.join(__dirname,'../docs/img/onview',img.file));
    assert.equal(buf.readUInt16BE(0),0xffd8);
    assert.equal(createHash('sha256').update(buf).digest('hex'),r.sha256,w.id);
    assert.equal(buf.length,Number(r.bytes || r.size),w.id);
  }
  assert.equal(verified.size,216);
});

test('The ten additional records separate a dated gallery listing, a past exhibition and an unverified display', () => {
  assert.equal(added.length,10);
  assert.equal(new Set(added.map(r => r.inventory)).size,10);
  assert.equal(new Set(added.map(r => r.sha256)).size,10);
  for (const r of added) {
    const w = catalog.get(r.id), x = w.show;
    assert.equal(r.publicDomain,'True');
    assert(r.permission.includes('unrestricted commercial and noncommercial use without permission or fee'));
    for (const h of [r.apiSha256,r.catalogueSha256,r.sourceSha256]) assert.match(h,/^[0-9a-f]{64}$/);
    assert.equal(new URL(r.sourceJPEG).pathname.split('/').at(-1),new URL(r.original).pathname.split('/').at(-1));
    assert.deepEqual([w.artist,w.title,w.year,w.medium[1],w.size,w.collection.inventory,w.checked],
      [r.artist,r.title,r.year,r.medium,r.size,r.inventory,r.checked]);
    assert.deepEqual(w.image.caption,[r.captionRu,r.captionEn]);
    const d = ovDimensions(w.size);
    assert.equal(d.panels,w.id==='met-436282'?2:1);
    const geometry = 100*(Number(r.width)/Number(r.height)/d.ratio-1);
    assert(Math.abs(geometry-Number(r.photoRatioDeltaPct))<.01,w.id);
    if (d.panels===2) assert(/frames/.test(r.captionEn));
    if (r.history) {
      const citation = history.find(h => h.id===w.id && h.selected==='1');
      assert.equal(citation.excerpt,r.history);
      assert.equal(citation.sha256,r.catalogueSha256);
      assert(r.history.startsWith('New York. The Metropolitan Museum of Art.'));
      assert(r.history.includes(x.title) && x.from<x.to && x.to<w.checked);
    } else if (r.display==='Not on view') {
      assert.equal(x,null);
    } else {
      assert.equal(x.galleryAsOf,r.checked);
      assert(r.display.endsWith(x.title));
      assert.equal(x.permanent,undefined);
    }
  }
  assert.equal(added.filter(r => r.history).length,3);
  assert.equal(added.filter(r => r.display==='Not on view').length,9);
  assert.match(catalog.get('met-436282').collection.provenance[1],/Imperial Hermitage/);
  assert.match(catalog.get('met-384800').artist,/Gourdet/);
  assert.match(catalog.get('met-333986').image.caption[1],/Monochrome/);
});

test('Each of the 29 Met exhibition links has an individual New York history entry', () => {
  const {OV_EVENTS} = require('./check_onview');
  const cited = history.filter(r => r.eventId);
  assert.equal(cited.length,29);
  const exhibitions = new Map([
    ['met-1988-degas',['1988-09-27','1989-01-08','September 27, 1988–January 8, 1989',26]],
    ['met-2018-delacroix-survey',['2018-09-17','2019-01-06','September 17, 2018–January 6, 2019',2]],
    ['met-2015-fashion-virtue',['2015-10-20','2016-01-10','October 20, 2015–January 10, 2016',1]]
  ]);
  for (const [id,[from,to,range,count]] of exhibitions) {
    const e = OV_EVENTS.find(item => item.id === id);
    const rows = cited.filter(r => r.eventId === id);
    assert.deepEqual([e.from,e.to,e.venueId,e.sourceKind],[from,to,'new-york-met-fifth-avenue','exhibitionHistory']);
    assert.equal(rows.length,count);
    assert.equal(new Set(rows.map(row => row.id)).size,count);
    for (const r of rows) {
      const w = catalog.get(r.id);
      assert.equal(w.collection.url,r.catalogue);
      assert(e.workIds.includes(r.id));
      assert.match(r.sha256,/^[a-f0-9]{64}$/);
      assert(r.excerpt.startsWith('New York. The Metropolitan Museum of Art. "' + e.title[1] + '," ' + range));
      assert.equal(w.eventSources?.[id] || w.show?.url,r.catalogue);
    }
  }
});
