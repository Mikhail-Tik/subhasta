import { describe, expect, it } from 'vitest';
import { course } from '../src/field3d/courier/course';
import { Guide } from '../src/field3d/courier/guide';
import { Journey } from '../src/field3d/courier/journey';
import { eyePixels } from '../src/field3d/courier/lens';
import { textAt } from '../src/field3d/courier/message';
import { Watch, verticalField } from '../src/field3d/courier/watch';

function rideToHill(touch=false) {
  const j=new Journey(course()),g=new Guide(j),r=j.ride;
  const advanceUntil=(done:()=>boolean,seconds:number)=>{
    for(let n=0;n<seconds*30&&!done();n++) g.advance(1/30);
    expect(done()).toBe(true);
  };
  const sign=()=>textAt(g,j.watch.line(r));
  if(touch)g.touched(false);else g.act();
  advanceUntil(()=>g.hillTurn,40);
  expect(sign().words).toContain('труб');
  if(touch)g.rein(-1);else g.down('ArrowRight');
  advanceUntil(()=>g.ahead,5);
  if(touch)g.loose();else g.up('ArrowRight');
  advanceUntil(()=>sign().sign==='Взять',35);
  return {g,j,r,sign,advanceUntil,w:j.watch};
}

describe('Подзорная труба на пригорке',()=>{
  it('даёт целый круг на обоих экранах, без увеличения бюджета изображения',()=>{
    for(const [w,h] of [[390,844],[844,390],[1280,720],[1920,1080],[620,620]]) {
      const degrees=verticalField(12,w/h);
      const angle=Math.tan(degrees*Math.PI/360)*Math.min(1,w/h);
      expect(angle).toBeCloseTo(Math.tan(12*Math.PI/360),8);
      const side=eyePixels(w,h);
      expect(side).toBeGreaterThanOrEqual(Math.min(w,h));
      expect(side*side).toBeLessThanOrEqual(w*h);
    }
  });

  it('не путает увеличение и резкость при разведении пальцев, колесе и Shift',()=>{
    const w=new Watch(), original=w.focus, field=w.field;
    w.pinch(1.6);
    expect(w.focus).toBe(original);
    expect(w.field).toBeLessThan(field);
    w.pinch(1/1.6);
    expect(w.field).toBeCloseTo(field,8);
    w.zoom(-230,true);
    const narrow=w.field;
    expect(narrow).toBeLessThan(field);
    w.zoom(162);
    expect(w.focus).toBeGreaterThan(original);
    expect(w.field).toBe(narrow);
    w.centre();
    expect(w.focus).toBe(original);
    expect(w.field).toBe(field);
  });

  it('взгляд откликается по углу одного пикселя, независимо от размера и увеличения',()=>{
    const w=new Watch();
    w.observing=true;
    const before=w.yaw;
    w.pan(24,0,390);
    const wide=before-w.yaw;
    w.centre();w.pan(48,0,780);
    expect(before-w.yaw).toBeCloseTo(wide,8);
    w.centre();w.pinch(1.5);w.pan(48,0,780);
    expect(before-w.yaw).toBeCloseTo(wide/1.5,8);
  });

  it('не возвращает трубу во время работы и дожидается руки перед отъездом',()=>{
    const {g,r,w,j,sign,advanceUntil}=rideToHill();
    expect(j.look).toBeLessThan(-.4);
    const stop=r.x;
    g.act();g.advance(.95);
    expect(sign().sign).toBe('Смотреть');
    g.act();g.advance(1);
    expect(w.iris).toBe(1);
    g.down('ArrowLeft');g.advance(.8);g.up('ArrowLeft');
    expect(w.yaw).toBeGreaterThan(1.2);
    for(let i=0;i<3;i++) {g.advance(10);g.wheel(0,-5)}
    expect(w.holding&&w.observing).toBe(true);
    expect(r.x).toBe(stop);
    g.down('Space');g.up('Space');g.advance(.8);
    expect(w.iris).toBe(0);
    expect(w.holding).toBe(true);
    g.down('Space');g.up('Space');g.advance(.8);
    expect(w.iris).toBe(1);
    g.act();g.advance(.6);
    expect(w.lift).toBeGreaterThan(0);
    expect(r.x).toBe(stop);
    advanceUntil(()=>r.speed>1,2);
    expect(w.lift).toBe(0);
    expect(g.leavingHill).toBe(true);
  });

  it('поднимает трубу даже при быстром повторном касании и уезжает при бездействии',()=>{
    const {g,w,r,advanceUntil}=rideToHill(true);
    g.touched(false);g.advance(.12);
    g.touched(false);g.advance(.28);
    expect(w.lift).toBeGreaterThan(0);
    expect(w.iris).toBe(0);
    g.advance(1);
    expect(w.iris).toBe(1);
    advanceUntil(()=>r.speed>1,22);
    expect(w.holding).toBe(false);
    expect(w.iris).toBe(0);
  });
});
