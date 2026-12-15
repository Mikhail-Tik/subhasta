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

test('globe requires a finite and bounded position for both cities', ()=>{
  const {ON_VIEW_PLACES}=require('./check_onview');
  for(const name of [anchor.sale.city,anchor.show.city]){
    for(const ll of [[0,91], [-181,0], ['1',42], [NaN,12], [0], undefined]){
      const places=structuredClone(ON_VIEW_PLACES);
      places[name].ll=ll;
      assert.throws(()=>validate([anchor],places),/coordinates/);
    }
  }
  assert.throws(()=>validate([anchor],{}),/coordinates/);
  assert.deepEqual([...ON_VIEW_PLACES.Paris.ll],[2.35,48.86]);
});

test('height, width, optional depth and panel count retain the catalogue proportions', ()=>{
  const {ovDimensions}=require('./check_onview');
  assert.equal(ovDimensions(anchor.size).ratio,304.8/213.36);
  assert.equal(ovDimensions('3 × (198 × 147.5 cm)').ratio,3*147.5/198);
  assert.equal(ovDimensions('104.1 × 48.3 × 30.5 cm').ratio,48.3/104.1);
  for(const size of ['100 × 0 cm','-10 × 15 cm','2 × (5 × 5 cm','20 cm','7 × 7 in','× 8 cm','1 × 999 cm']){
    assert.throws(()=>validate([{...anchor,size}]),/proportions/);
  }
});
test('images require a local file, attribution, licence, museum and image source', ()=>{
  const work=ON_VIEW.find(w=>w.image);
  assert(work);
  for(const field of ['file','credit','url','rights','license','licenseUrl']){
    const image={...work.image};
    delete image[field];
    assert.throws(()=>validate([{...work,image}]),assert.AssertionError);
  }
  for(const file of ['../img.jpg','not-an-image.jpg','https://example.org/1.jpg']){
    assert.throws(()=>validate([{...work,image:{...work.image,file}}]),assert.AssertionError);
  }
});
test('auction results must belong to the house and negative findings need comparison records', ()=>{
  const negative=ON_VIEW.find(w=>!w.show);
  assert.throws(()=>validate([{...negative,comparisonUrl:undefined}]),/comparison/);
  assert.throws(()=>validate([{...anchor,sale:{...anchor.sale,url:anchor.show.url}}]),/auction source/);
  assert.throws(()=>validate([{...anchor,checked:'3000-01-01'}]),/check date/);
  const museum=ON_VIEW.find(w=>w.show?.permanent);
  assert.throws(()=>validate([{...museum,show:{...museum.show,url:''}}]),/source URL/);
  assert.throws(()=>validate([{...museum,checked:undefined}]),/check date/);
});
