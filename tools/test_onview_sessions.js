'use strict';
// Run from the project root with node --test tools/test_onview_sessions.js.
// Exercise the browser scripts together. No site server, browser or network.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');

const page = new URL('https://mikhail-tik.github.io/subhasta/');
const root = page.href+'#onview/join/';
const src = fs.existsSync('src/onview_walks.js') ? path.resolve('src') : path.resolve(__dirname,'../src');
const files = ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks',
  'onview_calendar','onview','onview_walks','onview_lens','onview_qr'];
const locale = {lang:'ru'};
let download;
const site = vm.createContext({
  L10N:locale, NOW:'2026-12-15', location:page, TextEncoder, Blob,
  window:{addEventListener(){}},
  document:{addEventListener(){},createElement(tag){
    assert.equal(tag,'a');
    return {click(){assert.match(this.download,/\.ics$/);}};
  }},
  setTimeout(){},
  URL:{createObjectURL(blob){download=blob;return 'blob:test';}, revokeObjectURL(){}}
});
for(const file of files){
  const filename=path.join(src,file+'.js');
  vm.runInContext(fs.readFileSync(filename,'utf8'),site,{filename});
}
const ov=vm.runInContext(`({
  ovDecode, ovEncode, ovAttendanceKey, ovMeetingProgramme, ovInviteText, ovCalendarFile,
  ovTaskKey, ovBookmarkId, ovQr, ovWalkArrivals, ovStopProgramme, ovSetStopProgramme,
  ovWalkOpen, ovWalkHash, ovTrip, ovFieldOpen, ovFieldHash, ovField, ovFieldLink,
  ovArrivalLabel, ovEntryRisk, ovEventIndex,
  ovSessionCode:typeof ovSessionCode==='function'?ovSessionCode:undefined
})`,site);

