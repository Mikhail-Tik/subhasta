import { describe, expect, it } from 'vitest';
import { EARTH_KM as R } from '../src/core/math';
import { at, destinations, dropTime, fall, GM, launch, moonDrop, speeds, TOP } from '../src/newton/physics';

describe('PHY-1 · вдоль горизонта, 100 км, без воздуха и вращения', () => {
  const table = [
    [3, 467, 'Север Франции'], [5, 934, 'Под Бордо'], [7, 2238, 'Марокко'],
    [7.5, 3713, 'Сахара'], [7.8, 11700, 'Южная Атлантика'],
  ] as const;
  it.each(table)('%s км/с → %s км · %s', (v, km, place) => {
    const f = launch(v);
    expect(destinations[speeds.indexOf(v)]).toBe(place);
    expect(f.result).toBe('land');
    const precision = v === 7.8 ? 100 : 1;
    expect(Math.round(f.range! / precision) * precision).toBe(km);
    // Independent conic solution: r = p / (1 + (p/r₀ − 1) cos θ).
    const p = (TOP * v) ** 2 / GM;
    expect(f.range).toBeCloseTo(R * Math.acos((p / R - 1) / (p / TOP - 1)), 5);
    const end = at(f, 1);
    expect(Math.hypot(end.x, end.y)).toBeCloseTo(R, 6);
    expect(f.path.slice(0, -1).every(q => Math.hypot(q.x, q.y) > R)).toBe(true);
  });
  it('7,85 · с севера через 86 минут', () => {
    const f = launch(7.85), end = at(f, 1);
    expect(f.result).toBe('orbit');
    expect(f.range).toBeNull();
    expect(Math.round(f.duration / 60)).toBe(86);
    expect(Math.min(...f.path.map(q => Math.hypot(q.x, q.y)))).toBeGreaterThan(R + 99.99);
    expect(at(f, .99).y).toBeLessThan(0);
    expect(end.x).toBeCloseTo(TOP, 5);
    expect(end.y).toBeCloseTo(0, 5);
  });
  it('11,2 · положительная энергия на всём пути', () => {
    const f = launch(11.2);
    expect(f.result).toBe('escape');
    expect(f.path.every(q => (q.vx ** 2 + q.vy ** 2) / 2 > GM / Math.hypot(q.x, q.y))).toBe(true);
  });
  it('яблоко за секунду и прогиб орбиты Луны за минуту', () => {
    expect(fall(1)).toBeCloseTo(4.9, 1);
    expect(moonDrop(60)).toBeCloseTo(4.9, 1);
    expect(moonDrop(1) * 1000).toBeCloseTo(1.36, 2);
    expect(fall(dropTime)).toBeCloseTo(3.96, 6);
    expect(dropTime).toBeLessThan(1);
  });
});

import { circle, day, geo, height, lunarDays, lunarRadius, pair, sag, trial, twoTime, weaker } from '../src/newton/motion';

describe('PHY-2 · один закон, несколько высот',()=>{
  it.each([[0,100,7.848,86.34],[1,400,7.673,92.414],[2,35793.17,3.075,1436.068]])(
    'ступень %s · независимая сверка через угловую скорость', (i,h,v,t)=>{
      const x=circle(height(i)),omega=Math.sqrt(GM/(R+h)**3);
      expect(height(i)).toBeCloseTo(h,2);
      expect(x.speed).toBeCloseTo(v,3);
      expect(x.period/60).toBeCloseTo(t,2);
      expect(x.gravity).toBeCloseTo(omega**2*(R+h)*1000,5);
      expect(x.speed*x.period).toBeCloseTo(2*Math.PI*x.radius,7);
      expect(x.escape*x.escape/2-GM/x.radius).toBeCloseTo(0,9);
    });
  it('высота над экватором и расстояние до Луны различаются началом отсчёта',()=>{
    expect(circle(geo).period).toBeCloseTo(day,7);
    expect(circle(height(3)).radius).toBe(lunarRadius);
    expect(lunarDays).toBeCloseTo(27.3,1);
    expect(circle(height(3)).period/86400).toBeCloseTo(27.452,3);
    for(let i=0;i<300;i++){
      const first=circle(height(i/100)),next=circle(height((i+1)/100));
      expect(next.period).toBeGreaterThan(first.period);expect(next.speed).toBeLessThan(first.speed);
    }
  });
  it('при нуле копия идёт по касательной, при измеренной тяжести остаётся на круге',()=>{
    const orbit=circle(400),t=240,a=2*Math.PI*t/orbit.period;
    expect(orbit.gravity).toBeCloseTo(8.7,1);
    expect(orbit.percent).toBeCloseTo(89,0);
    const on=trial(orbit.percent,t),off=trial(0,t);
    expect(off.x).toBe(orbit.radius);expect(off.y).toBeCloseTo(t*orbit.speed,7);
    expect(on.x).toBeCloseTo(orbit.radius*Math.cos(a),3);
    expect(on.y).toBeCloseTo(orbit.radius*Math.sin(a),3);
    expect(off.x-on.x).toBeCloseTo(sag(400,t),3);
  });
  it('при разных бросках первая встреча с землёй на одном кадре',()=>{
    for(const v of [0,1,3,5,8]){
      const frame=Math.ceil(twoTime*30);
      expect(pair((frame-1)/30,v).down).toBeGreaterThan(0);
      expect(pair(frame/30,v).down).toBe(0);
      expect(pair(frame/30,v).forward).toBeCloseTo(v*twoTime,9);
    }
    expect(weaker(9,6400)).toBe(12800);
  });
});

import { questions, moments } from '../src/newton/questions';
describe('Вкладка «Что я вижу»',()=>{
  it('подсказка учитывает стадию опыта',()=>{
    for(const lines of Object.values(moments)){
      expect(lines.length).toBeGreaterThanOrEqual(3);
      expect(lines.length).toBeLessThanOrEqual(5);
      expect(lines.every(line=>line.trim().length>0)).toBe(true);
    }
  });
  const a=TOP/(2-7.85**2*TOP/GM);
  const conic=(3*TOP)**2/GM;
  const expected:Record<keyof typeof questions,number>={
    garden:180*.08/(9*Math.PI),compare:4.903325,
    ground:384400e6*.5*(2*Math.PI/(27.32*86400))**2,
    hands:5*.6,rise:100*(R/TOP)**2,
    hill:R*Math.acos((conic/R-1)/(conic/TOP-1)),
    pass:2*Math.PI*Math.sqrt(a**3/GM)/60,
    ladder:TOP*Math.sqrt(GM/TOP**3),
    station:100*R**2/6771**2,cabin:2*Math.PI*6771/7.673/60,
    tangent:6771*(1-Math.cos(240*Math.sqrt(GM/6771**3))),
    sync:Math.cbrt(GM/(2*Math.PI/day)**2)-R,moon:27.322*24,page:6400*2,
  };
  it.each(Object.keys(questions) as (keyof typeof questions)[])('%s · есть опыт и вычисляемый ответ',id=>{
    const q=questions[id];
    expect(q.answer()).toBeCloseTo(expected[id],q.digits);
    for(const s of [q.mistake,q.source,q.why,q.question,q.lesson,q.exam])expect(s.trim()).toBeTruthy();
    expect(q.lines.length).toBeGreaterThanOrEqual(3);
    expect(q.lines.length).toBeLessThanOrEqual(5);
  });
});
