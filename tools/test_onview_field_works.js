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

test('every museum record offers distinct starts with the same subject, traceable source and walking time',t=>{
  const api=vm.runInContext('({ovMuseumStarts,ovWorkWalk,ovEncode,ovDecode,ovDistance,OV_FOOT,OV_COLLECTION_OWNERS})',site);
  let dual=0,cross=0,theme=0;
  for(const w of ov.OV_COLLECTION){
    const items=api.ovMuseumStarts(w),html=api.ovWorkWalk(w),gallery=w.show?.venueId,m=w.collection;
    const home=m.venueId||api.OV_COLLECTION_OWNERS[m.institutionId].routeId;
    const starts=[...new Set([gallery,ov.ovStart(home+'~'+w.id).stops[0]].filter(Boolean))];
    assert.deepEqual(Array.from(items,r=>r.plan.stops[0]),starts,w.id);
    assert.equal(items[0].key,gallery||home,w.id);
    if(items.length===2)dual++;
    if(new Set(starts.map(id=>ov.ovVenue(id).city)).size===2)cross++;
    for(const {key,kind,plan} of items){
      if(kind==='theme'){
        theme++;assert.equal(m.venueId,undefined);assert.equal(key,home);
        assert.equal(ov.ovFieldMuseum(w.id,plan.stops[0]),undefined);
      }
      if(kind==='collection')assert.equal(key,m.venueId);
      if(kind==='show')assert.equal(key,gallery);
      assert.equal(api.ovDecode(api.ovEncode(plan)).subject,w.id);
      assert.equal(plan.when,'');
      assert(html.includes('href="#onview/plan/'+key+'~'+w.id+'"'));
      assert(html.includes(site.esc(kind==='show'?w.show.url:m.url)));
      assert(html.includes(api.ovDistance(plan)));
      for(const [i,b] of plan.stops.slice(1).entries())assert(api.OV_FOOT[plan.stops[i]][b][1]>0);
    }
  }
  assert(dual>=138&&cross>=58&&theme>=320);
  t.diagnostic(dual+' dual, '+cross+' different cities, '+theme+' institution routes');
});
test('archive actions retain the subject without scheduling a past session or assuming admission',()=>{
  const api=vm.runInContext('({OV_EVENTS,ovAddress,ovEventStatus,ovSubject,ovDays,ovWorkWalk,ovProgramLines,ovReplyText})',site);
  const e=api.OV_EVENTS.find(e=>e.id==='exhibition-hockney-pool'),id=e.venueId;
  const old=L10N.lang,prior=api.ovDays.get('Saint Petersburg');
  try{
    for(const lang of ['ru','en']){
      L10N.lang=lang;
      const html=api.ovAddress(ov.ovVenue(id),e.id,true,true);
      assert.match(html,lang==='ru'?/прошедшего события/:/past event/);
      assert(html.includes('href="#onview/plan/'+id+'~'+e.id+'"'));
      const plan=ov.ovStart(id+'~'+e.id);
      assert.equal(plan.when,'');assert.equal(plan.sessionChoice,undefined);
      assert.match(api.ovSubject(plan),lang==='ru'?/Событие завершилось/:/This event has ended/);
      const invite=api.ovProgramLines(plan).join(' ');
      assert.match(invite,lang==='ru'?/Прошедшее событие/:/Past event/);
      assert.doesNotMatch(invite,/билеты|tickets/);
      assert.match(api.ovReplyText(plan),lang==='ru'?/Архив/:/Past event/);
      assert.doesNotMatch(api.ovAddress(ov.ovVenue(id),e.id,false,true),/ow-leg-preview|ov-walk-link/);
      api.ovDays.set('Saint Petersburg','2026-12-15');
      const work=ov.ovWorks.get('ru-kustodiev-mirror');
      assert.match(api.ovWorkWalk(work),/ov-day-off/);
      api.ovDays.set('Saint Petersburg','2026-12-16');
      assert.doesNotMatch(api.ovWorkWalk(work),/ov-day-off/);
    }
  }finally{
    L10N.lang=old;
    if(prior)api.ovDays.set('Saint Petersburg',prior);else api.ovDays.delete('Saint Petersburg');
  }
});

test('public stops keep venue evidence without guessing a host date or an entrance',()=>{
  const {OV_EVENTS,ovPointInfo,ovPointPath,ovEventStatus,ovOnDay}=vm.runInContext(
    '({OV_EVENTS,ovPointInfo,ovPointPath,ovEventStatus,ovOnDay})',site);
  const other=ov.ovVenue('msk-bulgakov-flat');
  for(const [i,lang] of ['ru','en'].entries()){
    L10N.lang=lang;
    for(const e of OV_EVENTS){
      const venue=ov.ovVenue(e.venueId),live=ovEventStatus(e)!=='ended';
      const info=ovPointInfo(venue,e);
      assert.equal(ovPointPath(venue,e),ov.ovVenueLens(venue)+'/point/'+e.id,e.id);
      assert.equal(info.entry,live&&e.entrance?e.entrance[i]:venue.outdoorStop?.[i]||'',e.id);
      assert.equal(info.terms,live&&e.access?e.access[i]:'',e.id);
      const sources=e.startUrls||{};
      const days=new Set([...(e.datedAccess?.days||[]),...(new Set(Object.values(sources)).size>1?Object.keys(sources):[])]);
      assert.deepEqual([...info.days],[...days].filter(day=>live&&ovOnDay(e,day)).sort(),e.id);
      if(e.venueId!==other.venueId){
        assert.equal(ovPointPath(other,e),ovPointPath(other));
        assert.deepEqual(ovPointInfo(other,e),ovPointInfo(other));
      }
    }
  }
  L10N.lang='ru';
});