const spb='spb-mariinsky.spb-mariinsky-2';
const tula='tul-oktava.tul-drama';
const flute='spb-magic-flute-mariinsky';
const copy='65f48cafa1bd129e';
const plain=spb+'~art~4~2026-12-31T12:56~'+flute;
const asP1=spb+'~art~4~2026-12-31T12:56~~p1:'+flute;
const mixed=tula+'~books~4~2026-12-26T10:53~monet-meules~p1:tul-space.tul-prince';
const undated=spb+'~art~4~~'+flute;
const empty=spb+'~art~4~~';
const four='spb-marina-gisich.'+spb+'.spb-mariinsky-concert~art~10~2026-12-31T12:56~monet-meules~'+copy+'~p1:'+flute;
const overnight=tula+'~art~4~2026-12-26T23:54~tul-prince';
const single='msk-pushkin-gallery.msk-scriabin~books~4~2026-12-26T16:45~pushkin-food~p1:msk-berezovsky-pupils';
const originalStart='20261231T095600Z';
// Pre-selection snapshots: host code, UTC appointment, calendar programme key,
// host and guest bookmark IDs, and the legacy QR matrix hash.
const legacy=[
  [plain,originalStart,flute,'9c22067e36667437','dea5adf9ab35b1fb',
    '73e76315bd4b461448e8254ee40219b4c78d9f054745e32c5dc1a9926bd26ced'],
  [asP1,originalStart,flute,'6175d2954e81264c','5644d97aa66bba58',
    'fa38cfa087abd76b9344e6b0e6c62ab8dfbffd5b9b3286512e1fdd7b7b141d77'],
  [plain+'~'+copy,originalStart,flute,'4f0f0eca527be9ff','dea5adf9ab35b1fb',
    '73e76315bd4b461448e8254ee40219b4c78d9f054745e32c5dc1a9926bd26ced'],
  [mixed,'20261226T075300Z','monet-meules~p1:tul-space.tul-prince','9ae5a9e6413e1d76','8aa00c00e4f092e2',
    '00a3c6f3e92a9f6e5a4066e372dc1f9df6b6e029cc787b86b1d1cddfc167f203'],
  [undated,null,'','c83ee3955dd4ce36','abfaa21a16f8e5fa',
    '52720e47b0c43acbff05a74160e308c5a2bfdeddfaa930d4df3916d58a17e0ac'],
  [empty,null,'','77e8f40078702070','cdfee968ba3fd76c',
    '9165478354b397780f26db89d49434fe02bbdf70b4dd3699f16ad36df3a793d5'],
  [four,originalStart,'monet-meules~p1:spb-magic-flute-mariinsky','16a24edf676d6de4','7ade9472809acf98',
    '414b69760f5319cd2152ca5056507caa7821716cddc863477e949ba58239d4d8'],
  [overnight,'20261226T205400Z','tul-prince','b3e80f2aeaed10cc','30378c79d76c83e8',
    'c0fe7f65c2f89a0483a944da99cfe7f772f2d1b85f3ace9da03ba0fdef37ebc4'],
  [single,'20261226T134500Z','~p1:pushkin-food.msk-berezovsky-pupils','269361050250392b','9861cab99421868f',
    '598829b9f6ff1aed7e33834db9256ccaf6833ef97f27531bb107b448bef7ed22']
];
const sha=matrix=>createHash('sha256').update(JSON.stringify(matrix)).digest('hex');
const guest=code=>root+code.replace('~'+copy,'');
const group=code=>'subhasta.ov.walks.v1.group.'+code.replace(/~[^~]+~\d+~/,'~');
const uid=(code,start,programme)=>start+'-'+code.split('~')[0]+'-'+programme+'@onview.subhasta';
function parse(code){
  const p=ov.ovDecode(code);
  assert.ok(p,'Expected a plan for '+code);
  assert.equal(ov.ovEncode(p),code);
  return p;
}
async function calendar(plan,start,identity,url){
  download=undefined;
  ov.ovCalendarFile(plan);
  assert.ok(download instanceof Blob);
  const raw=await download.text();
  for(const line of raw.split('\r\n')) assert.ok(Buffer.byteLength(line)<=75);
  const lines=raw.replace(/\r\n /g,'').split('\r\n');
  for(const field of ['DTSTART:'+start,'UID:'+identity,'URL:'+url]) assert.ok(lines.includes(field),field);
  assert(!lines.some(s=>/^(DURATION|DTEND):/.test(s)));
  return lines.find(s=>s.startsWith('DESCRIPTION:'));
}
function checkGuest(url){
  assert.ok(url.startsWith(root));
  const code=url.slice(root.length);
  assert(!code.includes(copy));
  ov.ovWalkOpen('join/'+code);
  assert.equal(ov.ovTrip.invalid,false);
  assert.equal(ov.ovTrip.invite,true);
  assert.equal(ov.ovWalkHash(),'onview/join/'+code);
  const plan=ov.ovTrip.plan;
  const link=ov.ovFieldLink(plan,1);
  assert.ok(link.endsWith('/'+code+'/guest'));
  ov.ovFieldOpen(link.slice('#onview/'.length));
  assert.equal(ov.ovField.guest,true);
  assert.equal('#'+ov.ovFieldHash(),link);
  return plan;
}
test('nine saved codes preserve old meeting keys, calendar IDs, guest URLs and QR matrices',async()=>{
  for(const [code,start,programme,hostId,guestId,matrix] of legacy){
    const p=parse(code),url=guest(code);
    assert.equal(ov.ovAttendanceKey(p),group(code));
    assert.equal(ov.ovBookmarkId(p,false),hostId);
    assert.equal(ov.ovInviteText(p).url,url);
    assert.equal(sha(ov.ovQr(url)),matrix);
    const g=checkGuest(url);
    assert.equal(ov.ovBookmarkId(g,true),guestId);
    if(start) await calendar(p,start,uid(code,start,programme),url);
  }
  const a=parse(plain),b=parse(asP1);
  assert.equal(ov.ovMeetingProgramme(a),ov.ovMeetingProgramme(b));
  assert.notEqual(ov.ovAttendanceKey(a),ov.ovAttendanceKey(b));
  ov.ovWalkOpen('join/'+plain+'~'+copy);
  assert.equal(ov.ovTrip.invalid,true);
});

