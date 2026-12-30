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
    kind+({'Р0':' · № 113 с. 439–446','Р1':' · № 108 с. 429–430, № 109 с. 431–432, Уэйд',
      'Р2':' · № 163 с. 110, № 308 с. 728'}[kind]??''),what,src]);
}
writeFileSync('briefs/gagarin-zhizn/po-sekundam.csv','\ufeff'+out.map(line=>line.join(';')).join('\n')+'\n');

// One additional table in presentation seconds. No time copied out of the
// TypeScript edit list. Both tables use the same clocks as the simulator.
const {createServer}=await import('vite');
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null,ws:false},optimizeDeps:{noDiscovery:true}});
try{
  const {frame,length}=await server.ssrLoadModule('/src/gagarin-zhizn/route.ts');
  const shots=[['Путь с','Москва','T с','км','км/с','g','° тяги','кН','кабина °C','с.ш. °','в.д. °','участок','основание расчёта','кто говорит','источник реплики']];
  for(let s=0;s<=length;s++){
    const p=frame(s),from=p.t<0?'Р0 · № 113 с. 439–446':p.t<release?'Р1 · № 108 с. 429–430, № 109 с. 431–432':'Р2 · № 163 с. 110, № 308 с. 728';
    shots.push([s,clock(p.t),p.t.toFixed(2),p.h.toFixed(2),p.speed.toFixed(3),p.g.toFixed(2),p.pitch?.toFixed(1),
      p.t<0?null:p.force.toFixed(2),p.temp?.toFixed(2),p.lat.toFixed(3),p.lng.toFixed(3),p.stage,from,p.words?.[3],
      p.words?'№ 113 с. '+p.words[2]:null]);
  }
  writeFileSync('briefs/gagarin-zhizn/po-ekranu.csv','\ufeff'+shots.map(line=>line.join(';')).join('\n')+'\n');
}finally{await server.close();}
