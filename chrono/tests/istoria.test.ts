import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {year,block,blocks,cases,syllabus,item,instrument,search,topic,isNumber,chains} from '../src/istoria/year';
import {activities,labs,documents} from '../src/istoria/routes';
import {beginAgain,clean,empty,step,shuffle,read} from '../src/istoria/record';
import {variants,paper} from '../src/istoria/school';
import {money} from '../src/istoria/practical';
import {esc} from '../src/istoria/ui';

describe('8 класс · ФРП по истории 2025 года, с. 163–166',()=>{
 it('один сюжет и три действия на каждый час 34 + 68',()=>{
  const keys=Array.from({length:102},(_,i)=>i+1);
  expect(year.map(y=>y.n)).toEqual(keys);
  expect(cases.map(c=>c.n)).toEqual(keys);
  expect(cases.filter(c=>topic(c.n)==='История России')).toHaveLength(68);
  expect(cases.filter(c=>topic(c.n)==='Всеобщая история')).toHaveLength(34);
  expect(new Set(cases.map(c=>c.title)).size).toBe(102);
  expect(new Set(cases.map(c=>c.intro)).size).toBe(102);
  expect(new Set(cases.map(c=>c.moves.map(m=>m[1]).join(' '))).size).toBe(102);
  expect(cases.flatMap(c=>c.moves)).toHaveLength(306);
  expect(blocks.flatMap(b=>cases.filter(c=>block(c.n)===b))).toEqual(cases);
  expect(syllabus(94).title).toMatch(/Недаром/);
  expect(syllabus(95).title).toBe(syllabus(94).title);
  expect(syllabus(98).title).toMatch(/декабрист/);
 });
 it('все задания разрешимы, есть объяснения и источник, переходы разрешаются',()=>{
  for(const c of cases){
   expect(syllabus(c.n).page).toBeGreaterThanOrEqual(163);
   expect(syllabus(c.n).page).toBeLessThanOrEqual(166);
   expect(instrument[c.exhibit].scenes.length).toBe(4);
   for(const text of [c.intro,c.task,c.hint,c.end,c.discuss,c.ref,...c.moves.map(x=>x[2])])expect(text.trim().length,c.title).toBeGreaterThan(10);
   for(const i of [0,1])expect(new Set(c.moves.map(m=>m[i])).size,c.title).toBe(3);
   expect(c.moves).toHaveLength(3);
   if(c.link){expect(item(c.link),c.title).toBeDefined();expect(c.link).not.toBe(c.n);expect(c.bridge?.length,c.title).toBeGreaterThan(6)}
  }
  for(const chain of chains)for(const n of chain.steps)expect(item(n)).toBeDefined();
 });
 it('все источники и мастерские достижимы из своих уроков',()=>{
  for(const [id,l] of Object.entries(labs))expect(activities(l.n).map(e=>e.url)).toContain('work/'+id+'/'+l.n);
  for(const n of Object.keys(documents))expect(activities(+n).map(e=>e.url)).toContain('source/'+n);
  for(const n of [94,95])expect(activities(n).map(e=>e.url)).toContain('gonets');
  for(const n of [23,24,94,95,96])expect(activities(n).map(e=>e.url)).toContain('atlas/'+n);
  expect(item(95)?.ref).toContain('Богданович');
  expect(item(95)?.moves[2][2]).toMatch(/Богданович.+№ 70.+Для проверки.+сам номер газеты/);
 });
 it('каталог различает номер и дату, игнорирует регистр и ё',()=>{
  for(const c of cases)expect(search(cases,String(c.n)).map(a=>a.n)).toEqual([c.n]);
  expect(search(cases,'Петр')).toEqual(search(cases,'пЁтр'));
  expect(search(cases,'1812 Бородино').map(c=>c.n)).toContain(94);
  expect(search(cases,'0')).toHaveLength(0);
  for(const v of [-1,0,3.2,NaN,Infinity,103])expect(isNumber(v)).toBe(false);
 });
 it('рабочий лист без ключа, отдельный ключ указывает именно печатный порядок',()=>{
  for(const c of cases){
   const list=paper(c,false),key=paper(c,true),order=variants(c);
   expect(order).not.toEqual([0,1,2]);
   expect([...order].sort()).toEqual([0,1,2]);
   expect(list).toContain('Рабочий лист');
   expect(list).not.toContain('Ключ к рабочему листу');
   expect(list).not.toContain(esc(c.end));
   expect(key).toContain(esc(c.end));
   expect(list).toContain(esc(c.discuss));
   c.moves.forEach(([clue,answer,why],i)=>{
    const letter='АБВ'[order.indexOf(i)];
    expect(list).toContain('<b>'+letter+'.</b> '+esc(answer));
    expect(key).toContain('<b>'+(i+1)+letter+'. '+esc(clue));
    expect(key).toContain(esc(why));
   });
  }
 });
});
describe('Тетрадь и моделирование',()=>{
 it('ошибка не продвигает, повтор сохраняет факт прохождения и лучший результат',()=>{
  const m=empty();
  for(const v of [NaN,4,-1,.1])expect(step(m,v)).toBe(false);
  expect(m).toEqual(empty());
  expect(step(m,2)).toBe(false);expect(m.misses).toBe(1);
  for(const i of [0,1,2])expect(step(m,i)).toBe(true);
  expect(m.done).toBe(true);expect(m.first).toBe(false);expect(step(m,2)).toBe(false);
  const next=beginAgain(m);
  expect(next.done).toBe(true);expect(next.step).toBe(0);expect(next.round).toBe(1);
  for(const i of [0,1,2])expect(step(next,i)).toBe(true);
  expect(next.first).toBe(true);
  const other=beginAgain(next);expect(other.first).toBe(true);
  const hinted=empty();hinted.helped=true;
  for(const n of [0,1,2])step(hinted,n);
  expect(hinted.first).toBe(false);
  for(let n=1;n<=102;n++)for(let i=0;i<3;i++)expect(shuffle(n,i).sort()).toEqual([0,1,2]);
 });
 it('записи шести документов и всех практикумов переживают перезагрузку',()=>{
  const b=clean();b.tasks[94]=empty();step(b.tasks[94],0);b.last=94;b.road=b.map=true;b.project=['<script>'];
  b.labs=[...Object.keys(labs),...Object.keys(documents).map(n=>'doc-'+n),'time'];b.recalled=[10,100];
  expect(read(JSON.stringify(b))).toEqual(b);
  expect(esc(b.project[0])).toBe('&lt;script&gt;');
 });
 it('чужая или повреждённая запись не подставляет код в страницу',()=>{
  for(const raw of ['{','null','[]','42',null])expect(read(raw)).toEqual(clean());
  const b=read(JSON.stringify({tasks:{invalid:{},'0':{},'103':{},'99':{done:1,step:-1}},labs:['<br>','doc-99'],project:[6,'ок','я'.repeat(99999)],last:9999}));
  expect(b.tasks).toEqual({99:empty()});expect(b.labs).toHaveLength(0);expect(b.last).toBe(0);
  expect(b.project.map(p=>p.length)).toEqual([0,2,650]);
 });
 it('в лавке полсу нельзя округлить, для трёх кошельков разные покупки',()=>{
  expect(money(40,3)).toBe(-3.5);expect(money(40,3,true)).toBe(-.5);
  for(const [pay,q] of [[40,2],[45,3],[60,4]]){
   expect(money(pay,q)).toBeGreaterThanOrEqual(0);
   expect(money(pay,q+1)).toBeLessThan(0);
  }
 });
 it('история не требует регистрации и не отправляет записи',()=>{
  for(const name of ['index','record','school','play','practical']){
   const src=readFileSync('src/istoria/'+name+'.ts','utf8');
   expect(src).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|\.submit\(/);
  }
 });
});