test('25 invalid session suffixes never become a host plan or guest invitation',()=>{
  const bad=[
    '~s1:', '~s1:2-20261231-1300.', '~s1:02-20261231-1300',
    '~s1:0-20261231-1300', '~s1:1-20261231-1300', '~s1:3-20261231-1300',
    '~s1:2-20261231-1700', '~s1:2-20261231-2400', '~s1:2-20261231-1260',
    '~s1:2-20261231-13:00', '~s1:2-20261230-1300', '~s1:2-20260230-1300',
    '~s1:2-20261231-1300.2-20261231-1800', '~s1:2-20261231-1300~s1:2-20261231-1800',
    '~s1:2-20261231-1300~p1:'+flute, '~s1:2-20261231-1300/name',
    '~s1:2-20261231-1300?lat=59.9', '~s1:2-20261231-1300%0A',
    '~s1:2-20261231-1300\n', '~s1:2-20261231-1300~'+copy, '~s2:2-20261231-1300'
  ].map(tail=>plain+tail);
  bad.push(undated+'~s1:2-20261231-1300',empty+'~s1:2-20261231-1300',
    single+'~s1:2-20261226-1700',overnight+'~s1:2-20261226-1100');
  assert.equal(new Set(bad).size,25);
  for(const code of bad){
    assert.equal(ov.ovDecode(code),undefined,code);
    for(const mode of ['walk','join']){
      ov.ovWalkOpen(mode+'/'+code);
      assert.equal(ov.ovTrip.invalid,true,code);
    }
  }
});

