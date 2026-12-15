'use strict';
// Verify the actual cards rendered for museum plans, including guest routes.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const L10N={lang:'ru'};
const site=vm.createContext({
  L10N,NOW:'2026-12-15',window:{addEventListener(){}},document:{addEventListener(){}},
  esc:s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
});
for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks',
  'onview_calendar','onview','onview_walks','onview_lens']){
  const file=path.join(__dirname,'../src',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const ov=vm.runInContext(`({OV_COLLECTION,ovFieldOpen,ovFieldPlan,ovField,ovFieldNote,ovFieldLink,ovStart,
  ovLensVenue,ovNeighbours,ovVenue,ovVenueLens,ovFieldMuseum,ovFieldHash,ovBadge,ovWorks,ovSource,ovText,ovTitle})`,site);
const starts=ov.OV_COLLECTION.filter(w=>ovLensVenueWithWalk(w));
function ovLensVenueWithWalk(w){const id=ov.ovLensVenue(w);return id&&ov.ovNeighbours(id).length;}
function inspect(w,v,plan){
  const html=ov.ovFieldNote(v,plan);
  const role=w.show?.venueId===v.venueId?(w.collection.venueId===v.venueId?'both':'display'):'collection';
  const card=html.match(/<div data-ol-work="[\s\S]*?<\/div>/)?.[0];
  assert.ok(card,w.id+' '+v.venueId);
  assert.ok(card.includes('data-ol-work="'+w.id+'" data-ol-site="'+role+'"'),w.id);
  assert.ok(card.includes('href="#onview/'+w.id+'"'),w.id);
  assert.ok(card.includes(site.esc(ov.ovTitle(w))),w.id);
  assert.ok(card.includes(site.esc(ov.ovText(...w.collection.provenance))),w.id);
  if(w.collection.inventory)assert.ok(card.includes(site.esc(w.collection.inventory)),w.id);
  assert.ok(card.includes(ov.ovBadge(w)),w.id);
  const sources=[...card.matchAll(/href="(https:[^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(sources,[w.collection.url,...(w.show?[w.show.url]:[])].map(site.esc),w.id);
}
for(const lang of ['ru','en']){
  test(lang+' · preserve the selected museum work at every documented walk origin',t=>{
    L10N.lang=lang;
    assert(starts.length>=773);
    for(const w of starts){
      const id=ov.ovLensVenue(w),v=ov.ovVenue(id),plan=ov.ovStart(id+'~'+w.id);
      assert.equal(plan.subject,w.id);
      const path=ov.ovFieldLink(plan).slice('#onview/'.length);
      for(const suffix of ['','/guest']){
        assert(ov.ovFieldOpen(path+suffix));
        assert.equal(ov.ovFieldHash(),'onview/'+path+suffix);
        inspect(w,v,ov.ovField.route);
      }
      assert(ov.ovFieldOpen(ov.ovVenueLens(v).slice('onview/'.length)+'/work/'+w.id));
      inspect(w,v,ov.ovFieldPlan(id));
      const other=plan.stops[1];
      if(w.show?.venueId!==other&&w.collection.venueId!==other){
        assert.equal(ov.ovFieldMuseum(w.id,other),undefined);
        assert.doesNotMatch(ov.ovFieldNote(ov.ovVenue(other),plan),/data-ol-work=/);
      }
    }
    t.diagnostic(starts.length+' host, guest and direct entries');
  });
}
test('distinguish the owner and the display, a changed building, and an institutional record',()=>{
  L10N.lang='ru';
  const work=ov.ovWorks.get('ru-repin-volost-office');
  for(const id of ['spb-rusmuseum-mikhailovsky','yar-governor']){
    const p=ov.ovStart(id+'~'+work.id);
    inspect(work,ov.ovVenue(id),p);
    assert.equal(ov.ovFieldMuseum(work.id,id),work);
  }
  assert.equal(ov.ovFieldMuseum(work.id,'spb-rusmuseum-benois'),undefined);
  const stay=ov.ovStart('volkhonka');
  const ownerOnly=ov.OV_COLLECTION.find(w=>!ov.ovLensVenue(w));
  assert(ownerOnly);
  assert.doesNotMatch(ov.ovFieldNote(ov.ovVenue(stay.stops[0]),{...stay,subject:ownerOnly.id}),/data-ol-work=/);
  assert.equal(ov.ovFieldMuseum('hockney-pool','paris-fondation-louis-vuitton'),undefined);
});

test('catalogue and field note respect local closure days while retaining exhibition dates',()=>{
  const a=vm.runInContext('({ovDays,ovStatus,ovAvailable,ovDisplayClosed,ovOnDay,OV_EVENTS,ovDisplayExceptions})',site);
  const comedy=ov.ovWorks.get('ru-pushkin-van-loo-comedy');
  const square=ov.ovWorks.get('ru-malevich-black-square');
  const red=ov.ovWorks.get('ru-vangogh-red-vineyard-arles');
  const programme=a.OV_EVENTS.find(e=>e.id==='pushkin-pompadour');
  const prev=a.ovDays.get('Moscow'),lang=L10N.lang;
  try{
    a.ovDays.set('Moscow','2026-12-18');
    assert.equal(a.ovOnDay(programme,'2026-12-18'),false);
    assert.equal(a.ovStatus(comedy),'current');
    assert.equal(a.ovAvailable(comedy),false);
    L10N.lang='ru';assert.match(ov.ovBadge(comedy),/Сегодня закрыто/);
    L10N.lang='en';assert.match(ov.ovBadge(comedy),/Closed today/);
    a.ovDays.set('Moscow','2026-12-21');
    assert.equal(a.ovStatus(square),'permanent');
    assert.equal(a.ovAvailable(square),false);
    assert.equal(a.ovAvailable(red),false);
    a.ovDays.set('Moscow','2026-12-22');
    assert.equal(a.ovAvailable(square),true);
    assert.equal(a.ovAvailable(red),false);
    assert.equal(a.ovAvailable(comedy),true);
    const temporary={...programme,calendar:{closedDates:['2026-12-22']},workIds:[comedy.id]};
    a.ovDisplayExceptions.push(temporary);
    try{
      assert.equal(a.ovAvailable(comedy),false);
      assert.equal(a.ovAvailable(ov.ovWorks.get('ru-pushkin-van-loo-tragedy')),true);
    }finally{a.ovDisplayExceptions.pop();}
    a.ovDays.set('Moscow','2027-03-15');
    assert.equal(a.ovStatus(comedy),'ended');
    assert.equal(a.ovDisplayClosed(comedy),false);
  }finally{
    if(prev===undefined)a.ovDays.delete('Moscow');else a.ovDays.set('Moscow',prev);
    L10N.lang=lang;
  }
});
