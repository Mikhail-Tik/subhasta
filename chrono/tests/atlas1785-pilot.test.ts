import { describe, expect, it } from 'vitest'
import { action, initial, tick, touch, waiting, point } from '../src/atlas1785/msta/journey'
import { launch, steer, type Pilot } from '../src/atlas1785/msta/pilot'
import {
  cols, rows, height, side, downstream, divide, trail, xOf, yOf, cell,
} from '../src/atlas1785/msta/water'

type State=ReturnType<typeof initial>
const dt=1/60
// Independent clearance measurements in scene units. Check the entire interval
// during which the boat overlaps the rocks, not only the bow's crossing.
const small=[[48,-2],[79,2]]
const large=[[57,5],[119,-6],[189,7]]
function limit(label:string,x:number,lo:number,hi:number) {
  if(!(x>=lo-1e-9&&x<=hi+1e-9))throw Error(`${label}: ${x} outside [${lo}, ${hi}]`)
}
function hull(p:Pilot) {
  limit('banks',p.x,-13,13)
  limit('oar',p.oar,-1,1)
  limit('turn',p.turn,-1,1)
  limit('heel',p.heel,-Math.PI/2,Math.PI/2)
  for(const [z,x] of p.big?large:small){
    if(z-p.z>=-1&&z-p.z<=14)
      limit('rock at '+z,Math.abs(p.x-x),0,p.big?4.2:7.3)
  }
  if(p.big&&248-p.z>=-1&&248-p.z<=14){
    limit('branch',Math.abs(p.fork),1,1)
    limit('island',Math.abs(p.x-7*p.fork),0,3.25)
  }
}
function safe(s:State){
  hull(s.p)
  // Five units of deceleration at the landing, plus the last integration step.
  limit('reach',s.p.z,0,s.p.big?291.1:s.stage===1?93:98.1)
  limit('sluice',s.lift,0,1)
  limit('wave',s.wave,0,1)
  limit('stage',s.stage,1,7)
  if(s.stage===3||s.stage===4){
    limit('map x',s.x,xOf(0),xOf(height.length-1))
    limit('map y',s.y,yOf(0),yOf(height.length-1))
  }
}

// Reach each stop through play, preserving all objects as they really were there.
function journey(){
  const s=initial(),stops:State[]=[structuredClone(s)]
  for(let i=0;i<60*360&&s.stage!==7;i++){
    tick(s,dt,0,0,i>=45*60)
    if(i<45*60&&s.stage>2)throw Error('left landing before idle timeout')
    safe(s)
    if(s.stage!==stops[stops.length-1].stage)stops.push(structuredClone(s))
  }
  expect(stops.map(stop=>stop.stage)).toEqual([1,2,3,4,5,6,7])
  return stops
}

