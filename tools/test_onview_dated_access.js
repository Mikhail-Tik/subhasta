'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {OV_COLLECTION,OV_VENUES,OV_EVENTS,validateMuseums}=require('./check_onview');
const locale={lang:'ru'},site=vm.createContext({
  L10N:locale,NOW:'2026-12-15',location:new URL('https://example.org/'),TextEncoder,Blob,
  window:{addEventListener(){}},document:{addEventListener(){},createElement:()=>({click(){}})},esc:String,
  URL:{createObjectURL(blob){site.ics=blob;return 'blob:test';}},setTimeout(){}
});
for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks',
  'onview_calendar','onview','onview_walks','onview_lens','onview_qr']){
  const file=path.join(__dirname,'../src',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const {ovEventIndex,ovVenue,ovAccessText,ovDecode,ovInviteText,ovCalendarFile,ovWalkArrivals,ovVisitOptions,
  ovOtherDayPanel,ovProgrammeTerms,ovClockRow,ovFieldNote}=vm.runInContext('({ovEventIndex,ovVenue,ovAccessText,ovDecode,ovInviteText,ovCalendarFile,ovWalkArrivals,ovVisitOptions,ovOtherDayPanel,ovProgrammeTerms,ovClockRow,ovFieldNote})',site);
const days={
  'msk-letov':['2026-12-21'],
  'msk-ges2-collecting':['2026-12-18'],
  'spb-gart-native-soil':[15,16,17,18,19,20,22,23,24,25,26,27].map(day=>'2026-12-'+day)
};
const art=ovEventIndex.get('msk-letov'),club=ovEventIndex.get('msk-ges2-collecting'),gallery=ovEventIndex.get('spb-gart-native-soil');
test('dated terms match the primary source and only the editorial calendar window',()=>{
  const file=path.join(__dirname,'../audit/on-view/evidence/dated-conditions.csv');
  const [header,...lines]=fs.readFileSync(file,'utf8').trim().split(/\r?\n/);
  const cols=header.split(','),seen=new Set();
  for(const line of lines){
    const cells=Array.from((line+',').matchAll(/("(?:[^"]|"")*"|[^",]*),/g),
      m=>m[1].startsWith('"')?m[1].slice(1,-1).replaceAll('""','"'):m[1]);
    assert.equal(cells.length,cols.length);
    const r=Object.fromEntries(cols.map((name,i)=>[name,cells[i]])),e=ovEventIndex.get(r.id);
    assert(e&&!seen.has(e.id));seen.add(e.id);
    assert.deepEqual([e.venueId,e.checked,e.url],[r.venueId,r.checked,r.url]);
    assert.deepEqual([...e.datedAccess.days],r.days.split(' '));
    assert.deepEqual([...e.datedAccess.text],[r.datedRu,r.datedEn]);
    assert.deepEqual([...(e.access||['',''])],[r.accessRu,r.accessEn]);
    assert.equal(e.calendar?.through||'',r.through);
    assert.equal(e.calendar?.closedDates.join(' ')||'',r.closed);
    assert.match(r.sha256,/^[a-f0-9]{64}$/);assert(r.quote1);
    if(e.id in days)assert.deepEqual([...e.datedAccess.days],days[e.id]);
  }
  assert(Object.keys(days).every(id=>seen.has(id)));
  assert.deepEqual([...club.starts['2026-12-18']],['17:00']);
  assert(!ovVisitOptions(gallery.venueId,'2026-12-21').includes(gallery));
  assert.equal(ovVenue(gallery.venueId).calendar?.closedDates.includes('2026-12-21')||false,false);
});
test('validation rejects malformed or unavailable dates, markup, non-pairs and events by arrangement',()=>{
  const reject=(id,change)=>{
    const copy=OV_EVENTS.map(e=>e.id===id?structuredClone(e):e);
    change(copy.find(e=>e.id===id));
    assert.throws(()=>validateMuseums(OV_COLLECTION,copy,OV_VENUES),/dated access/);
  };
  for(const days of [[],['2026-12-00'],['2027-01-11'],['2026-12-21','2026-12-21'],['2026-12-21','2026-12-20']])
    reject(art.id,e=>{e.datedAccess.days=days;});
  for(const text of [[],['one'],['','missing'],['вход','<script>'],['very long','a'.repeat(241)]])
    reject(art.id,e=>{e.datedAccess.text=text;});
  reject(art.id,e=>{e.bySchedule=true;});
  reject(club.id,e=>{e.datedAccess.days=['2026-12-17'];});
  reject(gallery.id,e=>{e.datedAccess.days=['2026-12-21'];});
});
test('changing the day never leaves stale access text in the list, clock, programme or viewfinder',()=>{
  for(const [lang,i] of [['ru',0],['en',1]]){
    locale.lang=lang;
    for(const e of [art,club,gallery]){
      for(const day of ['',...Array.from({length:39},(_,j)=>new Date(Date.UTC(2026,11,3+j)).toISOString().slice(0,10))]){
        const active=days[e.id].includes(day);
        assert.equal(ovAccessText(e,day),[e.access?.[i],active&&e.datedAccess.text[i]].filter(Boolean).join(' '));
        const terms=ovProgrammeTerms(e,true,day);
        assert.equal(terms.includes(e.url),!!(e.access||active));
        assert.equal(terms.includes(e.datedAccess.text[i]),active);
      }
    }
    for(const day of ['2026-12-11','2026-12-18']){
      const row=ovClockRow({event:club,day,at:club.starts[day][0],state:'next'},day);
      assert.equal(row.includes(club.datedAccess.text[i]),day==='2026-12-18');
    }
    for(const [day,expected] of [['2026-12-20',false],['2026-12-21',true],['2026-12-22',false]]){
      const option=ovDecode('msk-voznesensky.msk-ges-2~art~4~'+day+'T14:00~msk-letov');
      const rows=ovWalkArrivals(option);
      assert.equal(ovOtherDayPanel({option,rows}).includes(art.datedAccess.text[i]),expected);
      assert.equal(ovFieldNote(ovVenue(art.venueId),option,day).includes(art.datedAccess.text[i]),expected);
    }
  }
});
test('invitations, calendar downloads and the second stop use its own arrival day after midnight',async()=>{
  for(const [lang,i] of [['ru',0],['en',1]]){
    locale.lang=lang;
    for(const [e,other,date] of [[art,'msk-ges-2',21],[club,'msk-voznesensky',18],[gallery,'spb-manege',15]]){
      const header=other+'.'+e.venueId+'~art~4~';
      const note=e.datedAccess.text[i];
      for(const [when,expected] of [['',false],['2026-12-'+(date-1)+'T23:59',true],['2026-12-'+date+'T23:59',e===gallery],
        ['2026-12-'+date+'T12:10',true],['2027-01-02T15:00',false]]){
        const plan=ovDecode(header+when+'~~p1:'+e.id);
        assert(plan&&plan.programmes.includes(e.id));
        const invitation=ovInviteText(plan);
        assert.equal(invitation.text.includes(note),expected,e.id+' '+when);
        assert(!invitation.url.includes(note));
        if(!when)continue;
        const row=ovWalkArrivals(plan)[1];
        assert.equal(row.venueId,e.venueId);
        assert.equal(ovFieldNote(ovVenue(e.venueId),plan,row.day).includes(note),expected);
        ovCalendarFile(plan);
        const text=(await site.ics.text()).replace(/\r\n /g,'').replace(/\\([,;])/g,'$1');
        assert.equal(text.includes(note),expected,e.id+' .ics '+when);
      }
    }
  }
});
