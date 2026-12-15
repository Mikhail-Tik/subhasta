'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const site=vm.createContext({L10N:{lang:'ru'},NOW:'2026-11-01',window:{addEventListener(){}},document:{addEventListener(){}}});
for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks','onview_calendar','onview','onview_walks','onview_lens']){
  const file=path.join(__dirname,'../src',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const {OV_EVENTS,ovDayWalk:choose,ovDayStarts:starts,ovDecode,ovEncode,ovWalkArrivals,ovDays,ovSlotText,ovDate}=
  vm.runInContext('({OV_EVENTS,ovDayWalk,ovDayStarts,ovDecode,ovEncode,ovWalkArrivals,ovDays,ovSlotText,ovDate})',site);
const now=new Date('2026-11-01T00:00Z');
test('every published start retains its event, civil date, session and independent rendezvous',t=>{
  let total=0,multiple=0,end=0;
  for(const e of OV_EVENTS)for(const [day,times] of Object.entries(e.starts||{})){
    assert.deepEqual(starts(e,day),times);
    if(times.length>1)multiple++;
    for(const at of times){
      const time=at==='08:37'?'09:16':'08:37';
      const result=choose(e,day,at,time,now);
      assert.ok(result.plan,e.id+' '+day+' '+result.error);
      const code=ovEncode(result.plan);
      const p=ovDecode(code);
      assert.equal(p.when,day+'T'+time);
      assert.equal(p.subject,e.id);
      assert.equal(p.stops[0],e.venueId);
      assert.equal(code.includes('~s1:'),times.length>1);
      const [row]=ovWalkArrivals(p);
      assert.equal(row.url,e.startUrls?.[day]||e.url);
      assert.equal(row.time,time);
      assert.equal(row.agreed,times.length>1?at:undefined);
      assert.deepEqual(Array.from(row.starts),[at]);
      const stop=e.finishes?.[day]?.[at];
      assert.equal(ovSlotText(e,day,at),stop?at+'–'+(stop.day?ovDate(stop.day)+' · ':'')+stop.at:at);
      if(stop)end++;
      total++;
    }
  }
  assert(total>=675&&multiple>=47&&end>=143);
  t.diagnostic(total+' starts, '+multiple+' multiple-session days, '+end+' finishes');
});
test('no guessed time or silent substitution for a late meeting',()=>{
  const e=OV_EVENTS.find(x=>x.id==='tul-prince'),day='2026-12-26';
  for(const [d,s,time] of [[day,'','10:40'],[day,'11:00',''],[day,'11:00','25:02'],[day,'12:00','10:40'],
    ['2026-12-28','11:00','10:40'],['2027-01-05','11:00','10:40']]){
    assert.ok(choose(e,d,s,time,now).error);
  }
  const {plan}=choose(e,day,'11:00','13:40',now);
  assert(ovEncode(plan).endsWith('~s1:1-20261226-1100'));
  assert.equal(ovWalkArrivals(plan)[0].status,'after-start');
  assert.ok(choose(e,day,'14:00','13:40',new Date('2026-12-26T10:40Z')).error);
  ovDays.set('Tula','2026-12-27');
  try{assert.equal(starts(e,day),undefined);}finally{ovDays.clear();}
});