// The appointed walk starts one minute too late for the earlier performance.
const doubleBills=[
  ['spb-mariinsky-2.spb-mariinsky','spb-rossini-cinderella','2026-12-19','13:00','19:00'],
  [spb,'spb-fledermaus','2026-12-30','13:00','19:00'],
  [spb,flute,'2026-12-31','13:00','18:00'],
  [tula,'tul-prince','2026-12-26','11:00','14:00'],
  [tula,'tul-prince','2026-12-27','11:00','14:00'],
  [tula,'tul-varvara','2027-01-03','11:00','14:00'],
  [tula,'tul-varvara','2027-01-07','11:00','14:00']
];
function twoStarts(route,event,day,early,late){
  const isTula=route===tula, date=day.replaceAll('-','');
  const code=route+'~art~4~'+day+(isTula?'T10:53~':'T12:56~')+event;
  const start=date+(isTula?'T075300Z':'T095600Z');
  const times=[early,late];
  const original=parse(code);
  const arr=p=>ov.ovWalkArrivals(p)[1];
  assert.deepEqual([...ov.ovEventIndex.get(event).starts[day]],times);
  assert.equal(arr(original).time,isTula?'11:01':'13:01');
  assert.equal(arr(original).status,'before-start');
  return {event,code,day,date,start,times,original,arr};
}
test('all seven two-session days have a later performance without changing an old plan',()=>{
  for(const row of doubleBills){
    const {original,code,times,arr}=twoStarts(...row);
    assert.deepEqual([...arr(original).starts],times);
    assert.equal(ov.ovEncode(original),code);
    assert.equal(ov.ovInviteText(original).url,guest(code));
    assert.equal(ov.ovAttendanceKey(original),group(code));
  }
});
test('explicit starts survive both languages, guest, City Lens, QR, calendar and headcounts',async()=>{
  assert.equal(typeof ov.ovSessionCode,'function','Load the c76 sources with ovSessionCode');
  for(const row of doubleBills){
    const {event,code,day,date,start,times,original,arr}=twoStarts(...row);
    assert.equal(ov.ovSessionCode(original),'');
    const slots=new Map([[ov.ovAttendanceKey(original),3]]);
    for(const [i,time] of times.entries()){
      const suffix='~s1:2-'+date+'-'+time.replace(':','');
      const timestamp=day+'T'+time;
      const plan={...original,sessionChoice:{[event]:timestamp}};
      assert.equal(ov.ovSessionCode(plan),suffix);
      assert.equal(ov.ovEncode(plan),code+suffix);
      const saved=parse(code+suffix);
      assert.equal(saved.sessionChoice[event],timestamp);
      const expectedStatus=i===0?'after-start':'before-start';
      assert.equal(arr(saved).status,expectedStatus);
      assert.equal(ov.ovEntryRisk(arr(saved)),i===0);
      assert.equal(ov.ovAttendanceKey(saved),group(code)+suffix);
      assert.equal(ov.ovMeetingProgramme(saved),event+suffix);
      assert.equal(ov.ovTaskKey(saved.stops,saved.lensId),ov.ovTaskKey(original.stops,original.lensId));
      assert.equal(slots.get(ov.ovAttendanceKey(saved))??1,1);
      slots.set(ov.ovAttendanceKey(saved),2);
      const url=guest(code+suffix),g=checkGuest(url);
      assert.equal(g.sessionChoice[event],timestamp);
      assert.equal(arr(g).status,expectedStatus);
      assert.notEqual(ov.ovBookmarkId(g,true),ov.ovBookmarkId(original,true));
      assert.ok(ov.ovQr(url));
      for(const lang of ['ru','en']){
        locale.lang=lang;
        const label=ov.ovArrivalLabel(arr(saved));
        assert.ok(label.includes(time),label);
        const invite=ov.ovInviteText(saved);
        assert.equal(invite.url,url);
        assert.ok(invite.text.includes(time),invite.text);
        const desc=await calendar(saved,start,uid(code,start,event+suffix),url);
        assert.ok(desc.includes(time),desc);
      }
    }
    assert.equal(slots.size,3);
    assert.equal(slots.get(ov.ovAttendanceKey(original)),3);
    assert.deepEqual([...ov.ovEventIndex.get(event).starts[day]],times);
    assert.equal(ov.ovEncode(original),code);
  }
});
test('session identity follows the event through copy, theme, reordered stops and midnight',()=>{
  const tail='~s1:2-20261231-1800';
  const a=parse(plain+tail),b=parse(asP1+tail),fork=parse(plain+'~'+copy+tail);
  assert.equal(ov.ovMeetingProgramme(a),ov.ovMeetingProgramme(b));
  assert.equal(ov.ovMeetingProgramme(a),ov.ovMeetingProgramme(fork));
  assert.notEqual(ov.ovAttendanceKey(a),ov.ovAttendanceKey(fork));
  assert.equal(ov.ovInviteText(fork).url,guest(plain+tail));
  assert.equal(ov.ovInviteText(fork).url,ov.ovInviteText(a).url);
  const c=parse(mixed+'~s1:2-20261226-1100');
  assert.equal(c.subject,'monet-meules');
  assert.equal(ov.ovStopProgramme(c,c.stops[0]).id,'tul-space');
  assert.equal(ov.ovStopProgramme(c,c.stops[1]).id,'tul-prince');
  assert.equal(ov.ovMeetingProgramme(c),'monet-meules~p1:tul-space.tul-prince~s1:2-20261226-1100');
  assert.equal(ov.ovSessionCode({...c,stops:[...c.stops].reverse()}),'~s1:1-20261226-1100');
  ov.ovSetStopProgramme(c,'tul-drama','tul-nutcracker');
  assert.equal(ov.ovSessionCode(c),'');
  assert.equal(ov.ovEncode(c),mixed.replace('tul-prince','tul-nutcracker'));
  assert.equal(ov.ovEncode({...a,sessionChoice:{}}),plain);
  const d=parse(four+'~s1:3-20261231-1800');
  assert.equal(ov.ovInviteText(d).url,guest(four)+'~s1:3-20261231-1800');
  const p=parse(overnight+'~s1:2-20261227-1100');
  assert.equal(ov.ovWalkArrivals(p)[1].day,'2026-12-27');
  assert.equal(p.sessionChoice['tul-prince'],'2026-12-27T11:00');
});

