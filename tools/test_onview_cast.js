'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const {OV_EVENTS,OV_VENUES,OV_QUIZZES,validateMuseums,ovVisitOptions}=require('./check_onview');
const venue='spb-mikhailovsky';
const works=OV_EVENTS.filter(e=>e.venueId===venue&&e.cast);
const get=id=>works.find(e=>e.id===id);
const calendar='https://mikhailovsky.ru/afisha/performances/';
const january=calendar+'2027/1/';
const day='2027-01-03',nut='spb-arts-square-nutcracker';
test('monthly theatre sources match 51 published casts and no extra slots',()=>{
  const ledger=path.join(__dirname,'../audit/on-view/evidence/mikhailovsky-cast.csv');
  const lines=fs.readFileSync(ledger,'utf8').trimEnd().split(/\r?\n/).slice(1);
  const seen=new Set(),links=new Set(),hashes=new Map();
  let existing=0;
  assert.equal(lines.length,51);
  for(const line of lines){
    // Only the last field (the printed calendar row) can contain commas.
    const [id,checked,d,at,url,sha,detail,scope,programme,programmeSha,picker,...tail]=line.split(',');
    const text=tail.join(',').replace(/^"|"$/g,'').replaceAll('""','"');
    const e=get(id),key=d+'T'+at;
    assert.equal(e.checked,checked);
    assert.equal(e.url,programme);
    assert(!e.fullRecordsByDay);
    assert.match(programmeSha,/^[0-9a-f]{64}$/);
    assert(picker.startsWith(d.startsWith('2027')?'Январь ':'Декабрь '));
    assert(picker.endsWith(' '+d.slice(8)+' '+at));
    assert.equal(e.startUrls[d],url);
    assert.equal(url,d.startsWith('2027')?january:calendar);
    assert.match(sha,/^[0-9a-f]{64}$/);
    if(hashes.has(url))assert.equal(sha,hashes.get(url));
    hashes.set(url,sha);
    assert(!seen.has(key)&&!links.has(detail));
    seen.add(key);links.add(detail);
    assert.match(detail,/^https:\/\/mikhailovsky\.ru\/afisha\/performances\/detail\/\d+\/$/);
    assert(e.starts[d].includes(at)&&ovVisitOptions(venue,d).some(q=>q.id===id));
    assert(text.startsWith(d.slice(8)+(d.startsWith('2027')?' Январь ':' Декабрь ')+at+' '));
    const [ru,en]=e.cast[d][at];
    assert.equal(ru.replaceAll(' · ',' '),text.split(' Состав ')[1].replaceAll(' ,',','));
    assert.equal(ru.split(' · ').length,en.split(' · ').length);
    assert.doesNotMatch(en,/[а-яё]/i);
    if(scope==='existing'){
      existing++;
      assert.equal(detail,e.url);
    }else assert.notEqual(detail,e.url);
    if(id===nut)assert.equal(text.includes('фестиваль'),d==='2026-12-17');
  }
  assert.equal(hashes.size,2);
  assert.equal(works.length,10);
  assert.equal(existing,10);
  assert.equal(works.flatMap(e=>Object.values(e.starts).flat()).length,51);
  assert(works.every(e=>!e.finishes));
});
test('a festival credit stays with 17 December and the walk keeps the first article',()=>{
  const e=get(nut),question=OV_QUIZZES['arts-square'].find(q=>q.events.includes(nut));
  assert(!e.title.join(' ').match(/фестиваль|festival/i));
  assert(question.question[0].includes('17 декабря 2026'));
  assert(e.cast['2026-12-17']['19:00'][0].includes('Гильерме Висенте'));
  assert(e.url.endsWith('/2775271/'));
  for(const gap of ['2026-12-21','2026-12-31','2027-01-01','2027-01-11']){
    assert(!ovVisitOptions(venue,gap).some(v=>v.id===nut));
  }
});
test('incomplete, unsourced and cross-month casts fail validation',()=>{
  const v=OV_VENUES.filter(x=>x.venueId===venue);
  const e=get('spb-mk-cinderella');
  const validate=x=>validateMuseums([],[x],v);
  validate(e);
  for(const edit of [
    x=>delete x.startUrls[day],x=>delete x.cast[day],x=>delete x.cast[day]['18:00'],
    x=>x.cast[day]['19:00']=['Имя','Name'],x=>x.cast[day]['18:00'][0]='',
    x=>x.startUrls[day]=calendar,x=>x.startUrls[day]=x.url,x=>x.startUrls[day]=calendar+'2026/12/',
    x=>x.startUrls[day]='https://mariinsky.ru/playbill/',x=>x.startUrls[day]=calendar+'2027/2/'
  ]){
    const changed=structuredClone(e);
    edit(changed);assert.throws(()=>validate(changed),/cast|start source/);
  }
});
test('the cast panel separates matinee and evening, localises names and filters by day',()=>{
  const locale={lang:'ru'};
  const site=vm.createContext({L10N:locale,esc:x=>String(x).replaceAll('<','&lt;'),NOW:'2026-12-15',
    window:{addEventListener(){}},document:{addEventListener(){}}});
  for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks',
    'onview_calendar','onview','onview_walks','onview_lens']){
    const file=path.join(__dirname,'../src',name+'.js');
    vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
  }
  const {ovCastList:list,ovPeriod:period,ovWalkDocument:proof}=vm.runInContext('({ovCastList,ovPeriod,ovWalkDocument})',site);
  const e=get('spb-mk-cinderella'),n=get(nut);
  const ru=list(e,day);
  assert(ru.includes('13:00')&&ru.includes('18:00')&&ru.includes('Анна Кулигина')&&ru.includes('Анастасия Соболева'));
  assert(!ru.includes('Александра Трофимчук')&&ru.includes(january));
  assert.equal(list(e,'2027-01-02'),'');
  assert.equal(list(OV_EVENTS.find(x=>!x.cast)),'');
  assert.equal(list(n).split('data-ov-cast=').length-1,27);
  assert(period(n).length<90);
  const plan={subject:nut,stops:[venue],when:'2027-01-21T18:15'};
  assert.equal(proof(plan,n).url,n.url);
  locale.lang='en';
  const en=list(e,day);
  assert(en.includes('Anastasia Soboleva')&&en.includes('Cast by performance'));
  assert.doesNotMatch(en,/[а-яё]/i);
  const copy=structuredClone(e);
  copy.cast[day]['13:00'][1]='<strong>';
  assert(!list(copy,day).includes('<strong>'));
});

test('two measured theatre approaches keep their direction and matrix distance',()=>{
  const {OV_LINK_PATHS,OV_FOOT,ovSections}=require('./check_onview');
  for(const [origin,m,t,n] of [['spb-rusmuseum-benois',136,2,5],['spb-rusmuseum-mikhailovsky',577,8,30]]){
    const path=OV_LINK_PATHS[origin+'.'+venue];
    assert.equal(path.line.length,n);
    assert.deepEqual(OV_FOOT[origin][venue],[m,t]);
    assert.deepEqual(structuredClone(ovSections([origin,venue])[0]),path.line);
  }
});
