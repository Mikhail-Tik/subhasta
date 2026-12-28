// Run from chrono, node >= 22.18. Include fractional anchors in addition to
// every whole physical second. No inferred re-entry trajectory in this part.
import { writeFileSync } from 'node:fs';
import { brake, clock, events, flight, ms, release } from '../src/gagarin-zhizn/flight.ts';
const out=[['T c','Москва','участок','км','км/с отн. Земли','g','угол тяги °','кН','кабина °C','с.ш. °','в.д. °','основание величин','событие','документ / страница']];
const times=new Set(Array.from({length:Math.floor(ms(10,55))+1},(_,j)=>j));
for(const [t] of events)times.add(t);
for(const t of [...times].sort((a,b)=>a-b)){
  const [,what,src]=events.find(x=>x[0]===t)??[];
  const p=t<=brake?flight(t):null;
  const extra=t===ms(10,42)?7:t===ms(10,53)?0:null;
  const kind=t<0?'Р0':t<release?'Р1':t<=brake?'Р2':extra!==null?'Д ≈':'';
  out.push([+t.toFixed(2),clock(t),p?.stage,p?.h.toFixed(2)??extra,p?.speed.toFixed(3),p?.g.toFixed(2),
    p?.pitch?.toFixed(1),t<0?null:p?.force.toFixed(2),p?.temp?.toFixed(2),p?.lat.toFixed(3),p?.lng.toFixed(3),
    kind+(kind.startsWith('Р')?' · см. istochniki.md':''),what,src]);
}
writeFileSync('briefs/gagarin-zhizn/po-sekundam.csv','\ufeff'+out.map(line=>line.join(';')).join('\n')+'\n');
