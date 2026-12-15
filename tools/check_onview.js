'use strict';
// One copy of the records, shared with the page and the negative tests.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname, '../src/data_onview.js'), 'utf8');
const { ON_VIEW, ON_VIEW_PILOT, ON_VIEW_PLACES, ovDimensions, ovStatusAt } = vm.runInNewContext(source + '\n;({ON_VIEW, ON_VIEW_PILOT, ON_VIEW_PLACES, ovDimensions, ovStatusAt})');

const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s))
  && new Date(s).toISOString().slice(0,10) === s;
function link(url) {
  assert(nonempty(url) && /^https:\/\/[^\s<>"]+$/.test(url), 'missing or invalid source URL');
  const u = new URL(url);
  assert(!u.username && !u.password && u.pathname !== '/', 'direct source required');
  return u.hostname.replace(/^www\./, '');
}
const saleHosts = new Map([
  ['Christie’s','christies.com'],['Sotheby’s','sothebys.com'],['Phillips','phillips.com'],
  ['Ketterer Kunst','kettererkunst.de'],['Dorotheum','dorotheum.com']
]);
function checkCity(name, places){
  const place=places[name];
  assert(place && nonempty(place.ru) && Array.isArray(place.ll) && place.ll.length === 2
    && place.ll.every(Number.isFinite) && Math.abs(place.ll[0])<=180 && Math.abs(place.ll[1])<=90,
    'missing or invalid coordinates for '+name);
}
function checkImage(img){
  assert(nonempty(img.credit) && ['CC0','CC BY 2.0','CC BY 4.0','CC BY-SA 3.0','CC BY-SA 4.0','Public Domain','NoC-CR 1.0'].includes(img.license),
    'missing credit or unsupported image licence');
  [img.url,img.rights,img.licenseUrl].forEach(link);
  assert(nonempty(img.file) && /^[a-z0-9-]+\.(jpg|png|webp)$/.test(img.file),'invalid preview path');
  const file=path.join(__dirname,'../docs/img/onview',img.file);
  assert(fs.existsSync(file) && fs.statSync(file).size>1000,'missing image '+img.file);
  if(img.caption)assert(Array.isArray(img.caption) && img.caption.length===2 && img.caption.every(nonempty),'image caption');
}
function validate(records, places=ON_VIEW_PLACES) {
  const ids = new Set(), sales = new Set(), lots = new Set();
  for (const work of records) {
    const {id, sale, show, checked, hammerId} = work;
    assert(nonempty(id) && /^[a-z0-9-]+$/.test(id) && !ids.has(id), 'missing or duplicate ID');
    ids.add(id);
    assert(!('status' in work), id+' status must be derived from the evidence');
    assert([work.artist,work.artistRu,work.title,work.year,work.size].every(nonempty), id+' identity');
    const shape=ovDimensions(work.size);
    assert(shape && shape.ratio>=0.03 && shape.ratio<=30, id+' invalid dimensions or proportions');
    if(work.image)checkImage(work.image);
    for (const pair of [work.medium, work.note, ...(work.location ? [work.location] : [])]) {
      assert(Array.isArray(pair) && pair.length === 2 && pair.every(nonempty), id+' bilingual evidence');
    }
    assert(isDay(checked) && checked<=new Date().toISOString().slice(0,10), id+' check date');
    assert(sale && [sale.house,sale.city,sale.lot].every(nonempty), id+' sale');
    assert(isDay(sale.date) && sale.date <= checked, id+' sale date');
    assert(Number.isSafeInteger(sale.price) && sale.price > 0 && /^[A-Z]{3}$/.test(sale.currency), id+' price');
    checkCity(sale.city,places);
    const house = link(sale.url);
    assert(saleHosts.get(sale.house)===house,id+' incorrect auction source');
    if (sale.extraUrl !== undefined) link(sale.extraUrl);
    if (work.comparisonUrl !== undefined) link(work.comparisonUrl);
    const key = [sale.house,sale.city,sale.date,sale.lot].join('/');
    assert(!sales.has(key), id+' duplicate lot');
    sales.add(key);
    if (hammerId || !work.pilot) {
      assert(nonempty(hammerId) && !lots.has(hammerId), id+' missing or duplicate Hammer ID');
      lots.add(hammerId);
    }
    if (show === null) {
      assert(nonempty(work.comparisonUrl),id+' missing comparison or search record');
      continue;
    }
    assert(show && [show.title,show.venue,show.city].every(nonempty), id+' exhibition record');
    assert(!('status' in show), id+' manual exhibition status');
    checkCity(show.city,places);
    const organiser = link(show.url);
    assert(![...saleHosts.values()].includes(organiser),id+' use an institutional source for the display');
    assert(organiser !== house && !organiser.endsWith('.'+house), id+' independent organiser required');
    if (show.extraUrl !== undefined) link(show.extraUrl);
    if (show.permanent === true) {
      assert(show.from === undefined && show.to === undefined, id+' permanent display with dates');
    } else {
      assert(!show.permanent && isDay(show.from) && isDay(show.to)
        && sale.date < show.from && show.from <= show.to, id+' exhibition dates');
    }
  }
}
if (require.main === module) {
  validate(ON_VIEW);
  link(ON_VIEW_PILOT);
  console.log('ON VIEW · '+ON_VIEW.length+' records checked');
}
module.exports = {validate, ON_VIEW: structuredClone(ON_VIEW), ON_VIEW_PILOT, ON_VIEW_PLACES, ovDimensions, ovStatusAt};