test('offers identify the exact prompt and stop, without altering a link or recording participation',()=>{
  const r=vm.runInContext('({OV_WALKS,OV_LENSES,ovChooseOffer,ovReplyText,ovVenue,ovSession})',site);
  const storage=JSON.stringify([...r.ovSession]);
  const previous=locale.lang;
  for(const lang of ['ru','en']){
    locale.lang=lang;
    const l=lang==='ru'?0:1;
    for(const slug of ['ostozhenka','volkhonka','accademia-bridge']){
      const stops=r.OV_WALKS.find(x=>x.routeId===slug).stops;
      const slots=stops.length===2?[0,1,1]:stops.length===3?[0,1,2]:[1,2,3];
      for(const lens of r.OV_LENSES){
        const code=stops.join('.')+'~'+lens.lensId+'~4~2030-06-08T11:00~';
        const p=parse(code),invite=ov.ovInviteText(p),plainReply=r.ovReplyText(p);
        assert.equal(plainReply.split('\n').length,2);
        for(const [i,stop] of slots.entries()){
          r.ovChooseOffer(p,i);
          const heading='0'+(i+1)+' · '+r.ovVenue(stops[stop]).name[l]+' · '+lens.name[l];
          assert.equal(r.ovReplyText(p),plainReply+'\n'+(l?'I can lead observation ':'Могу провести наблюдение ')+heading+'\n'+lens.prompts[i][l]);
          assert.equal(r.ovReplyText(parse(code)),r.ovReplyText(p));
          assert.deepEqual(ov.ovInviteText(p),invite);
          assert.equal(ov.ovEncode(p),code);
        }
        r.ovChooseOffer(parse(code),-1);
        assert.equal(r.ovReplyText(p),plainReply);
      }
    }
  }
  locale.lang=previous;
  assert.equal(JSON.stringify([...r.ovSession]),storage);
});

test('a host tracks three local leaders per meeting and lens independently of headcount and earned progress',async()=>{
  const r=vm.runInContext('({ovLeadKey,ovMark,ovObservations,ovLocal,ovSession})',site);
  const p=parse(plain),key=r.ovLeadKey(p),groupKey=ov.ovAttendanceKey(p),invite=ov.ovInviteText(p);
  assert.equal(ov.ovAttendanceKey({...p,lensId:'books'}),groupKey);
  assert.equal(r.ovLeadKey({...p,capacity:9}),key);
  // No localStorage in this context. The fallback is private to the tab.
  for(const i of ['0','1','2'])assert.equal(r.ovMark(key,i,true),false);
  assert.equal(r.ovMark(key,'1',false),false);
  assert.deepEqual([...r.ovObservations(key)],['0','2']);
  for(const code of [asP1,plain.replace('~art~','~books~'),plain+'~'+copy,plain+'~s1:2-20261231-1300',undated]){
    assert.equal(r.ovObservations(r.ovLeadKey(parse(code))).size,0);
  }
  assert.equal(r.ovLocal(groupKey).length,0);
  assert.equal(r.ovLocal(ov.ovTaskKey(p.stops,p.lensId)).length,0);
  assert.deepEqual(ov.ovInviteText(p),invite);
  assert.equal(sha(ov.ovQr(invite.url)),legacy[0][5]);
  await calendar(p,originalStart,uid(plain,originalStart,flute),invite.url);
  assert(!/leads\.|Могу провести наблюдение|I can lead observation/.test(await download.text()));
  r.ovSession.delete(key);
});

test('the guest draft follows only the full join code and evicts old offers in this tab',()=>{
  const {ovVolunteer,ovChooseOffer:pick,ovOfferChoice:read}=vm.runInContext(
    '({ovVolunteer,ovChooseOffer,ovOfferChoice})',site);
  const p=parse(plain);
  const other=[asP1,plain.replace('~art~','~books~'),plain.replace('~4~','~5~'),plain+'~'+copy,
    plain+'~s1:2-20261231-1300',plain.replace('12:56','12:57'),undated,empty];
  pick(p,1);
  assert.equal(read(checkGuest(guest(plain))),1);
  for(const code of other)assert.equal(read(parse(code)),undefined);
  pick(parse(plain+'~'+copy),2);
  assert.equal(ovVolunteer.size,1);
  pick(parse(plain),-1);
  assert.equal(ovVolunteer.size,0);
  const plans=Array.from({length:25},(_,i)=>parse(plain.replace('12:56','12:'+String(i).padStart(2,'0'))));
  for(const v of plans.slice(0,24))pick(v,0);
  pick(plans[0],2);
  pick(plans[24],1);
  assert.equal(ovVolunteer.size,24);
  assert.equal(read(plans[0]),2);
  assert.equal(read(plans[1]),undefined);
  assert.equal(read(plans[24]),1);
  for(const v of plans)pick(v,-1);
  assert.equal(ovVolunteer.size,0);
});