describe('GEO-3 · Мста',()=>{
  it.each([30,50,60,90])('отделяет последствия выбора от прежних ошибок при %i Гц',hz=>{
    const s=initial()
    s.p=launch(true);s.stage=6
    for(let i=0;i<120*hz&&!waiting(s);i++)tick(s,1/hz,0,0)
    expect(waiting(s)).toBe(true)
    expect(s.p.wet).toBeGreaterThan(0)
    for(const [x,extra] of [[359,0],[921,2]]){
      const run=structuredClone(s)
      touch(run,x,343)
      for(let i=0;i<40*hz&&run.stage===6;i++)tick(run,1/hz,0,0)
      expect(run.stage).toBe(7)
      expect(run.p.wet).toBe(s.p.wet+extra)
    }
  })
  it('распознаёт саму реку и её название, включая верхнюю излучину Волги',()=>{
    const s=initial();s.stage=3
    for(const [x,y,k] of [[512,187,1],[189,458,1],[433,324,2],[477,376,2],[772,326,3],[855,353,3]]){
      touch(s,x,y)
      expect(s.route).toBe(k)
    }
  })
  it('весло откликается сразу, нагруженная барка поворачивает позже',()=>{
    for(const sign of [-1,1]){
      const p=launch()
      steer(p,sign,dt)
      expect(sign*p.oar).toBeGreaterThan(sign*p.turn)
      expect(sign*p.turn).toBeGreaterThan(0)
      expect(Math.abs(p.x)).toBeLessThan(.001)
      for(let i=1;i<60;i++)steer(p,sign,dt)
      expect(p.x*sign).toBeGreaterThan(.1)
      const x=p.x
      steer(p,-sign,dt)
      expect(sign*(p.x-x)).toBeGreaterThan(0)
      for(let i=0;i<120;i++)steer(p,-sign,dt)
      expect(p.v*sign).toBeLessThan(0)
    }
  })

  it('нос и корма минуют камни при упоре в любой берег и перекладке весла',()=>{
    const forks=new Set<number>()
    for(const big of [false,true])for(const target of [-1,1,0,2,-2]){
      const p=launch(big),finish=big?291:93
      for(let frame=0;p.z<finish&&frame<60*120;frame++){
        const want=Math.abs(target)<=1?target:Math.sign(target)*(frame%360<180?1:-1)
        const z=p.z
        steer(p,want,dt)
        if(p.z<=z&&p.z<finish)throw Error('stuck at '+p.z)
        hull(p)
        if(big&&p.z>234&&p.z<249)forks.add(p.fork)
      }
      expect(p.z).toBeGreaterThanOrEqual(finish)
    }
    expect(forks).toEqual(new Set([-1,1]))
  })

  it('даёт подождать на развилке, выбрать любой рукав и увидеть цену быстрого пути',()=>{
    const s=journey()[5]
    for(let i=0;i<60*120&&!waiting(s);i++){
      const {x,z,v,turn}=s.p
      const aim=z<58?5:z<120?-6:7
      const dx=Math.min(1,Math.max(-1,.54*(aim-x)-.41*v-.4*turn))
      tick(s,dt,dx,0)
      safe(s)
    }
    expect(waiting(s)).toBe(true)
    const z=s.p.z
    for(let i=0;i<60*20;i++)tick(s,dt,0,0)
    expect(s.p.z).toBe(z)
    const outcomes=[-1,1].map(dir=>{
      const run=structuredClone(s)
      touch(run,640+dir*160,320)
      for(let i=0;i<60*40&&run.stage!==7;i++){
        const {x,v,turn}=run.p
        const dx=Math.min(1,Math.max(-1,.54*(dir*7-x)-.41*v-.4*turn))
        tick(run,dt,dx,0)
        safe(run)
      }
      expect(run.stage).toBe(7)
      expect(run.p.fork).toBe(dir)
      return run.p
    })
    expect(outcomes[0].wet).toBe(0)
    expect(outcomes[1].wet).toBeGreaterThan(0)
    expect(outcomes[1].t).toBeLessThan(outcomes[0].t)
  })

  it('проходит весь путь после долгого бездействия и не сбрасывает конец',()=>{
    const finish=journey()[6],saved=structuredClone(finish)
    action(finish)
    expect(finish).toEqual(saved)
  })

  it('из каждой остановки выдерживает крайнее отклонение по восьми направлениям',()=>{
    const stops=journey()
    for(const start of stops)for(const dx of [-1,0,1])for(const dy of [-1,0,1]){
      if(!dx&&!dy)continue
      const s=structuredClone(start)
      const sailing=s.stage===1||s.stage===6
      const neutral=structuredClone(start)
      for(let i=0;i<60*(sailing?90:8);i++){
        tick(s,dt,dx,dy)
        safe(s)
        if(!sailing){
          tick(neutral,dt,0,0)
          // Even while the hull coasts to the landing, the camera follows
          // the same course as at rest. Only the map or sluice may move.
          const p=s.p,q=neutral.p
          if(p.x!==q.x||p.z!==q.z||p.turn!==q.turn||p.v!==q.v||p.heel!==q.heel)
            throw Error('camera displaced at stop '+s.stage)
        }
      }
      if(!sailing)expect(s.stage).toBe(start.stage)
    }
  })

  it('при опускании затвора уровень падает, повторный подъём даёт воду',()=>{
    const s=journey()[4]
    touch(s,640,0)
    expect(s.lift).toBe(1)
    for(let i=0;i<60*3;i++)tick(s,dt,0,0)
    const halfway=s.wave
    expect(halfway).toBeGreaterThan(0)
    touch(s,640,720)
    expect(s.lift).toBe(0)
    for(let i=0;i<60*2;i++)tick(s,dt,0,0)
    expect(s.wave).toBeLessThan(halfway)
    action(s)
    expect(s.stage).toBe(5)
    for(let i=0;i<60*8;i++)tick(s,dt,0,0)
    expect(s.wave).toBe(1)
    action(s)
    expect(s.stage).toBe(6)
  })

  it('держит границы при промахах, рывках за край холста и повторных нажатиях',()=>{
    for(const start of journey())for(const x of [-1e5,-1,0,640,1279,1280,1e5])for(const y of [-1e5,-1,0,360,719,720,1e5]){
      const s=structuredClone(start)
      const dx=Math.sign(x-640),dy=Math.sign(y-360)
      if(s.stage===3||s.stage===4){
        point(s,x,y)
        safe(s)
      }
      touch(s,x,y)
      safe(s)
      for(let i=0;i<24;i++){
        if(i===12)touch(s,1280-x,720-y)
        if(i%8===0)action(s)
        tick(s,dt,i<12?dx:-dx,i<12?dy:-dy)
        safe(s)
      }
    }
  })
})

