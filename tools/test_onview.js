'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {validate, ON_VIEW, ON_VIEW_PILOT, ovStatusAt} = require('./check_onview');
const anchor = ON_VIEW.find(w=>w.id==='hockney-pool');

test('every published record has a sale, identity, evidence note and check date', ()=>{
  validate(ON_VIEW);
  assert.equal(anchor.sale.price, 90312500);
  assert.equal(anchor.sale.lot, '9C');
  assert.equal(anchor.show.to, '2025-09-01');
  assert(anchor.sale.extraUrl && anchor.show.extraUrl);
});
test('Christie’s sale 23171 begins with ten consecutive paintings, including the negative searches', ()=>{
  assert.match(ON_VIEW_PILOT,/23171/);
  const pilot = ON_VIEW.filter(w=>w.pilot);
  assert.equal(pilot.length,10);
  pilot.forEach((w,i)=>{
    assert.equal(w.sale.house,'Christie’s');
    assert.equal(w.sale.date,'2024-05-14');
    assert.equal(w.sale.lot,(27+i)+'A');
    assert.equal(w.sale.url,'https://www.christies.com/en/lot/lot-'+(6482275+i));
  });
  assert(pilot.some(w=>w.show===null));
});
test('no manual confirmation, missing check date, copied auction page or malformed show can pass', ()=>{
  for (const corrupt of [
    w=>delete w.show.url, w=>w.show.url=' ', w=>w.show.url=w.sale.url,
    w=>w.show.url='javascript:void(0)', w=>delete w.checked, w=>w.checked='2026-02-30',
    w=>w.show.from=w.sale.date, w=>w.show.to='2025-04-01', w=>delete w.sale.url,
    w=>delete w.show, w=>w.medium=['',''], w=>w.show={permanent:true},
    w=>{w.show=null;w.status='confirmed';}, w=>{w.show=null;delete w.checked;}
  ]) {
    const work=structuredClone(anchor);
    corrupt(work);
    assert.throws(()=>validate([work]), assert.AssertionError);
  }
  assert.throws(()=>validate([anchor,anchor]),/duplicate ID/);
});
test('the opening and closing days are inclusive and an unknown show stays unknown', ()=>{
  const show=anchor.show;
  assert.equal(ovStatusAt(show,'2025-04-08'),'upcoming');
  assert.equal(ovStatusAt(show,'2025-04-09'),'current');
  assert.equal(ovStatusAt(show,'2025-09-01'),'current');
  assert.equal(ovStatusAt(show,'2025-09-02'),'ended');
  assert.equal(ovStatusAt(null,'2025-09-02'),'missing');
  assert.equal(ovStatusAt(ON_VIEW.find(w=>w.show?.permanent).show,'2026-12-15'),'permanent');
});
