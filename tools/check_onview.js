'use strict';
// One copy of the records, shared with the page and the negative tests.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname, '../src/data_onview.js'), 'utf8');
const { ON_VIEW, ON_VIEW_PILOT, ovStatusAt } = vm.runInNewContext(source + '\n;({ON_VIEW, ON_VIEW_PILOT, ovStatusAt})');

const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s))
  && new Date(s).toISOString().slice(0,10) === s;
function link(url) {
  assert(nonempty(url) && /^https:\/\/[^\s<>"]+$/.test(url), 'missing or invalid source URL');
  const u = new URL(url);
  assert(!u.username && !u.password && u.pathname !== '/', 'direct source required');
  return u.hostname.replace(/^www\./, '');
}
function validate(records) {
  const ids = new Set(), sales = new Set(), lots = new Set();
  for (const work of records) {
    const {id, sale, show, checked, hammerId} = work;
    assert(nonempty(id) && /^[a-z0-9-]+$/.test(id) && !ids.has(id), 'missing or duplicate ID');
    ids.add(id);
    assert(!('status' in work), id+' status must be derived from the evidence');
    assert([work.artist,work.artistRu,work.title,work.year,work.size].every(nonempty), id+' identity');
    for (const pair of [work.medium, work.note, ...(work.location ? [work.location] : [])]) {
      assert(Array.isArray(pair) && pair.length === 2 && pair.every(nonempty), id+' bilingual evidence');
    }
    assert(isDay(checked), id+' check date');
    assert(sale && [sale.house,sale.city,sale.lot].every(nonempty), id+' sale');
    assert(isDay(sale.date) && sale.date <= checked, id+' sale date');
    assert(Number.isSafeInteger(sale.price) && sale.price > 0 && /^[A-Z]{3}$/.test(sale.currency), id+' price');
    const house = link(sale.url);
    if (sale.extraUrl !== undefined) link(sale.extraUrl);
    if (work.comparisonUrl !== undefined) link(work.comparisonUrl);
    const key = [sale.house,sale.city,sale.date,sale.lot].join('/');
    assert(!sales.has(key), id+' duplicate lot');
    sales.add(key);
    if (hammerId || !work.pilot) {
      assert(nonempty(hammerId) && !lots.has(hammerId), id+' missing or duplicate Hammer ID');
      lots.add(hammerId);
    }
    if (show === null) continue;
    assert(show && [show.title,show.venue,show.city].every(nonempty), id+' exhibition record');
    assert(!('status' in show), id+' manual exhibition status');
    const organiser = link(show.url);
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
module.exports = {validate, ON_VIEW: structuredClone(ON_VIEW), ON_VIEW_PILOT, ovStatusAt};
