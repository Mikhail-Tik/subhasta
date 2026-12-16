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
  ovVenue,ovEventIndex,ovDecode,ovEncode,ovWalkArrivals,ovOtherDay,ovOtherDayPanel,ovAttendanceKey,ovLeadKey,ovInviteText,ovQr
}=vm.runInContext(`({ovVenue,ovEventIndex,ovDecode,ovEncode,ovWalkArrivals,ovOtherDay,ovOtherDayPanel,ovAttendanceKey,ovLeadKey,ovInviteText,ovQr})`,site);
const now=new Date('2026-12-15T08:00:00Z');
const suggest=p=>ovOtherDay(p,ovWalkArrivals(p),now);
const plan=(time='12:00')=>ovDecode('kzn-hermitage.kzn-annunciation~history~4~2026-12-21T'+time+'~kzn-nicholas~p1:kzn-meeting-place');
test('Kazan Monday closure, same time at every stop, no arrival at closing',()=>{
  for(const [time,day] of [['09:59'],['10:00',22],['12:00',22],['17:56',22],['17:57',25],
    ['17:59',25],['19:56',25],['19:57'],['20:01']]){
    const p=plan(time),result=suggest(p);
    assert.equal(result?.option.when,day?'2026-12-'+day+'T'+time:undefined,time);
    if(day)assert(result.rows.every(r=>r.status==='within-hours'&&r.url&&r.hours));
  }
  const result=suggest(plan('17:59'));
  assert.equal(result.rows[1].time,'18:02');
  for(const lang of ['ru','en']){
    locale.lang=lang;
    const html=ovOtherDayPanel(result);
    assert(html.includes(lang==='ru'?'Сверить другой день':'Check another day'));
    assert(html.includes('datetime="2026-12-25T18:02"'));
    for(const row of result.rows)assert(html.includes(row.url));
    for(const id of ['kzn-nicholas','kzn-meeting-place'])assert(html.includes(ovEventIndex.get(id).url));
  }
  locale.lang='ru';
});
test('preview retains the precise invitation and the group, with no automatic programme at unassigned stops',()=>{
  const p={...plan(),copyId:'1234567890abcdef'};
  const code=ovEncode(p),url=ovInviteText(p).url,qr=ovQr(url);
  const {option}=suggest(p);
  assert.equal(ovEncode(option),code.replace('12-21','12-22'));
  assert.equal(ovEncode(p),code);
  assert.equal(ovInviteText(p).url,url);
  assert.deepEqual(ovQr(ovInviteText(p).url),qr);
  assert.notEqual(ovAttendanceKey(p),ovAttendanceKey(option));
  assert.notEqual(ovLeadKey(p),ovLeadKey(option));
  assert.equal(ovInviteText(option).url,url.replace('12-21','12-22'));
  assert(!url.includes(p.copyId));
  const stops=[...p.stops,'kzn-khazine','kzn-sandetsky'];
  for(const n of [2,3,4]){
    const empty={...p,subject:'',programmes:[],stops:stops.slice(0,n)};
    const next=suggest(empty);
    assert.equal(next.rows.length,n);
    assert.equal(ovEncode(next.option),ovEncode(empty).replace('12-21','12-22'));
  }
});
test('an exhibition-specific Monday off and two venues with different closing days',()=>{
  const p=ovDecode('spb-sheremetev-palace.spb-theatre-museum~art~4~2026-12-21T12:00~spb-dmitriev');
  assert.equal(ovWalkArrivals(p)[0].status,'event-closed');
  assert.equal(ovWalkArrivals(p)[1].status,'within-hours');
  assert.equal(suggest(p).option.when,'2026-12-24T12:00');
  assert.equal(suggest({...p,stops:[p.stops[0],'spb-brodsky']}),undefined);
});
test('no suggestion for unconfirmed, timed, expired, by-request or already open visits',()=>{
  const p=plan();
  for(const delta of [{when:''},{when:'2026-12-20T12:00'},{when:'2026-12-28T12:00'},
    {when:'2026-12-22T20:01'},{subject:'kzn-imperial-ball'},{subject:'hockney-pool'},
    {sessionChoice:{'kzn-nicholas':p.when}},
    {subject:'kzn-left-march',stops:['kzn-modern',p.stops[1]]},
    {subject:'',stops:['kzn-opera',p.stops[1]]}])assert.equal(suggest({...p,...delta}),undefined);
  assert.equal(ovOtherDay(p,ovWalkArrivals(p),new Date('2026-12-21T09:00:00Z')),undefined);
});
// Test doubles live only in the isolated data snapshot and are restored after each case.
function temporary(obj,key,value,run){
  const original=obj[key];
  try{obj[key]=value;run();}
  finally{if(original===undefined)delete obj[key];else obj[key]=original;}
}
test('no last-entry boundary, missing hours, substituted event, expired calendar or silent move of a session',()=>{
  const p=plan(),v=ovVenue(p.stops[1]),e=ovEventIndex.get(p.programmes[0]);
  const c=structuredClone(v.calendar);
  temporary(v,'calendar',c,()=>{
    c.through='2026-12-22';
    const rule=c.hours.find(r=>r.from===c.through);
    rule.lastEntry='12:03';
    assert.equal(suggest(p),undefined);
    rule.lastEntry='12:04';
    assert.equal(suggest(p).rows[1].time,'12:03');
    temporary(e,'to','2026-12-21',()=>assert.equal(suggest(p),undefined));
    temporary(e,'starts',{'2026-12-21':['14:00'],'2026-12-22':['14:00']},()=>{
      assert.equal(ovWalkArrivals(p)[1].status,'before-start');
      assert.equal(suggest(p),undefined);
    });
    temporary(e,'sessionDates',['2026-12-21','2026-12-22'],()=>assert.equal(suggest(p),undefined));
    temporary(v.calendar,'url',undefined,()=>assert.equal(suggest(p),undefined));
    c.hours=[];
    assert.equal(suggest(p),undefined);
  });
});
function withHours(p,through,run){
  const from=p.when.slice(0,10);
  const c={checked:from,through,closedDates:[from],hours:[{from,to:through,open:'00:00',close:'23:59'}],url:'https://example.org/hours'};
  temporary(ovVenue(p.stops[0]),'calendar',structuredClone(c),()=>{
    temporary(ovVenue(p.stops[1]),'calendar',structuredClone(c),run);
  });
}
test('a walk past midnight uses the date at the second address including each source horizon',()=>{
  const p=plan('23:58');
  withHours(p,'2026-12-23',()=>{
    const next=suggest(p);
    assert.equal(next.option.when,'2026-12-22T23:58');
    assert.equal(next.rows[1].day+'T'+next.rows[1].time,'2026-12-23T00:01');
    temporary(ovEventIndex.get(p.programmes[0]),'to','2026-12-22',()=>assert.equal(suggest(p),undefined));
    ovVenue(p.stops[1]).calendar.through='2026-12-22';
    assert.equal(suggest(p),undefined);
  });
});
test('a skipped or repeated French civil time cannot become an alternative meeting',()=>{
  for(const [day,target] of [['2027-03-27','2027-03-29'],['2027-10-30','2027-11-01']]){
    const p=ovDecode('par-cognacq-jay.paris-carnavalet~art~4~'+day+'T02:30~');
    withHours(p,target,()=>assert.equal(suggest(p).option.when,target+'T02:30'));
  }
});
