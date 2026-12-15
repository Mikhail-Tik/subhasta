'use strict';
// Load only ON VIEW catalogue and clock helpers. No DOM or external services.
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const context=vm.createContext({});
const load=name=>vm.runInContext(fs.readFileSync(path.join(__dirname,'..',name),'utf8'),context,{filename:name});
for(const name of ['data_onview_museums','data_onview_foot','data_onview_walks'])load('src/'+name+'.js');
const {ovWalkArrivals:walk,ovVisitBounds:bounds,ovEntryRisk:risk,OV_EVENTS:events}=
  vm.runInContext('({ovWalkArrivals,ovVisitBounds,ovEntryRisk,OV_EVENTS})',context);
const core={stops:['tul-oktava','tul-drama'],subject:'tul-space',programmes:['tul-prince'],when:'2026-12-26T10:40'};
const tula=at=>({...core,sessionChoice:at?{'tul-prince':'2026-12-26T'+at}:undefined});
test('never changes plain walking times, selected start or evidence',()=>{
  const p=tula('11:00'),rows=walk(p);
  const snapshot=JSON.stringify([p,rows]);
  rows.forEach(r=>Object.freeze(r));Object.freeze(rows);Object.freeze(p.sessionChoice);
  const [b]=bounds(p,rows);
  assert.equal(rows[1].time,'10:48');assert.equal(rows[1].status,'before-start');
  assert.equal(b.from,0);assert.equal(b.index,1);assert.equal(b.since,'12:00');
  assert.equal(b.delay,80);assert.equal(b.time,'12:08');assert.equal(b.limit,'11:00');
  assert.equal(b.status,'after-start');assert.ok(risk(b));
  assert.match(rows[b.from].url,/oktavaklaster\.ru/);assert.match(rows[b.index].url,/tuldramteatr\.ru/);
  assert.equal(snapshot,JSON.stringify([p,rows]));
  assert.equal(JSON.stringify(bounds(p)),JSON.stringify([b]));
});
test('later performance and an open choice are distinct even at the same lower bound',()=>{
  for(const time of ['14:00',undefined]){
    const p=tula(time),rows=walk(p),[b]=bounds(p,rows);
    assert.equal(rows[1].agreed,time);
    assert.equal(rows[1].starts.length,time?1:2);
    assert.equal(b.time,'12:08');assert.equal(b.limit,'14:00');
    assert.equal(b.status,'before-start');assert(!risk(b));
    assert.equal(p.sessionChoice?.['tul-prince'],time?'2026-12-26T14:00':undefined);
  }
});
test('without a selected session wait for the earliest reachable start, not an arbitrary later one',()=>{
  const back={...core,stops:[...core.stops].reverse()};
  for(const [when,picked,earliest,status] of [
    ['10:40',undefined,'11:08','before-start'],
    ['10:40','14:00','14:08','after-start'],
    ['11:01',undefined,'14:08','after-start']
  ]){
    const p={...back,when:'2026-12-26T'+when,sessionChoice:tula(picked).sessionChoice};
    const [b]=bounds(p);
    assert.equal(b.time,earliest);assert.equal(b.status,status);assert.equal(b.limit,'12:00');
  }
});
test('waiting accumulates through a selected exhibition and a second advertised start',()=>{
  const p={...tula('11:00'),stops:['tul-shm',...core.stops],programmes:['tul-silver','tul-prince'],when:'2026-12-26T09:00'};
  const [b,c]=bounds(p);
  assert.equal(b.time,'10:15');assert.equal(b.delay,60);assert.equal(b.since,'10:00');
  assert.equal(c.from,1);assert.equal(c.time,'12:08');assert.equal(c.delay,165);
  assert.equal(c.limit,'11:00');assert.equal(c.status,'after-start');
  const noFirstShow={...p,programmes:['tul-prince']};
  assert.equal(bounds(noFirstShow).length,1);
  assert.equal(bounds(noFirstShow)[0].index,2);
});
test('unselected buildings, meetings without a time and elapsed starts add no wait',()=>{
  for(const p of [{...core,subject:''},{...core,when:''},{...core,when:'2026-12-26T12:00'},
    {...core,when:'2026-12-26T12:01'},{...core,when:'2026-12-27T09:00'},
    {stops:['tul-shm','tul-drama'],subject:'tul-prince',when:'2026-12-26T09:00'}]){
    assert.equal(bounds(p).length,0);
  }
});
test('a dated exception retains its own document even if the next venue has earlier hours',()=>{
  const p={stops:['msk-scriabin','msk-pushkin-gallery'],subject:'msk-scriabin-candles',programmes:['pushkin-food'],when:'2026-12-30T16:00'};
  const rows=walk(p),[b]=bounds(p,rows);
  assert.equal(rows[b.from].url,'https://scriabinmuseum.ru/poster/10224/');
  assert.equal(b.since,'18:30');assert.equal(b.time,'18:49');
  assert.equal(b.status,'within-hours');assert.equal(b.limit,'19:00');
});
test('museum last entry and closing are separate documented cutoffs',()=>{
  const [x]=bounds({stops:['msk-tchaikovsky-hall','msk-pushkin-gallery'],subject:'msk-bashmet-mozart',programmes:['pushkin-fayet'],when:'2026-12-15T10:30'});
  assert.equal(x.status,'after-last-entry');assert.equal(x.time,'19:42');assert.equal(x.limit,'19:00');
  const [y]=bounds({stops:['spb-manege','spb-theatre-museum'],subject:'night-at-manege-2026',programmes:['spb-stage-magic'],when:'2026-12-19T10:30'});
  assert.equal(y.status,'after-close');assert.equal(y.finish.start,'21:30');assert.equal(y.limit,'19:00');
  assert.equal(y.since,'10:00');assert.equal(y.time,'10:34');assert.equal(y.day,'2026-12-20');
  const night={stops:['spb-manege','spb-theatre-museum'],subject:'night-at-manege-2026',programmes:['spb-stage-magic'],when:'2026-12-19T10:30'};
  const [r,s]=walk(night),[lower]=bounds(night,[{...r,finishes:undefined},s]);
  assert.equal(lower.since,'21:30');assert.equal(lower.time,'22:04');
});
test('no inferred times without evidence and no fabricated entries from closing dates',()=>{
  const rows=walk(core);assert.equal(bounds(core,[{...rows[0],url:undefined},rows[1]]).length,0);
  for(const dest of [{...rows[1],url:undefined},{...rows[1],starts:undefined,status:'special'}]){
    const [b]=bounds(core,[rows[0],dest]);assert.equal(b.time,'12:08');
    assert.equal(b.status,'unknown');assert.equal(b.limit,undefined);assert(!risk(b));
  }
  const night={stops:['spb-manege','spb-theatre-museum'],subject:'night-at-manege-2026',programmes:['spb-stage-magic'],when:'2026-12-20T08:00'};
  assert.equal(walk(night)[0].status,'unconfirmed');assert.equal(bounds(night).length,0);
});

