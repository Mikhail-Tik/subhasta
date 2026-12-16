'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),path=require('node:path');
const {OV_EVENTS,OV_EVENT_QUESTIONS,ovVisitOptions}=require('./check_onview');
const row=id=>OV_EVENTS.find(e=>e.id===id);
function evidence(name){
  const raw=fs.readFileSync(path.join(__dirname,'../audit/on-view/evidence/'+name+'.csv'),'utf8').trimEnd();
  const [names,...lines]=raw.split(/\r?\n/);
  const keys=names.split(',');
  return lines.map(line=>{
    const values=Array.from((line+',').matchAll(/("(?:[^"]|"")*"|[^",]*),/g),
      m=>m[1].startsWith('"')?m[1].slice(1,-1).replaceAll('""','"'):m[1]);
    assert.equal(values.length,keys.length);
    return Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
  });
}
test('winter studio and theatre sessions carry a sourced question, stage and local date',()=>{
  const records=evidence('winter-studios');
  const ids=new Set(),slots=new Set();
  for(const r of records){
    ids.add(r.id);
    const e=row(r.id);
    assert.deepEqual([e.venueId,e.checked,e.title[0],e.from,e.to,e.url],[r.venueId,r.checked,r.title,r.periodStart,r.periodEnd,r.url]);
    assert.match(r.sha256,/^[0-9a-f]{64}$/);
    assert(r.excerpt&&r.context);
    assert.equal((e.startUrls?.[r.date]||e.url).split('#')[0],r.source);
    const q=OV_EVENT_QUESTIONS.filter(q=>q.events[0]===e.id);
    assert.equal(q.length,1);
    assert.equal(q[0].question[0],r.question);
    assert.equal(q[0].choices[q[0].correct][0],r.answer);
    if(!r.date){
      assert(e.category==='exhibition'&&!e.starts&&!e.workIds.length&&r.type==='city-programme');continue;
    }
    assert(e.starts[r.date].includes(r.time)&&r.excerpt.includes(r.time));
    assert(ovVisitOptions(e.venueId,r.date).some(x=>x.id===e.id));
    const key=[r.id,r.date,r.time].join('|');
    assert(!slots.has(key));slots.add(key);
    if(r.venueId==='msk-mhat-chekhov'){
      assert.match(r.context,/^option=(12-2026|0[12]-2027)$/);
      assert.match(r.excerpt,/(Основная|Малая|Новая) сцена ∙/);
      assert.match(r.targetInSource,/^https:\/\/mxat\.ru\/repertuar\/show\//);
    }
  }
  assert.equal(ids.size,35);
  assert.equal(slots.size,57);
  assert.equal([...ids].flatMap(id=>Object.values(row(id).starts||{}).flat()).length,slots.size);
});
test('parallel events and alternative dates keep their different organiser documents',()=>{
  for(const key of ['msk-letov-mediation','msk-letov-chumakova','spb-yul']){
    const e=row(key);
    assert(e.fullRecordsByDay&&e.sessionDates.length===2);
    assert.equal(new Set(Object.values(e.startUrls)).size,2);
    assert(e.sessionDates.every(d=>e.starts[d].length===1));
    assert(!e.finishes);
  }
  const tours=ovVisitOptions('msk-voznesensky','2026-12-15').filter(e=>e.id.startsWith('msk-letov-'));
  assert(tours.some(e=>e.id==='msk-letov-chumakova')&&tours.some(e=>e.id==='msk-letov-mediation'));
  assert(!ovVisitOptions('msk-voznesensky','2026-12-16').some(e=>e.id==='msk-letov-chumakova'));
  assert(row('msk-letov-chumakova').startUrls['2026-12-15'].endsWith('-10/'));
  assert(row('msk-letov-mediation').startUrls['2026-12-22'].endsWith('-6/'));
  assert.match(row('spb-yul').description[1][1],/sold out/);
  const lounge=row('spb-colab-lounge');
  assert.equal(lounge.finishes['2026-12-15']['15:00'].at,'19:00');
  assert.equal(lounge.finishes['2026-12-19']['11:00'].at,'19:00');
  assert(!ovVisitOptions(lounge.venueId,'2026-12-16').some(e=>e.id===lounge.id));
  assert.deepEqual(row('msk-mhat-gorbunok').starts['2027-01-24'],['13:00','18:00']);
  assert.deepEqual(row('msk-zotov-animation').sessionDates,['2026-12-20','2026-12-26']);
  assert.match(row('msk-zotov-animation').access[1],/Sign language/);
  assert.match(row('spb-manege-sign-theatre').access[1],/Russian Sign Language/);
});
test('the city exhibition table gives a building and end date, never an inferred object loan',()=>{
  const records=evidence('hermitage-general-staff');
  assert.equal(records.length,4);
  for(const r of records){
    const e=row(r.id);
    assert.equal(e.venueId,'spb-hermitage-general-staff');
    assert(!e.workIds.length&&!e.bySchedule&&!e.starts);
    assert.deepEqual([e.from,e.to,e.url],[r.periodStart,r.periodEnd,r.url]);
    assert.match(r.source,/^https:\/\/spbcult\.ru\//);
    assert.match(r.sha256,/^[0-9a-f]{64}$/);
    assert.match(r.context,/Главный штаб/);
    assert(!r.context.includes('дата окончания не указана'));
    const q=OV_EVENT_QUESTIONS.find(q=>q.events[0]===e.id);
    assert.deepEqual([q.question[0],q.choices[q.correct][0]],[r.question,r.answer]);
  }
  assert.equal(row('spb-hermitage-fans').venueId,'spb-hermitage-winter-palace');
  assert.equal(row('spb-hermitage-light').venueId,'spb-hermitage-winter-palace');
  assert.equal(row('spb-hermitage-baroque-rome').venueId,'spb-hermitage-winter-palace');
});
