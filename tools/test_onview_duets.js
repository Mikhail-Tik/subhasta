const assert=require('node:assert/strict'),test=require('node:test');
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
const m=vm.runInContext('({OV_WALKS,OV_EVENTS,OV_DUETS,ovEventIndex,ovDuetDeck,ovDuetList,ovDuetClues,ovWorks,ovDecode,ovInviteText,ovQr,ovAttendanceKey,ovStart,ovEventStatus,ovEncode})',site);
const {OV_WALKS,OV_DUETS,ovEventIndex,ovDuetDeck,ovDuetList,ovDuetClues,ovWorks,ovInviteText,ovQr,ovAttendanceKey,ovStart,ovEncode}=m;
test('each pair of readers has exactly one joint answer for every language and clue combination',()=>{
  const solved=new Set();
  for(const set of OV_DUETS){
    const d=ovDuetDeck(set);
    assert.ok(d,set.eventId);assert.equal(d.cards.length,4);
    assert.equal(d.event.workIds.filter(id=>set.ids.includes(id)).length,4);
    for(const card of d.cards){
      assert.match(card.w.collection.url,/^https:\/\//);assert.match(d.event.url,/^https:\/\//);
      assert(card.w.show?.url===d.event.url||card.label===card.w.eventSources?.[d.event.id]&&card.label);
    }
    const answers=new Map();
    for(const lang of ['ru','en']){
      locale.lang=lang;
      for(let variant=0;variant<4;variant++){
        const {pairs,match,titles}=ovDuetClues(d,variant);
        assert.equal(pairs[0].length,2);assert.equal(pairs[1].length,2);
        assert.deepEqual([...pairs[0].filter(c=>pairs[1].includes(c))],[match]);
        assert(titles.every(s=>s.trim().length));
        if(lang==='ru')answers.set(variant,match.w.id);else assert.equal(answers.get(variant),match.w.id);
      }
    }
    assert.equal(new Set(answers.values()).size,4);solved.add(set.eventId);
  }
  assert.equal(solved.size,OV_DUETS.length);
  const cases={
    'pushkin-fayet':['Ж-3268','6529','Ж-3270','8998'],
    'ru-aivazovsky-benois-2026':['Ж-1789','Ж-2209','Ж-2200','Ж-11746'],
    'flv-paris-morozov':['Ж-3373','1501','Ж-3367','Ж-3438']
  };
  for(const [id,numbers]of Object.entries(cases)){
    const d=ovDuetDeck(OV_DUETS.find(s=>s.eventId===id));
    assert.deepEqual([0,1,2,3].map(n=>ovDuetClues(d,n).match.number),numbers);
  }
});
test('the joint clue closes on incomplete records, uncertain measurements and conflicting translations',()=>{
  const get=id=>OV_DUETS.find(s=>s.eventId===id);
  const set=get('pushkin-fayet'),size=get('ru-aivazovsky-benois-2026');
  const mutate=(key,work,change)=>{
    const copy=structuredClone(ovWorks.get(work));
    change(copy);
    const old=ovWorks.get(work);
    try{ovWorks.set(work,copy);assert.equal(ovDuetDeck(key),undefined,work);}
    finally{ovWorks.set(work,old);}
  };
  for(const invalid of [
    {...set,ids:set.ids.slice(0,3)}, {...set,ids:[...set.ids.slice(0,3),set.ids[0]]},
    {...set,terms:[['Файе','Shchukin'],['Щукина','Fayet']]}, {...set,cut:1810},
    {...set,eventId:'pushkin-pompadour'}, {...size,cut:0}
  ])assert.equal(ovDuetDeck(invalid),undefined);
  for(const change of [
    w=>w.year='1900 (?)',w=>w.yearRu='ок. 1901',w=>w.collection.inventory='',
    w=>w.collection.url='',w=>w.show=null,w=>w.show.venueId='msk-pushkin-museum',w=>w.checked=''
  ])mutate(set,set.ids[0],change);
  for(const change of [
    w=>w.size='2 × (195 × 236 cm)',w=>w.size='195 × 236 × 25 cm',w=>w.sizeScope='sight',
    w=>w.sizeEvidence='unit-unprinted',w=>w.size='?'
  ])mutate(size,size.ids[0],change);
  const one=get('rm-petrov-vodkin-2018');
  mutate(one,'ru-petrov-vodkin-herring',w=>delete w.eventSources);
  assert(ovDuetDeck(one));
});
test('the exact show, stops and selected programme determine the menu without changing the invitation',()=>{
  const walk=ovStart('ink'),code=ovEncode(walk),qr=ovQr(ovInviteText(walk).url),key=ovAttendanceKey(walk);
  const selected='rm-filonov-school-2023';
  assert.equal(ovDuetList(walk.stops,[selected])[0].event.id,selected);
  assert.equal(ovDuetList(['spb-rusmuseum-benois'],[],selected).length,0);
  assert.equal(ovDuetList(['msk-pushkin-gallery'],[],'pushkin-pompadour').length,0);
  assert.equal(ovDuetList(['spb-rusmuseum-benois'],[],'rm-roerich-2020').length,1);
  for(const route of OV_WALKS){
    for(const d of ovDuetList(route.stops)){
      assert(route.stops.includes(d.event.venueId));
      for(let i=0;i<4;i++)ovDuetClues(d,i);
    }
  }
  assert.equal(ovEncode(walk),code);assert.equal(ovAttendanceKey(walk),key);assert.deepEqual(ovQr(ovInviteText(walk).url),qr);
});