// Synthetic clocks on two actual London walks, never inserted into the published catalogue.
function synthetic(when,start,limit,options={}){
  const stops=options.long?['london-tate-britain','london-british-library']:['london-dickens','london-foundling'];
  const day=when.slice(0,10);
  const second=options.targetDay||day;
  const fixtures=stops.map((venueId,i)=>({id:'synthetic-clock-'+i,venueId,category:'performance',
    from:i?second:day,to:i?second:day,starts:{[i?second:day]:[i?limit:start]},url:'https://example.invalid/'+i}));
  const p={stops,when,subject:fixtures[0].id,programmes:[fixtures[1].id]};
  const length=events.length;
  try{
    events.push(...fixtures);
    const rows=walk(p);
    if(options.hours&&rows.length)rows[1]={...rows[1],starts:undefined,hours:options.hours,status:'within-hours'};
    return {rows,b:bounds(p,rows)[0]};
  }finally{events.length=length;}
}
test('synthetic midnight or year rollover does not rebook the following day',()=>{
  const {b,rows}=synthetic('2026-12-31T23:40','23:58','23:59');
  assert.equal(rows[1].day,'2026-12-31');assert.equal(rows[1].time,'23:48');
  assert.equal(b.day,'2027-01-01');assert.equal(b.time,'00:06');assert.equal(b.status,'after-start');assert.equal(b.limit,'23:59');
  const {b:x,rows:next}=synthetic('2026-12-31T23:54','23:58','00:04',{targetDay:'2027-01-01'});
  assert.equal(next[1].day,'2027-01-01');assert.equal(x.time,'00:06');assert.equal(x.status,'after-start');
});
test('synthetic exact boundaries and single-minute offsets use actual timestamps',()=>{
  const at='2026-12-26T10:40';
  assert.equal(synthetic(at,'12:00','12:08').b.status,'at-start');
  for(const [lastEntry,close,expected] of [['12:08','13:00','at-last-entry'],['12:07','13:00','after-last-entry'],
    [undefined,'12:08','at-close'],[undefined,'12:07','after-close'],[undefined,'12:09','within-hours']]){
    const {b}=synthetic(at,'12:00','12:08',{hours:{open:'10:00',close,lastEntry}});
    assert.equal(b.status,expected);
  }
});
test('synthetic London spring gap and autumn fold add elapsed minutes',()=>{
  const {b}=synthetic('2027-03-28T00:40','00:58','02:05');
  assert.equal(b.time,'02:06');assert.equal(b.delay,18);assert.equal(b.status,'after-start');
  const fold=synthetic('2027-10-31T00:40','00:58','02:00',{long:true});
  assert.equal(fold.rows[1].time,'01:45');assert.equal(fold.b.time,'01:03');
  assert.equal(fold.b.delay,18);assert.equal(fold.b.status,'before-start');
});
test('synthetic skipped or repeated local times do not establish a conflict',()=>{
  for(const day of ['2027-03-28','2027-10-31']){
    assert.equal(synthetic(day+'T01:30','02:45','03:00').rows.length,0);
    assert.equal(synthetic(day+'T00:40','01:30','03:00').b,undefined);
    const {b}=synthetic(day+'T00:40','00:58','01:30');
    assert.equal(b.status,'unknown');assert(!risk(b));
  }
});
test('ranking compares known waits in both directions before dropping a mirror pair',()=>{
  const pairs=vm.runInContext('ovFriendPairs',context);
  const first=(time,a='art',b='art')=>pairs('Tula',a,b,'2026-12-26',15,'',true,core.when,
    ['tul-space','tul-prince'],tula(time).sessionChoice).pairs.find(x=>x.stops.includes('tul-drama')&&x.stops.includes('tul-oktava'));
  const early=first('11:00');
  assert.equal(early.stops.join('.'),'tul-drama.tul-oktava');assert.equal(early.conflicts,0);
  assert.equal(first('11:00','art','history').conflicts,1);
  for(const at of [undefined,'14:00']){
    const option=first(at);
    assert.equal(option.stops.join('.'),'tul-oktava.tul-drama');assert.equal(option.conflicts,0);
  }
});

