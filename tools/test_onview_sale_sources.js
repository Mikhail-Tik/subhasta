'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {validate}=require('./check_onview');
const L10N={lang:'ru'};
const site=vm.createContext({L10N,NOW:'2026-12-15',window:{addEventListener(){}},document:{addEventListener(){}},esc:s=>String(s)});
for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks','onview_calendar','onview']){
  const file=path.join(__dirname,'../src',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const {ON_VIEW,ovSaleDocuments,ovSaleLinks,ovCredit}=vm.runInContext('({ON_VIEW,ovSaleDocuments,ovSaleLinks,ovCredit})',site);
const get=id=>ON_VIEW.find(w=>w.id===id);
test('every auction amount in the register links to its own evidence on the work card',()=>{
  const file=path.join(__dirname,'../audit/on-view/evidence/sale-results.csv');
  const rows=fs.readFileSync(file,'utf8').trim().split(/\r?\n/).slice(1);
  const seen=new Set();
  for(const row of rows){
    const [id,currency,amount,...rest]=row.split(','),url=rest.join(',');
    const w=get(id),s=w.sale,html=ovSaleLinks(w);
    assert(!seen.has(id));seen.add(id);
    assert.equal(s.currency,currency,id);assert.equal(s.price,Number(amount),id);
    assert.equal(ovSaleDocuments(s).result,url,id);
    assert(html.includes('href="'+url+'"'),id);
    if(s.house==='Sotheby’s'){
      const {lot,result}=ovSaleDocuments(s);
      assert.match(lot,/\/en\/(buy\/auction|auctions)\//,id);
      assert.notEqual(lot,result,id);
      assert(html.indexOf(lot)>=0&&html.indexOf(lot)<html.indexOf(result),id);
    }
  }
  assert.equal(seen.size,ON_VIEW.length);
});
test('Sotheby’s lot, price index and earlier auction are separate documents in both languages',()=>{
  for(const lang of ['ru','en']){
    L10N.lang=lang;
    for(const [id,prior] of [['giacometti-nez'],['picasso-montre'],['melendez-oranges',/2012.*642/],['canaletto-salute',/2020.*64/]]){
      const w=get(id),s=w.sale,html=ovSaleLinks(w);
      assert.match(html,lang==='ru'?/Лот Sotheby’s.*Индекс результатов/:/Sotheby’s lot.*Results index/);
      assert.equal((html.match(/href=/g)||[]).length,prior?3:2);
      if(prior){
        assert.match(html,prior);
        assert(html.indexOf(s.extraUrl)>html.indexOf(s.priceUrl));
      }else{
        assert(html.startsWith('<a href="'+s.extraUrl+'"'));
        if(!w.show&&!w.image)assert(ovCredit(w,true).includes(s.extraUrl));
      }
    }
  }
  L10N.lang='ru';
  assert.match(ovSaleLinks(get('hockney-pool')),/Таблица результатов, с. 1/);
});
test('an older provenance lot cannot stand in for the recorded price',()=>{
  for(const change of [s=>delete s.priceUrl,s=>delete s.previousLot,s=>delete s.extraUrl,
    s=>s.priceUrl=s.url,s=>s.priceUrl=s.extraUrl,s=>s.previousLot.date=s.date,s=>s.previousLot.house='Christie’s']){
    const w=structuredClone(get('canaletto-salute'));
    change(w.sale);
    assert.throws(()=>validate([w]),/price source|previous lot/);
  }
});
test('Warhol’s ten sheets use the Ketterer catalogue for the frame and press release for the price',()=>{
  const w=get('warhol-flowers'),s=w.sale;
  const {lot,result}=ovSaleDocuments(s);
  assert.match(lot,/EveningSale-EN\.pdf#page=108$/);
  assert.match(result,/09122024\.pdf#page=3$/);
  assert(ovCredit(w,true).includes(lot));
  assert(ovSaleLinks(w).includes(result));
});
