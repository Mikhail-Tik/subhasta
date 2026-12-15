'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const site=vm.createContext({L10N:{lang:'ru'},NOW:'2026-11-01',window:{addEventListener(){}},document:{addEventListener(){}}});
for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks','onview_calendar','onview','onview_walks','onview_lens']){
  const file=path.join(__dirname,'../src',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const {OV_EVENTS:events,ovOrigin:cityOf,ovClockSlots:slots,ovInstants:times,ovOnDay:onDay}=
  vm.runInContext('({OV_EVENTS,ovOrigin,ovClockSlots,ovInstants,ovOnDay})',site);
const day='2026-12-26';
test('the local clock separates starts, ongoing evidence, past time and untimed dates',()=>{
  const at=stamp=>slots('Tula','',events,Date.parse(day+'T'+stamp+'+03:00'));
  const morning=at('10:30');
  assert.equal(morning.day,day);
  assert.equal(morning.local.time,'10:30');
  assert.deepEqual(Array.from(morning.rows,r=>r.at),['11:00','12:00','14:00','18:30','19:00']);
  assert.equal(morning.dateOnly,1);
  const noon=at('12:00');
  assert.equal(noon.rows.filter(r=>r.state==='started').length,2);
  assert.deepEqual(Array.from(noon.rows.filter(r=>r.state==='next'),r=>r.at),['14:00','18:30','19:00']);
  assert(at('19:30').rows.every(r=>r.state==='started'));
  const paris=slots('Paris','',[events.find(e=>e.id==='par-car-frost')],Date.parse('2026-12-24T10:00Z'));
  assert.deepEqual(Array.from(paris.rows,r=>[r.at,r.state]),[
    ['14:30','next'],['15:30','next'],['11:00','running'],['10:00','ended']]);
});
test('a documented overnight end never adds a new start to the following day',()=>{
  const event=events.find(e=>e.id==='night-at-manege-2026');
  const city='Saint Petersburg',date='2026-12-20';
  const row=stamp=>slots(city,date,[event],Date.parse(stamp+'+03:00')).rows[0];
  assert(!onDay(event,date));
  assert.equal(row('2026-12-19T16:00').state,'overnight');
  for(const at of ['00:01','09:59']){
    const r=row(date+'T'+at);
    assert.equal(r.day,'2026-12-19');assert.equal(r.at,'21:30');assert.equal(r.state,'running');
  }
  assert.equal(row(date+'T10:00').state,'ended');
  const atMidnight={...event,finishes:{'2026-12-19':{'21:30':{day:date,at:'00:00'}}}};
  assert.equal(slots(city,date,[atMidnight]).rows.length,0);
  const late=slots(city,'',[event],Date.parse('2026-12-19T22:00Z'));
  assert.equal(late.day,date);assert.equal(late.rows[0].state,'running');
});
test('unknown times and a date alone do not prove a session, including DST gaps and folds',()=>{
  const city='London';
  const fixture=date=>({id:'test',venueId:'london-dickens',from:date,to:date,category:'performance',starts:{[date]:['01:30']}});
  for(const date of ['2027-03-28','2027-10-31']){
    const e=fixture(date);
    assert.equal(slots(city,date,[e]).rows[0].state,'uncertain');
    assert.equal(slots(city,date,[{...e,bySchedule:true}]).rows.length,0);
    assert.equal(slots(city,date,[{...e,starts:undefined}]).dateOnly,1);
    assert.equal(slots(city,'10000-01-01',[e]).rows.length,0);
  }
});
test('every timed event stops offering a new meeting at its exact start',t=>{
  let count=0,ends=0;
  for(const event of events)for(const [date,starts] of Object.entries(event.starts||{}))for(const at of starts){
    const city=cityOf(event);
    const [start]=times(city,date+'T'+at);
    const atInstant=instant=>slots(city,date,[event],instant).rows.find(r=>r.day===date&&r.at===at)?.state;
    assert.equal(atInstant(start-1),'next',event.id);
    const end=event.finishes?.[date]?.[at];
    assert.equal(atInstant(start),end?'running':'started',event.id);
    if(end){
      const [stop]=times(city,(end.day||date)+'T'+end.at);
      assert.equal(atInstant(stop-1),'running',event.id);
      assert.equal(atInstant(stop),'ended',event.id);ends++;
    }
    count++;
  }
  assert(count>=675&&ends>=143);
  t.diagnostic(count+' starts, '+ends+' explicit finishes checked on both sides');
});
