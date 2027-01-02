import { describe, expect, it } from 'vitest'
import { river, MAX, MIN, STEP, type River } from '../src/lotok/flow'
import { DX, NX } from '../src/lotok/relief'

const sum=(xs:Float64Array)=>xs.reduce((s,v)=>s+v,0)
const sand=(r:River)=>sum(r.sand)+sum(r.load)
function run(r:River,seconds:number){
  for(let i=0;i<Math.round(seconds/STEP);i++)r.step()
}
const mean=(r:River)=>sum(r.water.map((h,k)=>h*r.speed[k]))/sum(r.water)
const bank=(field:Float64Array)=>sum(field.filter((_,k)=>{
  const x=k%NX,y=Math.floor(k/NX)
  return x>=56&&x<=68&&y>=41&&y<=43
}))

describe('Река на столе',()=>{
  it('тридцать секунд с подъёмом, бороздой, камнем и опусканием сохраняют песок и воду',()=>{
    const r=river(), total=sand(r), water=sum(r.water)*DX*DX
    function check(){
      expect(sand(r)).toBeCloseTo(total,9)
      expect(sum(r.cut)-sum(r.laid)).toBeCloseTo(sum(r.load),10)
      expect(sum(r.water)*DX*DX+r.drained).toBeCloseTo(water+14e-6*r.time,11)
      for(const a of [r.sand,r.water,r.load])expect(Math.min(...a)).toBeGreaterThanOrEqual(0)
    }
    run(r,4)
    const low=mean(r)
    expect(sum(r.cut)*DX*DX*1e6).toBeLessThan(.01) // ml, including initial settling
    check()
    r.fall=.035
    run(r,4)
    const mid=mean(r), haze=sum(r.load)
    expect(mid).toBeGreaterThan(low)
    expect(haze).toBeGreaterThan(0)
    check()
    r.fall=MAX
    run(r,7)
    expect(mean(r)).toBeGreaterThan(mid)
    expect(sum(r.load)).toBeGreaterThan(haze)
    expect(sum(r.laid.filter((_,k)=>k%NX>120))).toBeGreaterThan(.25)
    const crossing=38*NX+61
    expect(r.water[crossing]).toBeLessThan(.0001)
    for(let i=0;i<36;i++)r.dig(.195+i*.007,.57)
    check()
    run(r,4)
    expect(r.water[crossing]).toBeGreaterThan(.001)
    expect(bank(r.cut)).toBeLessThan(.0001)
    r.place(.38,.57)
    run(r,5)
    expect(bank(r.cut)).toBeGreaterThan(.001)
    const mobile=sum(r.load)
    check()
    r.fall=MIN
    run(r,6)
    expect(r.time).toBeCloseTo(30)
    expect(sum(r.load)).toBeLessThan(mobile*.1)
    expect(mean(r)).toBeLessThan(low)
    check()
  },25000)
  it('палец у любого угла возвращает песок в лоток',()=>{
    const r=river(), initial=sand(r)
    for(const x of [0,1])for(const y of [0,1])r.dig(x,y)
    expect(sand(r)).toBeCloseTo(initial,10)
  })
})
