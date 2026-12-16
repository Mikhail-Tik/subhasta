'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const locale={lang:'ru'};
const site=vm.createContext({L10N:locale,NOW:'2026-12-15',location:new URL('https://example.org/'),TextEncoder,
  window:{addEventListener(){}},document:{addEventListener(){}},esc:String});
for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks','onview_calendar','onview','onview_walks','onview_qr']){
  const file=path.join(__dirname,'../src',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const {ovSession:store,ovListingPrefix:prefix,ovEventQuestionIndex:questions,ovEventIndex:events,
  ovListingPairs:pairs,ovJournal:journal,ovEncode,ovDecode,ovAttendanceKey,ovInviteText,ovQr,ovMeetingProgramme}=
  vm.runInContext('({ovSession,ovListingPrefix,ovEventQuestionIndex,ovEventIndex,ovListingPairs,ovJournal,ovEncode,ovDecode,ovAttendanceKey,ovInviteText,ovQr,ovMeetingProgramme})',site);
const first='spb-rimsky-colours',second='spb-samoilov-wednesday';
const code='spb-rimsky-korsakov.spb-samoilov~art~4~2026-12-23T15:40~'+first+'~p1:'+second;
const p=ovDecode(code),city='Saint Petersburg';
const mark=id=>store.set(prefix+id,[String(questions.get(id).correct)]);
const earned=()=>[...pairs(p)].filter(([,pair])=>pair.length===2).map(([name])=>name);
test('only current correct independent answers at two distinct venues in one city count',()=>{
  store.clear();
  assert.deepEqual(earned(),[]);
  mark(first);mark(first);mark('spb-rex');
  assert.deepEqual(earned(),[]); // Two different programmes in one apartment.
  mark('msk-letov');assert.deepEqual(earned(),[]);
  store.set(prefix+second,['1']);store.set(prefix+'made-up',['1']);
  store.set(prefix+'spb-samoilov-ball',['0','1']);
  assert.deepEqual(earned(),[]);
  mark(second);assert.deepEqual(earned(),[city]);
  mark('spb-samoilov-ball');
  assert.deepEqual(Array.from(pairs(p).get(city),e=>e.id),[first,second]);
  assert.deepEqual(earned(),[city]);
  mark('msk-bulgakov-moscow');
  assert.deepEqual(earned().sort(),['Moscow',city]);
  store.delete(prefix+second);store.delete(prefix+'spb-samoilov-ball');
  assert.deepEqual(earned(),['Moscow']);
  store.clear();assert.deepEqual(earned(),[]);
});

test('the journal names both records and preserves trusted meeting fields, QR and existing counters',()=>{
  store.clear();
  const publicFields=()=>[ovEncode(p),ovInviteText(p),ovAttendanceKey(p),ovMeetingProgramme(p),ovQr(ovInviteText(p).url)];
  const before=publicFields();
  mark(first);mark(second);
  for(const lang of ['ru','en']){
    locale.lang=lang;
    const page=journal(p,[]);
    assert.equal((page.match(/data-listing-award=/g)||[]).length,1);
    assert.equal((page.match(/<b>0<\/b>/g)||[]).length,4);
    assert(!page.includes('ow-stamp'));
    assert(page.includes(lang==='ru'?'Две афиши одного города':'Two listings in one city'));
    for(const id of [first,second]){
      const e=events.get(id);
      assert(page.includes('href="'+e.url+'"')&&page.includes(e.title[lang==='ru'?0:1]));
    }
    assert(page.includes('data-listing-return'));
  }
  locale.lang='ru';
  assert.equal(store.size,2);
  assert.equal(ovEncode(p),code);
  assert.deepEqual(publicFields(),before);
  store.set(prefix+second,[]);
  assert(!journal(p,[]).includes('data-listing-award'));
});

test('cities with a single question venue do not promise an unattainable second answer',()=>{
  store.clear();
  const {ovEventQuestions,ovListingSites}=vm.runInContext('({ovEventQuestions,ovListingSites})',site);
  for(const [city,id,stops] of [
    ['Basel','basel-duebi-mueller',['basel-kunstmuseum','basel-tinguely']],
    ['Tokyo','turner-tokyo',['tokyo-nmwa','tokyo-national-museum']]
  ]){
    if(ovListingSites.get(city)?.size!==1)continue;
    mark(id);
    const plan={...p,stops,subject:id,programmes:[]};
    const html=journal(plan,[]);
    assert(html.includes('только по одной площадке'));
    assert(!html.includes('data-listing-award'));
    assert(!ovEventQuestions(plan).includes('data-open-listings'));
  }
  store.clear();
});