test('the theatre entrance travels with the performance and never applies to the whole palace',async()=>{
  const code='spb-samoilov.spb-sheremetev-palace~history~4~2026-12-27T14:40~spb-samoilov-ball~p1:spb-sheremetev-fir';
  const plan=parse(code);
  try{
    for(const lang of ['ru','en']){
      locale.lang=lang;
      const phrase=lang==='ru'?'Белый зал':'White Hall';
      assert(ov.ovInviteText(plan).text.includes(phrase));
      assert(!ov.ovInviteText({...plan,programmes:[]}).text.includes(phrase));
      assert(!ov.ovInviteText({...plan,when:'2026-12-28T14:40'}).text.includes(phrase));
      assert.equal(ov.ovEncode(plan),code);
      ov.ovCalendarFile(plan);
      assert((await download.text()).replaceAll('\r\n ','').includes(phrase));
    }
  }finally{locale.lang='ru';}
});

test('guest replies give the public route in order, declining omits the offer without clearing it',()=>{
  const r=vm.runInContext('({OV_WALKS,ovChooseOffer,ovReplyText,ovVenue,ovSession})',site);
  const previous=locale.lang,before=JSON.stringify([...r.ovSession]);
  try{
    for(const [l,lang] of ['ru','en'].entries()){
      locale.lang=lang;
      for(const row of r.OV_WALKS)for(let n=2;n<=10;n++){
        const code=row.stops.join('.')+'~'+row.lensId+'~'+n+'~2030-06-08T11:00~';
        const p=parse(code),no=r.ovReplyText(p,true);
        const route=row.stops.map(id=>r.ovVenue(id).name[l]).join(' → ');
        assert(no.includes(route)&&no.includes('11:00'));
        assert(no.includes(l?'I can’t make it':'Не смогу прийти'));
        r.ovChooseOffer(p,1);
        assert.equal(r.ovReplyText(p,true),no);
        const yes=r.ovReplyText(p);
        assert(yes.includes(route)&&yes.includes(l?'I can lead observation 02':'Могу провести наблюдение 02'));
        assert.equal(ov.ovEncode(p),code);
        r.ovChooseOffer(p,-1);
      }
    }
  }finally{locale.lang=previous;}
  assert.equal(JSON.stringify([...r.ovSession]),before);
});
test('reply text distinguishes plans even when the chat discards the title and URL',()=>{
  const {ovReplyText:reply}=vm.runInContext('({ovReplyText})',site);
  const first='msk-tretyakov-kadashi.msk-tretyakov-lavrushinsky.';
  const a='msk-scriabin.msk-pushkin-gallery~art~2~2026-12-26T13:15~';
  const variants=[a,a+'pushkin-fayet',a+'pushkin-food',a.replace('26T','27T'),a.replace('2026-12-26T13:15',''),
    first+'msk-pushkin-gallery~art~2~2026-12-26T13:15~',
    first+'msk-tretyakov-engineering~art~2~2026-12-26T13:15~',
    mixed,mixed+'~s1:2-20261226-1100',mixed+'~s1:2-20261226-1400'];
  for(const decline of [false,true]){
    const texts=variants.map(code=>reply(parse(code),decline));
    assert.equal(new Set(texts).size,variants.length);
    assert(!texts.at(-1).includes('11:00'));assert(texts.at(-1).includes('14:00'));
    assert(!texts.at(-2).includes('14:00'));assert(texts.at(-2).includes('11:00'));
    assert.equal(reply(parse(plain),decline),reply(parse(asP1),decline));
    assert.equal(reply(parse(plain+'~'+copy),decline),reply(parse(plain),decline));
  }
});