import { tickets,forLesson } from '../src/istoria/editor';
import { seminar } from '../src/istoria/data/seminar';
import { flight } from '../src/istoria/team';
describe('Музейные подписи, семинары и классы',()=>{
 it('52 отдельных проверки, у каждой три варианта, достижимая тема и обоснование',()=>{
  expect(tickets).toHaveLength(52);
  expect(new Set(tickets.map(t=>t.id)).size).toBe(tickets.length);
  for(const t of tickets){
   expect(item(t.n)).toBeDefined();
   expect(new Set(t.versions).size).toBe(3);
   expect(t.why.length).toBeGreaterThan(25);
   expect(t.ref.length).toBeGreaterThan(18);
   expect(forLesson(t.n)).toContain(t);
   expect(activities(t.n).map(a=>a.url)).toContain('edit/'+t.id);
  }
  const b=clean();b.labels=tickets.map(t=>t.id);b.portrait=['Александр I'];
  expect(read(JSON.stringify(b))).toEqual(b);
  expect(read('{"labels":["desk-0","<b>"]}').labels).toEqual([]);
 });
 it('углубление доступно через основной поиск, везде есть помощь для учителя',()=>{
  expect(Object.keys(seminar)).toHaveLength(32);
  for(const [k,v] of Object.entries(seminar)){
   expect(item(+k)).toBeDefined();
   expect(v.ask.length).toBeGreaterThan(30);
   expect(v.guide.length).toBeGreaterThan(30);
   expect(v.ref.length).toBeGreaterThan(16);
  }
  expect(search(cases,'Версаль').length).toBeGreaterThan(0);
  expect(search(cases,'Шесть вёрст').map(c=>c.n)).toContain(95);
 });
 it('в игре по уроку проверяются все три решения, в игре по разделу темы различаются',()=>{
  for(const n of [1,38,95,102]){
   const play=flight(n,'lesson',52);
   expect(play.map(t=>t.move)).toEqual([0,1,2]);
   expect(play.every(t=>t.s.n===n)).toBe(true);
  }
  for(let i=0;i<blocks.length;i++){
   const {from,to}=blocks[i];
   const plan=flight(95,'chapter-'+i,101);
   expect(new Set(plan.map(t=>t.s.n)).size).toBe(6);
   expect(plan.every(t=>t.s.n>=from&&t.s.n<=to&&t.order.includes(t.move))).toBe(true);
  }
  for(let i=0;i<chains.length;i++)expect(flight(95,'path-'+i,43).map(t=>t.s.n)).toEqual(chains[i].steps);
 });
});