describe('Волочёк · сток воды',()=>{
  it('не называет границу до двух стоков и собственного касания гребня',()=>{
    const s=initial();s.stage=4
    const i=divide[0]
    touch(s,xOf(i),yOf(i))
    expect(s.found).toBe(false)
    touch(s,side[i]===1?1010:270,323)
    expect(s.seen).toBe(3)
    expect(s.found).toBe(false)
    touch(s,xOf(i),yOf(i))
    expect(s.found).toBe(true)
  })
  it('за пределами плана перемещает руку, но не выливает воду',()=>{
    const s=initial();s.stage=4
    for(const [x,y] of [[-9,212],[345,-50],[1561,155],[425,777]])touch(s,x,y)
    expect(s.pours).toHaveLength(0)
    expect(s.seen).toBe(0)
  })
  it('пробел даёт каплю там же, где касание',()=>{
    const s=initial();s.stage=4
    point(s,449,308)
    const tap=structuredClone(s)
    touch(tap,449,308);action(s)
    expect(s).toEqual(tap)
    expect(s.pours[0].i).toBe(cell(449,308))
  })
  it('после найденной границы можно лить ещё и повторять попытку',()=>{
    const s=initial();s.stage=4
    for(const x of [345,922])touch(s,x,312)
    touch(s,xOf(divide[5]),yOf(divide[5]))
    const before=structuredClone(s)
    touch(s,515,418)
    expect(s.stage).toBe(4)
    expect(s.found).toBe(true)
    expect(before.pours).toHaveLength(3)
    expect(s.pours).toHaveLength(4)
    action(before)
    expect(before.stage).toBe(5)
  })
  it('новый выбор склона после автопоказа не заменяется следующим автоматическим действием',()=>{
    const s=initial();s.stage=4
    for(let i=0;i<180;i++)tick(s,dt,0,0,true)
    expect(s.pours).toHaveLength(1)
    touch(s,325,350)
    for(let i=0;i<1000;i++)tick(s,dt,0,0,false)
    expect(s.pours.map(d=>side[d.i])).toEqual([1,1])
    expect(s.found).toBe(false)
    expect(s.stage).toBe(4)
  })
  function neighbours(i:number){
    const list:number[]=[]
    const x=i%cols,y=Math.floor(i/cols)
    for(let u=Math.max(x-1,0);u<=Math.min(x+1,cols-1);u++)
      for(let v=Math.max(y-1,0);v<=Math.min(y+1,rows-1);v++)
        if(u!==x||v!==y)list.push(u+v*cols)
    return list
  }
  it('из каждой клетки даёт путь без петель и подъёма до открытого края',()=>{
    // Independent spill levels by repeated relaxation. A depression must
    // fill to its lowest outlet before it can drain.
    const level=height.map((h,i)=>i%cols===0||i%cols===cols-1?h:Infinity)
    const near=height.map((_,i)=>neighbours(i))
    for(let pass=0;pass<height.length;pass++){
      let changed=false
      for(const i of height.keys()){
        const spill=Math.max(height[i],Math.min(...near[i].map(n=>level[n])))
        if(spill<level[i]){level[i]=spill;changed=true}
      }
      if(!changed)break
    }
    const exits=new Set<number>()
    for(const i of height.keys()){
      // Detect a cycle before calling trail(), which follows links to the exit.
      const path:number[]=[]
      let k=i
      while(k>=0&&path.length<height.length){
        path.push(k)
        const next=downstream[k]
        if(next>=0&&(!near[k].includes(next)||level[next]>level[k]||side[k]!==side[next]))
          throw Error('invalid downstream step '+k+' → '+next)
        k=next
      }
      if(k!==-1)throw Error('cycle from '+i)
      const edge=path[path.length-1]%cols
      if(!Number.isFinite(level[i])||edge!==(side[i]===1?0:cols-1))
        throw Error('wrong outlet from '+i)
      exits.add(side[i])
      expect(trail(i)).toEqual(path)
    }
    expect(exits).toEqual(new Set([1,2]))
  })

  it('показывает границу ровно там, где соседние капли расходятся',()=>{
    const boundary=height.map((_,i)=>i).filter(i=>neighbours(i).some(k=>side[i]!==side[k]))
    expect(new Set(divide)).toEqual(new Set(boundary))
    expect(boundary.length).toBeGreaterThan(0)
    const i=boundary[0],j=neighbours(i).find(k=>side[i]!==side[k])!
    const s=journey()[3]
    for(const k of [i,j]){
      expect(cell(xOf(k),yOf(k))).toBe(k)
      touch(s,xOf(k),yOf(k))
    }
    expect(s.seen).toBe(3)
    expect(s.found).toBe(false)
    touch(s,xOf(i),yOf(i))
    expect(s.found).toBe(true)
    action(s)
    expect(s.stage).toBe(5)
  })
})