test('a documented end, not an assumed duration, puts a Paris visit out of reach',()=>{
  const p={stops:['paris-carnavalet','par-hugo-vosges'],when:'2026-12-16T14:45',subject:'par-car-hat',programmes:['par-hugo-women']};
  const rows=walk(p),[b]=bounds(p,rows);
  assert.equal(rows[1].time,'14:53');
  assert.equal(b.since,'16:00');assert.equal(b.finish.start,'15:00');
  assert.equal(b.finish.url,rows[0].finishes['15:00'].url);
  assert.equal(b.time,'16:08');assert.equal(b.limit,'16:00');assert.equal(b.status,'after-start');
  const [earlier]=bounds(p,[{...rows[0],finishes:undefined},rows[1]]);
  assert.equal(earlier.time,'15:08');assert.equal(earlier.status,'before-start');
  const atStart={...p,when:'2026-12-16T15:00'};
  assert.equal(bounds(atStart)[0].time,'16:08');
  assert.equal(bounds({...p,when:'2026-12-16T15:01'}).length,0);
});

test('four starts lead to four distinct finishes and an open choice stays open',()=>{
  const p={stops:['paris-carnavalet','par-hugo-vosges'],when:'2026-12-24T09:40',subject:'par-car-frost'};
  for(const [start,time] of [['10:00','11:08'],['11:00','12:08'],['14:30','15:38'],['15:30','16:38']]){
    const plan={...p,sessionChoice:{'par-car-frost':'2026-12-24T'+start}};
    const [b]=bounds(plan);
    assert.equal(b.finish.start,start);
    assert.equal(b.time,time);
  }
  assert.equal(bounds(p)[0].time,'11:08');assert.equal(p.sessionChoice,undefined);
  const rows=walk(p);
  const copy={...rows[0],finishes:{...rows[0].finishes,'10:00':{at:'13:00',url:rows[0].url}}};
  const [b]=bounds(p,[copy,rows[1]]);
  assert.equal(b.time,'12:08');assert.equal(b.finish.start,'11:00');
  delete copy.finishes['11:00'];
  assert.equal(bounds(p,[copy,rows[1]])[0].time,'11:08');
});
