'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const locale={lang:'ru'},site=vm.createContext({
  L10N:locale,NOW:'2026-12-15',location:new URL('https://example.org/'),TextEncoder,
  window:{addEventListener(){}},document:{addEventListener(){}},esc:String
});
for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks',
  'onview_calendar','onview','onview_walks','onview_lens','onview_qr']){
  const file=path.join(__dirname,'../src',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const {
  OV_WALKS,OV_QUIZZES,OV_LENSES,ovStreetLegs,ovEventIndex,ovQuizGuide,ovQuizRoute,ovSections,ovTaskSlots,
  ovQuizMarkup,ovEventQuestions,ovWalkKey,ovTaskKey,ovSession,ovDecode,ovEncode,ovBridge,ovRouteId,ovWalkTitle,
  ovJournal,ovInviteText,ovQr,ovAttendanceKey,ovListingPairs,ovWalkArrivals,ovFieldLink
}=vm.runInContext(`({OV_WALKS,OV_QUIZZES,OV_LENSES,ovStreetLegs,ovEventIndex,ovQuizGuide,ovQuizRoute,ovSections,ovTaskSlots,
  ovQuizMarkup,ovEventQuestions,ovWalkKey,ovTaskKey,ovSession,ovDecode,ovEncode,ovBridge,ovRouteId,ovWalkTitle,
  ovJournal,ovInviteText,ovQr,ovAttendanceKey,ovListingPairs,ovWalkArrivals,ovFieldLink})`,site);
const cases=new Map([
  ['ostozhenka',[[1,2],[0]]],['msk-arbat-fable',[[1,2],[0]]],['spb-suitcase',[[2],[0,1]]],
  ['spb-poem-score',[[1,2],[0]]],['spb-fan-dream',[[1],[0,2]]],['kzn-symbols',[[2],[0,1]]]
]);
function guest(stops,lens='history'){
  return ovDecode(stops.join('.')+'~'+lens+'~4~2026-12-26T12:00~');
}
test('reverse reading is limited to six documented pairs and keeps the exact directed itinerary',()=>{
  const prior=JSON.stringify([OV_WALKS,OV_QUIZZES]);
  for(const route of OV_WALKS){
    const {stops,routeId}=route;
    const direct=ovQuizGuide(stops);
    assert.equal(direct?.source,ovQuizRoute(stops));
    if(direct){
      assert(!direct.reverse);
      assert.deepEqual([...direct.order],[0,1,2]);
      const slots=ovTaskSlots(stops.length);
      direct.quiz.forEach((q,i)=>{
        const places=(q.events||[]).map(id=>ovEventIndex.get(id).venueId);
        const expected=i===2&&places.length>1?stops.filter(s=>places.includes(s)).pop():places[0]||stops[slots[i]];
        assert.equal(direct.sites[i],expected);
      });
    }
    const ids=[...stops].reverse();
    const game=ovQuizGuide(ids);
    if(!cases.has(routeId)){
      assert(!game?.reverse,routeId);
      continue;
    }
    assert.equal(ovQuizRoute(ids),undefined);
    assert(game.reverse);
    assert.equal(game.source,route);
    assert.equal(game.quiz,OV_QUIZZES[routeId]);
    assert.deepEqual([...game.order],cases.get(routeId).flat());
    assert(ovSections(ids)[0].length>1);
    for(const [k,id] of ids.entries()){
      const subset=game.order.filter(i=>game.sites[i]===id);
      assert.deepEqual([...subset],cases.get(routeId)[k]);
      for(const i of subset){
        const positions=game.quiz[i].events.map(e=>ids.indexOf(ovEventIndex.get(e).venueId));
        assert.equal(Math.max(...positions),k);
      }
    }
    for(const {lensId}of OV_LENSES){
      const p=guest(ids,lensId);
      assert.equal(ovRouteId(p),'via-'+ids.join('.'));
      assert.equal(ovBridge(p,ids[0]).venueId,ids[0]);
      assert.equal(ovBridge(p,ids[0]).lensId,lensId);
      assert.equal(ovBridge(p,ids[0]).routeId,ovRouteId(p));
      assert.equal(ovEncode(p),ids.join('.')+'~'+lensId+'~4~2026-12-26T12:00~');
      assert(!route.title.includes(ovWalkTitle(p)));
      for(const lang of ['ru','en']){
        locale.lang=lang;
        const html=ovQuizMarkup(game,p);
        assert(html.includes('data-quiz-source="'+routeId+'"'));
        assert.deepEqual([...html.matchAll(/data-question="(\d)"/g)].map(m=>Number(m[1])),cases.get(routeId).flat());
        assert.deepEqual([...html.matchAll(/class="ov-caption">(\d+)</g)].map(m=>m[1]),['01','02','03']);
      }
    }
    assert.deepEqual(ids,[...stops].reverse());
  }
  assert.equal(cases.size,6);
  for(const key of cases.keys())assert(OV_WALKS.some(r=>r.routeId===key));
  assert.equal(JSON.stringify([OV_WALKS,OV_QUIZZES]),prior);
});
test('missing reverse paths, unrelated documents and reverse extensions never unlock the quiz',()=>{
  const ids=['kzn-annunciation','kzn-hermitage'];
  const key=ids.join('.'),path=ovStreetLegs.get(key),q=OV_QUIZZES['kzn-symbols'][0];
  const docs=q.events,works=q.works;
  try{
    ovStreetLegs.delete(key);
    assert(!ovQuizGuide(ids));
    ovStreetLegs.set(key,[path[0]]);
    assert(!ovQuizGuide(ids));
    ovStreetLegs.set(key,path);
    for(const events of [[],['missing'],['spb-smirnov'],['kzn-meeting-place','missing']]){
      q.events=events;
      assert(!ovQuizGuide(ids));
    }
    q.events=docs;q.works=['unsupported'];
    assert(!ovQuizGuide(ids));
  }finally{
    q.events=docs;q.works=works;ovStreetLegs.set(key,path);
  }
  assert(ovQuizGuide(ids).reverse);
  assert(!ovQuizGuide([...ids,'kzn-khazine'])?.reverse);
  assert(!ovQuizGuide(['kzn-khazine',...ids])?.reverse);
  assert(!ovQuizGuide(['kzn-khazine',...ids,'kzn-opera'])?.reverse);
  assert(!ovQuizGuide(['kzn-khazine','kzn-hermitage']));
});
test('one shared quiz stamp, separate field observations and unaffected programmes and invitation details',()=>{
  const code='kzn-annunciation.kzn-hermitage~art~4~2026-12-26T12:00~kzn-meeting-place~p1:kzn-nicholas';
  const p=ovDecode(code),guide=ovQuizGuide(p.stops);
  const before=()=>JSON.stringify([ovEncode(p),ovInviteText(p),ovQr(ovInviteText(p).url),ovAttendanceKey(p),
    ovWalkArrivals(p),ovFieldLink(p),ovSections(p.stops)]);
  ovSession.clear();
  const publicFields=before();
  assert.equal(ovEncode(p),code);
  assert.equal((ovEventQuestions(p).match(/data-check-event=/g)||[]).length,2);
  const duplicate=ovDecode('msk-pushkin-gallery.msk-mamm~books~4~2026-12-26T12:00~pushkin-fayet~p1:msk-catiere');
  assert.equal(ovEventQuestions(duplicate),'');
  const key=ovWalkKey+'.quiz.'+guide.source.routeId;
  ovSession.set(key,guide.quiz.map(q=>String(q.correct)));
  assert.equal(ovListingPairs(p).size,0);
  const stamps=()=>ovJournal(p,['join/'+code]).match(/data-earned="true"/g)||[];
  assert.equal(stamps().length,1);
  assert.equal(ovJournal(guest(guide.source.stops),[code]).match(/data-earned="true"/g).length,1);
  const local=ovTaskKey(p.stops,p.lensId),forward=ovTaskKey(guide.source.stops,p.lensId);
  assert.notEqual(local,forward);
  ovSession.set(local,['0','1']);
  assert.equal(stamps().length,1);
  assert(!ovSession.has(forward));
  assert.equal(before(),publicFields);
  ovSession.clear();
});
