import { describe, expect, it } from 'vitest';
import { elapsed, hatchGap, length, lineAt, load, recording, track, externalLaunch, screenStep } from '../src/gagarin-1961/time';
import { orbit, sunlight } from '../src/gagarin-1961/orbit';
import { cards, locationLabel, where } from '../src/gagarin-1961/journal';
import { D2R, dot, llToVec } from '../src/core/math';

describe('От бетона до пашни',()=>{
  it('preserves order across edits and ties both clocks to liftoff, insertion and braking',()=>{
    expect(length).toBe(240);
    for(let i=1;i<=2400;i++)expect(elapsed(i/10)).toBeGreaterThan(elapsed((i-1)/10));
    for(const [t,sec] of [[100,-840.3],[117,-152],[126,0],[132,12],[167,2895],[180,3844.2],
      [184,3888.2],[206,4860],[217,5220],[228,5520]])expect(elapsed(t)).toBeCloseTo(sec,5);
    expect(elapsed(228)-elapsed(217)).toBe(300);
  });
  it('closes the hatch twice and blows it away before ejection',()=>{
    expect([60,65,70,77,205,206].map(hatchGap)).toEqual([1,0,1,0,0,1]);
    expect(load(99)).toBeGreaterThan(.5);
    expect(load(105)).toBeLessThan(load(104));
    expect(load(115)).toBe(1);
    expect(load(116)).toBe(0);
    expect(load(200)).toBeCloseTo(1);
  });
  it('addresses every transmission, keeps the published order, and has no countdown',()=>{
    expect(recording.every(([a,b,p,who,words],j)=>a<b&&(!j||a>=recording[j-1][1])&&p>=438&&p<=453&&
      ['Заря 1','Кедр'].includes(who)&&!/^\d/.test(words))).toBe(true);
    expect(recording.filter(([,,p])=>p===446).map(l=>l[4])).toEqual([
      'Ключ на старт! Дается продувка.','Ключ поставлен на дренаж.',
      'Идут наддувы, отошла кабель-мачта, все нормально.','Дается зажигание...',
      'Предварительная ступень...','Промежуточная...','Главная...','Подъем!',
      'Поехали!..','Вибрация учащается, шум несколько нарастает...',
    ]);
    expect(lineAt(99.9)?.[4]).toBe('Подъем!');
    expect(lineAt(100)?.slice(-2)).toEqual(['Кедр','Поехали!..']);
    expect(lineAt(118)).toBeUndefined();
    expect(lineAt(167)?.[2]).toBe(453);
  });
  it('maintains longitude through the dateline and exposes the approximated sunrise error',()=>{
    expect(where(126)).toContain('Якутия');
    expect(locationLabel(126)).toContain('09:21');
    expect(track(126).lng).toBeCloseTo(orbit(0).lng,7);
    for(let t=117;t<180;t+=.1){
      const p=track(t);
      expect(Math.abs(p.lng)).toBeLessThanOrEqual(180);
      expect(p.km).toBeGreaterThanOrEqual(180);
      expect(p.km).toBeLessThan(328);
    }
    const distance=(t:number)=>{
      const s=elapsed(t),p=orbit(s);
      return (Math.asin(dot(sunlight(s),llToVec(p.lat,p.lng)))+p.dip)/D2R;
    };
    expect(distance(151)).toBeLessThan(-20);
    expect(Math.abs(distance(167))).toBeLessThan(2);
    expect(distance(170)).toBeGreaterThan(0);
  });
  it('keeps each optional stop attached to a publication',()=>{
    for(const [t,title,text,...sources] of cards){
      expect(t).toBeLessThan(length);
      expect(title.length).toBeGreaterThan(4);
      expect(text.length).toBeGreaterThan(100);
      expect(sources.length).toBeGreaterThan(0);
    }
  });
});

describe('Монтаж пуска и переход D-71',()=>{
  it('returns to the seat on the recorded words and keeps the observer optional',()=>{
    expect(externalLaunch(93.99,null)).toBe(false);
    expect(externalLaunch(94,null)).toBe(true);
    expect(externalLaunch(99.999,null)).toBe(true);
    expect(externalLaunch(100,null)).toBe(false);
    expect(lineAt(100)?.[4]).toBe('Поехали!..');
    expect(externalLaunch(96,false)).toBe(false);
    expect(externalLaunch(101,true)).toBe(true);
    expect(externalLaunch(105,true)).toBe(false);
    expect(elapsed(100)).toBeCloseTo(-840.3);
  });
  it('cannot skip the globe on a stall and uses real seconds for the descent',()=>{
    expect(screenStep(117.95,14,1)).toBe(.1);
    expect(screenStep(118,1.2,2)).toBe(.1);
    expect(screenStep(118,1.2,3)).toBe(1.2);
    expect(screenStep(119,11,4)).toBe(1.5);
    expect(screenStep(125,.016,0)).toBe(.016);
    expect(screenStep(126,1.9,4)).toBe(1.9);
    let t=118;
    for(let i=0;i<480;i++)t+=screenStep(t,1/60,0);
    expect(t).toBeCloseTo(126,8);
  });
});
