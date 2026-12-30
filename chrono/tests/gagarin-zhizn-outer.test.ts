import {describe,expect,it} from 'vitest';
import {release} from '../src/gagarin-zhizn/flight';
import {separation} from '../src/gagarin-zhizn/separation';
import {OrbitControls,circuit,passagePad} from '../src/gagarin-zhizn/outer';
import {clearance,position} from '../src/gagarin-zhizn/freedom';

describe('E-6 · за стеклом',()=>{
  it('раздельные тела появляются в момент из отчёта',()=>{
    expect(separation(release-.01).detached).toBe(false);
    const q=separation(release);
    expect(q.detached).toBe(true);
    expect(q.along).toBeCloseTo(-4.63,4);
    expect(q.radial).toBeCloseTo(0,4);
    expect(separation(release+1).distance-q.distance).toBeCloseTo(.5,3);
  });
  it('нулевой импульс даёт только начальный зазор и малую разницу длины дуги',()=>{
    for(let s=0;s<=4000;s+=20){
      const q=separation(release+s,0);
      expect(q.distance).toBeGreaterThan(4.62);
      expect(q.distance).toBeLessThan(4.75);
    }
    expect(separation(release+930).radial).toBeLessThan(0);
  });
  it('проходит только через проём, не через стенку',()=>{
    for(let i=0;i<=1200;i++){
      const t=i/30,{eye,out}=circuit(t);
      if(eye?.free&&t<3.96)expect(clearance(position(eye))).toBeGreaterThan(0);
      if(eye&&t>=3.96){
        const p=position(eye);
        const d=p.distanceTo(p.clone().set(438,42,-998).normalize().multiplyScalar(p.length()));
        expect(d).toBeLessThan(19);
      }
      if(out)expect(out.distance).toBeGreaterThan(1.15);
    }
  });
  it('до старта проходит только через проём, возвращается от конуса до сопел',()=>{
    for(let j=0;j<30;j++){
      const q=position(passagePad(j/30).eye!);
      const axis=q.clone().set(438,42,-998).normalize();
      expect(q.distanceTo(axis.multiplyScalar(q.length()))).toBeLessThan(19);
    }
    const c=new OrbitControls();
    c.begin(true);
    for(let j=0;j<150;j++)c.advance(1/30,true);
    expect(c.place.turn).toBe(1);
    expect(c.place.cut).toBe(1);
    expect(c.place.height).toBeGreaterThan(31);
    c.cut();c.lift(-2.8);
    for(let j=0;j<90;j++)c.advance(1/30,true);
    expect(c.place.height).toBe(-2.8);
    expect(c.place.cut).toBe(0);
    expect(c.busy).toBe(false);
  });
  it('после пяти длинных кадров возвращает непрозрачную оболочку',()=>{
    const c=new OrbitControls();
    c.begin(true,false);
    for(const target of [1,0]){
      c.cut();
      for(let i=0;i<5&&c.busy;i++)c.advance(.2,true);
      expect(c.place.cut).toBe(target);
    }
  });
  it('по команде отходит от стекла, сохраняя верх',()=>{
    const c=new OrbitControls();
    c.begin(false);
    for(let j=0;j<200;j++)c.advance(1/30,j>5);
    expect(c.view?.out?.turn).toBe(1);
    c.pane();
    for(let j=0;j<100;j++)c.advance(.05,true);
    expect(c.place.distance).toBeCloseTo(1.47);
    c.drag(3,7);
    for(let j=0;j<100;j++)c.advance(.05,true);
    expect(c.place.zoom).toBe(0);
    expect(c.place.distance).toBeGreaterThan(4);
    expect(c.place.height).toBeLessThan(Math.PI/2);
    c.reset();expect(c.view).toBeUndefined();
  });
});