import {reconcile} from '../src/istoria/record';
describe('Общее устройство',()=>{
 it('два окна изменяют разные задачи, поля и достижения',()=>{
  const local=clean(),remote=clean();
  local.tasks[18]=empty();step(local.tasks[18],0);
  remote.tasks[94]=empty();step(remote.tasks[94],0);
  local.labels=['world-1'];remote.labels=['russia-1'];
  local.labs=['bread'];remote.labs=['doc-18'];remote.map=true;local.road=true;
  remote.project[0]='Херсон';local.project[3]='План порта';
  const both=reconcile(clean(),local,remote);
  expect(both.project).toEqual(['Херсон','','','План порта','']);
  expect(both.tasks[18].step).toBe(1);expect(both.tasks[94].step).toBe(1);
  expect(both.labs).toHaveLength(2);expect(both.labels).toHaveLength(2);expect(both.road&&both.map).toBe(true);
 });
 it('сброс важнее устаревшего сохранения',()=>{
  const remote=clean(),stale=clean();remote.revision=1;
  stale.project=['текст'];stale.portrait=['черновик'];stale.last=12;stale.road=true;
  expect(reconcile(clean(),stale,remote)).toEqual(remote);
 });
 it('простое открытие не стирает результат второй вкладки',()=>{
  const remote=clean(),local=clean();
  remote.tasks[12]={...empty(),step:3,done:true,first:true};
  local.tasks[12]=empty();
  expect(reconcile(clean(),local,remote).tasks[12]).toEqual(remote.tasks[12]);
 });
});
