'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const locale={lang:'ru'},site=vm.createContext({
  L10N:locale,NOW:'2026-12-15',location:new URL('https://example.org/'),TextEncoder,
  window:{addEventListener(){}},document:{addEventListener(){}},esc:String
});
for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks',
  'data_onview_people','onview_calendar','onview','onview_people','onview_walks','onview_lens','onview_qr']){
  const file=path.join(__dirname,'../src',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const {OV_WALKS,OV_QUIZZES,OV_ROLE_DECKS,ovEventIndex,ovEventQuestionIndex,ovQuizGuide,ovTaskSlots,
  ovVenue,ovEventQuestions,ovLeadLabel,ovRolePath,ovRoleAnswer,ovOfferChoice,ovChooseOffer,ovReplyText,
  ovDecode,ovEncode,ovInviteText,ovQr,ovAttendanceKey,ovSections,ovWalkArrivals,ovVisitBounds}=vm.runInContext(`({
  OV_WALKS,OV_QUIZZES,OV_ROLE_DECKS,ovEventIndex,ovEventQuestionIndex,ovQuizGuide,ovTaskSlots,
  ovVenue,ovEventQuestions,ovLeadLabel,ovRolePath,ovRoleAnswer,ovOfferChoice,ovChooseOffer,ovReplyText,
  ovDecode,ovEncode,ovInviteText,ovQr,ovAttendanceKey,ovSections,ovWalkArrivals,ovVisitBounds})`,site);
const music='spb-music-rooms',poster='msk-stage-poster';
const route=id=>OV_WALKS.find(r=>r.routeId===id);
const demo='spb-rimsky-korsakov.spb-samoilov~art~4~2026-12-23T15:30~spb-rimsky-colours~p1:spb-samoilov-wednesday';
const street='msk-triumph.msk-ekaterina.msk-bolshoi-historic~hidden~4~~';
test('music and poster walks keep the three directed paths and the original assignment of tasks',()=>{
  const prior=fs.readFileSync(path.join(__dirname,'../audit/on-view/evidence/capital-streets.csv'),'utf8');
  for(const [id,code] of [[music,demo],[poster,street]]){
    const p=ovDecode(code),guide=ovQuizGuide(p.stops);
    assert.equal(ovEncode(p),code);
    assert.deepEqual(route(id).stops,p.stops);
    assert.equal(guide.source.routeId,id);assert(!guide.reverse);
    const expected=ovTaskSlots(p.stops.length).map(i=>p.stops[i]);
    assert.deepEqual(guide.sites,expected);
    for(const [i,line] of ovSections(p.stops).entries()){
      const key=p.stops[i]+'.'+p.stops[i+1];
      const row=prior.split('\n').find(r=>r.startsWith(key+','));
      assert(row.includes(require('node:crypto').createHash('sha256').update(JSON.stringify(line)).digest('hex')));
    }
    const qs=OV_QUIZZES[id];
    assert.deepEqual(Array.from(qs,x=>x.correct).sort(),[0,1,2]);
    for(const [i,q] of qs.entries()){
      assert.deepEqual(q.extracts.map(t=>t[0]),q.events);
      assert.equal(ovEventIndex.get(q.events.at(-1)).venueId,expected[i]);
      if(q.events.length===1){
        assert(q.routeOnly);
        const independent=ovEventQuestionIndex.get(q.events[0]);
        assert(independent&&!independent.routeOnly);
        assert(independent.question.every((s,n)=>s!==q.question[n]));
      }
    }
  }
});
test('same duration in two listings, independent answers, and three Moscow records from different dates',()=>{
  const p=ovDecode(demo),rows=ovWalkArrivals(p),[bound]=ovVisitBounds(p,rows);
  assert.equal(rows[1].minutes,15);
  assert.equal(bound.since,'17:30');assert.equal(bound.time,'17:45');assert.equal(bound.limit,'18:30');
  const last=OV_QUIZZES[music][2];
  assert.deepEqual([...last.events],['spb-rimsky-colours','spb-samoilov-wednesday']);
  const mins=time=>Number(time.slice(0,2))*60+Number(time.slice(3));
  for(const id of last.events){
    const e=ovEventIndex.get(id),day='2026-12-23',start=e.starts[day][0];
    assert.equal(mins(e.finishes[day][start].at)-mins(start),90);
  }
  const old=ovDecode(street);
  assert.equal(old.subject,'');assert.equal(old.when,'');
  const listings=OV_QUIZZES[poster].map(q=>ovEventIndex.get(q.events[0]));
  assert(listings[2].to<listings[1].from&&listings[1].to<listings[0].from);
  for(const lang of ['ru','en']){
    locale.lang=lang;
    assert.equal((ovEventQuestions(p).match(/data-check-event=/g)||[]).length,2);
    assert.equal(ovEventQuestions(old),'');
  }
});
test('volunteering stays private and the museum roles game retains progress across both walks',()=>{
  const deck=OV_ROLE_DECKS.find(x=>x.id==='stage'),round=deck.rounds[0];
  const key=ovRolePath(deck,0);
  ovRoleAnswer(round,round[1]);
  for(const code of [demo,street]){
    const p=ovDecode(code),invite=ovInviteText(p).url,qr=ovQr(invite),count=ovAttendanceKey(p);
    assert(qr);
    for(let i=0;i<3;i++){
      ovChooseOffer(p,i);
      assert.equal(ovOfferChoice(p),i);
      assert(ovReplyText(p).includes(ovLeadLabel(p,i)));
      assert(!ovReplyText(p,true).includes(ovLeadLabel(p,i)));
      assert.equal(ovInviteText(p).url,invite);
      assert.equal(ovEncode(p),code);assert.equal(ovAttendanceKey(p),count);
    }
    assert.deepEqual(ovQr(ovInviteText(p).url),qr);
    assert.equal(ovRolePath(deck,0),key);assert.equal(ovRoleAnswer(round),round[1]);
  }
});
