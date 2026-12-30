import {describe,it,expect} from 'vitest'
import {initial,action,point,tick,touch,comparing,lastIncident,profile,hits,type Night} from '../src/atlas1785/msta/nightJourney'
import {launchHull,helm,field,grades,coach,chezy,stones,lengths,bank,shortSide,gradeAt,split} from '../src/atlas1785/msta/flow'
import {closest,xOf,yOf,side} from '../src/atlas1785/msta/water'

function run(s:Night,t:number,auto=false){
 for(let i=0;i<60*t;i++)tick(s,1/60,0,0,auto)
}
describe('Ночной рейс по Мсте',()=>{
 it('руки идут раньше носа, корпус продолжает поворот после отпускания',()=>{
   const p=launchHull(0,12)
   helm(p,-1,1/60)
   expect(p.oar).toBeLessThan(-.1)
   expect(Math.abs(p.turn)).toBeLessThan(Math.abs(p.oar))
   expect(Math.abs(p.effort)).toBeLessThan(Math.abs(p.turn))
   for(let i=0;i<68;i++)helm(p,-1,1/60)
   const {x}=p
   for(let i=0;i<24;i++)helm(p,0,1/60)
   expect(p.x).toBeLessThan(x-.3)
 })
 it('скорость по Шези и уклон двух скатов с одним перепадом',()=>{
   expect(chezy(11,2.08)/chezy(5.5,2.08)).toBeCloseTo(Math.sqrt(2),9)
   expect(chezy(6.25,2)).toBeGreaterThan(chezy(6.25,1.4))
   const p=launchHull(1,1)
   expect(field(p,48,0).slope).toBeCloseTo(6.25)
   for(const side of [-1,1]){
     const n=side===shortSide(p)?20:40
     let drop=0
     for(let j=0;j<n;j++)drop+=gradeAt(p,split(p)+j+.5-n/2,side)/1000
     expect(drop).toBeCloseTo(.22,9)
   }
 })
 it('в первый порог можно войти и сухим, и с ударом, и сняться с мели',()=>{
   const p=launchHull(0,1),q=launchHull(0,1)
   let pole=false,hit=false
   for(let i=0;i<60*150&&p.z<lengths[0];i++){
      helm(p,-1,1/60);pole||=p.ground;hit||=p.loss>0
   }
   for(let i=0;i<60*60&&q.z<lengths[0];i++)helm(q,coach(q),1/60)
   expect([pole,hit,p.z>=lengths[0],p.wet>0,q.wet]).toEqual([true,true,true,true,0])
 })
 it('показывает сторону касания и различает удар носом и бортом',()=>{
   for(const side of [-1,0,1]){
     const p=launchHull(2,7)
     p.z=split(p)-(side?6:14.95)
     p.x=side*4.19
     helm(p,0,1/60)
     expect(p.struckSide).toBe(side)
     expect(p.strike).toBeGreaterThan(1.5)
     expect(p.wet).toBe(1)
     helm(p,0,1/60)
     expect(p.wet).toBe(1)
   }
 })
 it('при захлёсте последнего мешка число мокрых не выходит за размер груза',()=>{
   for(const wet of [7,8,9]){
     const p=launchHull(1,1,wet)
     p.z=split(p)-10.01;p.x=7.4*shortSide(p)
     helm(p,0,1/60)
     expect(p.rough).toBe(2)
     expect(p.wet).toBe(9)
     expect(p.strike).toBe(0)
   }
 })
 it('весь корпус с любым рулём проходит по воде и не протыкает камни',()=>{
   let overlap=-Infinity,overbank=-Infinity,snap=0
   for(const leg of [0,1,2])for(const seed of [1,2,3,4])for(const mode of [0,1,2,3,4,5]){
     const p=launchHull(leg,seed),obstacles=stones(p)
     for(let n=0;n<10800&&p.z<lengths[leg];n++){
       const x=p.x,z=p.z
       helm(p,[coach(p),-1,1,0,Math.sin(.83*p.t),Math.cos(.5*p.t)][mode],1/60)
       snap=Math.max(snap,Math.hypot(p.x-x,p.z-z))
       for(const a of [0,11])overbank=Math.max(overbank,Math.abs(p.x+p.yaw*a)+2.05-bank(p.z+a))
       for(const b of obstacles){
         const dx=b.x-p.x,dz=b.z-p.z
         const a=Math.min(11,Math.max(0,(dx*p.yaw+dz)/(1+p.yaw*p.yaw)))
         overlap=Math.max(overlap,b.r+2.05-Math.hypot(dx-p.yaw*a,dz-a))
       }
     }
     expect(p.z).toBeGreaterThanOrEqual(lengths[leg])
     if(!mode)expect(p.wet).toBe(0)
   }
   expect(overlap).toBeLessThan(1e-5)
   expect(overbank).toBeLessThan(0)
   expect(snap).toBeLessThan(.28)
 })
 it('весло необходимо на первой гряде, на всех трёх участках остаётся сухой ход',()=>{
   let grazed=0
   for(let seed=1;seed<=120;seed++){
     const loose=launchHull(0,seed)
     while(loose.z<grades[0][0]+6&&loose.t<90)helm(loose,0,1/60)
     if(loose.loss)grazed++
     for(const leg of [0,1,2]){
       const p=launchHull(leg,seed)
       while(p.z<lengths[leg]&&p.t<150)helm(p,coach(p),1/60)
       expect(p.z).toBeGreaterThanOrEqual(lengths[leg])
       expect(p.wet).toBe(0)
     }
   }
   expect(grazed).toBeGreaterThan(60)
 })
 it('ошибка на гравюре сносит груз, курс можно исправить рукой',()=>{
   const s=initial();s.stage=2;action(s)
   touch(s,922,484);run(s,1);expect(s.along).toBeLessThan(-80)
   touch(s,570,501);run(s,2);touch(s,506,328);run(s,1)
   expect(s.route).toBe(2);action(s);expect(s.stage).toBe(4)
 })
 it('кувшин плавно догоняет резкий жест, наклон и уход за край занимают несколько кадров',()=>{
   const s=initial();s.stage=4;s.pouring=true
   touch(s,388,310)
   expect(s.cupX).toBe(524);expect(s.tilt).toBe(0)
   run(s,1/60)
   expect(s.cupX).toBeGreaterThan(490);expect(s.tilt).toBeLessThan(.1)
   run(s,.7)
   expect(s.cupX).toBeCloseTo(388,1);expect(s.tilt).toBeGreaterThan(.99)
   touch(s,1030,310,false);run(s,.3)
   s.pouring=false;run(s,1/60)
   expect(s.away).toBeLessThan(.04);expect(s.away).toBeGreaterThan(0)
   run(s,.8);expect(s.away).toBe(1)
 })
 it('название появляется после проведённой черты между ручьями',()=>{
   const s=initial();s.stage=4
   touch(s,400,220);run(s,.2);touch(s,875,410)
   expect(s.seen).toBe(3)
   for(const y of [200,267,390]){
     expect(s.found).toBe(false)
     const k=closest(705,y)
     touch(s,xOf(k),yOf(k));run(s,.17)
   }
   expect(s.found).toBe(true)
 })
 it('долгая струя не стирает первый склон, один жест не превращается из полива в черчение',()=>{
   const s=initial();s.stage=4;s.pouring=true
   touch(s,400,220)
   for(let j=0;j<56;j++){
     run(s,.15)
     touch(s,861+j,418,false)
   }
   expect(s.seen).toBe(3)
   expect(new Set(s.pours.map(v=>side[v.i])).size).toBe(2)
   touch(s,700,219,false)
   expect(s.tracing).toHaveLength(0)
   s.pouring=false;run(s,.21);s.pouring=true
   const pours=s.pours.slice()
   for(const y of [180,260,365,429,488]){
     const k=closest(705,y)
     touch(s,xOf(k),yOf(k),y===180);run(s,.18)
   }
   expect(s.found).toBe(true)
   expect(s.pours).toEqual(pours)
 })
 it('малое открытие не поднимает барку, щит отстаёт, ручей идёт волной',()=>{
   const s=initial();s.stage=5
   touch(s,640,425);expect(s.lift).toBe(0)
   run(s,18);expect(s.wave).toBeLessThan(.22)
   touch(s,640,280);run(s,10);expect(s.wave).toBeGreaterThan(.88)
   touch(s,640,460);run(s,6);expect(s.wave).toBeLessThan(.1)
 })
 it('метку можно перенести даже после третьей, после старта вода не встаёт на развилке',()=>{
   const s=initial();s.stage=5;s.wave=1;action(s)
   const h=profile(s.p)
   expect(h.every((a,i)=>!i||a>=h[i-1])).toBe(true)
   for(const x of [204,632,902])touch(s,x,299)
   expect(hits(s)).toBe(2);touch(s,205,205);touch(s,398,291,false)
   expect(hits(s)).toBe(3)
   action(s);run(s,90)
   expect(s.stage).toBe(7)
   expect(s.marks.length).toBe(0)
   point(s,1644,-340)
   expect(s.x).toBeLessThanOrEqual(1093)
 })
 it('сравнение появляется только после выхода из обоих рукавов, перед новым прогнозом снова скрыто',()=>{
   for(const leg of [1,2]){
     const p=launchHull(leg,5)
     for(const z of [0,split(p)-12,split(p),split(p)+20]){
       p.z=z;expect(comparing(p)).toBe(false)
     }
     p.z=split(p)+24
     expect(comparing(p)).toBe(true)
     expect(lengths[leg]-p.z).toBeGreaterThan(15)
   }
   const s=initial()
   s.stage=6;s.p=launchHull(1,1);s.p.z=lengths[1]
   tick(s,1/60,0,0)
   expect(s.stage).toBe(7)
   expect(s.planning).toBe(true)
   expect(comparing(s.p)).toBe(false)
 })
 it('возврат перед решением и оба исхода развилки воспроизводятся из одного состояния',()=>{
   for(const seed of [1,2]){
     const p=launchHull(2,seed)
     while(p.z<split(p)-38&&p.t<70)helm(p,coach(p),1/60)
     const a=structuredClone(p),b=structuredClone(p)
     for(const [i,h] of [a,b].entries()){
       const goal=(i===0?-1:1)*shortSide(h)*7.2
       while(h.z<lengths[2]&&h.t<140)helm(h,(goal-h.x-h.v*1.15-h.yaw*4.5)*.27,1/60)
     }
     expect(b.wet-a.wet).toBe(2)
   }
 })
 it('в паузе видны только случившиеся потери, возврат даёт пять секунд для манёвра',()=>{
   const s=initial(4),past=[structuredClone(s)]
   expect(lastIncident(past)).toBeNull()
   for(let i=0;i<300&&!s.p.wet;i++){
     for(let j=0;j<6;j++)tick(s,1/60,-.57,0)
     past.push(structuredClone(s))
   }
   const e=lastIncident(past)!
   expect(e.cause).toMatch(/удара/)
   expect(e.time-past[e.start].time).toBeCloseTo(5,0)
   expect(past[e.start].p.wet).toBe(0)
   expect(lastIncident(past.slice(0,e.start+1))).toBeNull()
 })
 it('автопоказ доходит сам, а без него выбор остаётся за человеком',()=>{
   for(let seed=1;seed<=6;seed++){
     const s=initial(seed)
     const unattended=initial(seed)
     run(unattended,38);expect(unattended.stage).toBe(2)
     run(unattended,200,true);expect(unattended.p.wet).toBe(unattended.results[0].wet)
     run(s,200,true)
     expect(s.stage).toBe(8);expect(s.p.wet).toBe(0)
     expect(s.results.map(v=>v.atFork)).toEqual([false,true,true])
     expect(s.results.map(v=>v.matched)).toEqual([0,grades[1].length,grades[2].length])
   }
 })
})
