import { describe, expect, it } from 'vitest';
import { deposit, wallRadius } from '../src/salt/deposit';
import { Bench, pose, salt, reaction, sodium, chlorine, type Focus } from '../src/salt/reaction';
import { chlor } from '../src/znat/chlor';
import { sol } from '../src/znat/sol';

describe('Рождение соли', () => {
  it('защитное стекло не даёт внести натрий, даже если тянуть сразу до конца', () => {
    const b = new Bench();
    for(const guard of [0,.1,.99]) {
      b.shield=guard;
      b.hold(); b.drag(8,false);
      expect(pose(b).z).toBeGreaterThan(.159);
      b.release(false,false);
      for (let i=0;i<100;i++) b.step(.04);
      expect([b.spoon,b.elapsed,pose(b).heat]).toEqual([0,0,0]);
    }
  });
  it('после полного хода стекла ложечка ждёт второго жеста', () => {
    const b=new Bench();
    b.drag(1.2,true); b.release(true,false);
    for(let i=0;i<240;i++) b.step(1/30);
    expect(b.phase).toBe('lower');
    expect(b.spoon).toBe(0);
  });
  it('обратный жест, повтор, два коротких нажатия', () => {
    const b=new Bench();
    b.drag(.4,true); b.drag(-.18,true); b.release(true,false);
    for (let i=0;i<30;i++) b.step(.03);
    expect(b.shield).toBe(0);
    b.release(true,true);
    for(let i=0;i<60;i++) b.step(1/60);
    expect(b.phase).toBe('lower');
    b.drag(.6,false); b.drag(-.2,false); b.release(false,false);
    for(let i=0;i<60;i++) b.step(1/60);
    expect(b.spoon).toBe(0);
    b.release(false,true);
    for(let i=0;i<120;i++) b.step(1/60);
    expect(b.phase).toBe('burn');
    expect(pose(b).heat).toBeGreaterThan(.9);
    for(let i=0;i<1000;i++) b.step(1/60);
    expect(b.phase).toBe('done');
    expect(pose(b).zoom).toBe(1);
  });
  it('электроны и продукт сохраняются, вспышка предшествует оседанию', () => {
    for(let n=0;n<=900;n++) {
      const r=salt.at(n/60);
      expect(r.metal+r.suspended+r.solid).toBeCloseTo(1);
      expect(r.gas+r.electrons/2).toBeCloseTo(1);
    }
    expect(salt.at(0).heat).toBe(0);
    expect(salt.at(.48).gas).toBeGreaterThan(.9);
    expect(salt.at(5).mist).toBeGreaterThan(.6);
    expect(salt.at(15)).toMatchObject({electrons:2,heat:0,mist:0,solid:1});
  });
  it('другая пара меняет цвет, скорость и название продукта без смены сцены', () => {
    const k={...sodium,sign:'K',shells:[2,8,8,1],emission:[.55,.26,1] as [number,number,number],activity:1.2};
    const br={...chlorine,sign:'Br',shells:[2,8,18,7],activity:.6};
    expect(reaction(k,chlorine).product).toBe('KCl');
    expect(reaction(k,chlorine).hue).not.toEqual(salt.hue);
    expect(reaction(sodium,br).equation).toBe('2Na + Br₂ = 2NaBr');
    expect(reaction(sodium,br).at(2).heat).not.toBe(salt.at(2).heat);
    expect(()=>reaction({...sodium,shells:[2,8,2]},chlorine)).toThrow();
  });
  it('три отклика формулы не меняют ни время, ни положение ложечки', () => {
    const b=new Bench(); b.shield=1; b.spoon=1; b.step(19);
    const before=pose(b);
    for (const focus of ['Na','Cl₂','NaCl'] as Focus[]) {
      const r=pose(b,focus,1);
      if (focus==='Na') expect(r.metal).toBe(1);
      if (focus==='Cl₂') expect(r.wave).toBe(1);
      if (focus==='NaCl') expect(r.glint).toBe(1);
      expect(pose(b,focus,0)).toEqual(before);
    }
  });
  it('каждый переход имеет источник, обе карточки показывают уравнение этой пары', () => {
    for(const card of [sol,chlor]) {
      expect(card.must.formula?.text).toBe(salt.equation);
      for (const n of card.near) {
        expect(card.sources[(n as typeof n & {src:string}).src]).toBeDefined();
        expect(card.more.some(ch => ch.to?.id===n.id)).toBe(true);
      }
    }
  });
});

it('налёт растёт от внутренней стенки, объёмы соседних кристаллов разделены', () => {
  const grains=deposit();
  expect(grains.length).toBeGreaterThan(900);
  grains.forEach((g,i)=>{
    expect(Math.hypot(g.contact.x,g.contact.y)).toBeCloseTo(wallRadius,8);
    for(let j=0;j<i;j++){
      const h=grains[j]!;
      if(g.box.center.distanceTo(h.box.center) < (g.side+h.side)*.87)
        expect(g.box.intersectsOBB(h.box)).toBe(false);
    }
  });
});
