import { expect,it,describe } from 'vitest';
import { stops,closing,trail,project,point,nextOpen,sources,replay } from '../src/istoria/atlas/campaign';
import { fit,screen,xy,overlap,hitTest,placeLabel,lines,type Rect } from '../src/istoria/atlas/cartography';

describe('Лист похода 1812 года',()=>{
  it('по одной доступной цели на каждом участке и отдельная помощь для любой ошибки',()=>{
    expect(stops.map(s=>s.to)).toEqual(['smo','bor','moz','tar','mal','moz','stu']);
    for(const step of stops){
      expect(new Set(step.options.map(([k])=>k))).toHaveLength(3);
      expect(step.options.filter(([,why])=>!why)).toEqual([[step.to,'']]);
      expect(step.date).toMatch(/\(.*\)/);
    }
    for(const entry of [...stops,closing]){
      expect(entry.sources.length).toBeGreaterThan(1);
      for(const k of entry.sources)expect(sources[k][1]).toMatch(/^https:\/\//);
    }
  });
  it('путь от точки до точки появляется после действия, при перемотке не видны будущие события',()=>{
    expect(trail).toHaveLength(stops.length*2+1);
    stops.forEach((s,i)=>{
      expect(trail[2*i+1].some(g=>g.via.includes(s.to))).toBe(true);
      expect(lines(i,true).length).toBeGreaterThan(lines(i,false).length);
      expect(lines(i,true).slice(-trail[2*i+1].length)).toEqual(trail[2*i+1]);
    });
    expect(lines(0,false).some(g=>g.via.includes('mos'))).toBe(false);
    expect(lines(7,false).at(-1)?.via).toContain('kov');
  });
  it('долгота растёт вправо, широта вверх, Смоленск восточнее Витебска, Студянка севернее Борисова',()=>{
    expect(project([20,60])).toEqual([0,0]);
    expect(xy('smo')[0]).toBeGreaterThan(xy('vit')[0]);
    expect(xy('stu')[1]).toBeLessThan(xy('brs')[1]);
    expect(xy('moz')[0]).toBeGreaterThan(xy('bor')[0]);
    expect(xy('mal')[0]).toBeLessThan(xy('tar')[0]);
    expect(xy('mal')[1]).toBeGreaterThan(xy('tar')[1]);
    expect(project(point('kov'))).toEqual(xy('kov'));
  });
  it('можно восстановить путь после просмотра итога и закрыть пропущенный участок',()=>{
    const solved=new Set([0,1,3,4,6]);
    expect(nextOpen(1,solved)).toBe(2);
    expect(nextOpen(2,solved)).toBe(5);
    expect(nextOpen(6,solved)).toBe(7);
    expect(nextOpen(-1,solved)).toBe(2);
    solved.add(2);solved.add(5);
    expect(nextOpen(-1,solved)).toBe(stops.length);
  });
  it('при нажатии в тесной группе приоритет у подписи, затем у ближайшего знака',()=>{
    const m=[{name:'bor',box:[12,60,72,85],pin:[50,40]},{name:'moz',box:[61,8,131,34],pin:[62,40]}] as const;
    const marks=m.map(x=>({...x,box:[...x.box] as Rect}));
    expect(hitTest(marks,61,40)).toBe('moz');
    expect(hitTest(marks,52,40)).toBe('bor');
    expect(hitTest(marks,61,28)).toBe('moz');
    expect(hitTest(marks,0,0)).toBeUndefined();
    const label=placeLabel(320,200,61,60,70,21,marks.map(m=>m.box),true)!;
    for(const mark of marks)expect(overlap(label,mark.box)).toBe(0);
  });
  it('поход по месяцам доходит до конца, не пропуская линий на карте',()=>{
    const milestones=replay.map(([phase])=>Number(phase));
    expect(milestones.at(-1)).toBe(trail.length-1);
    expect(milestones).toEqual([...new Set(milestones)].sort((a,b)=>a-b));
    trail.forEach((columns,i)=>{
      if(!milestones.includes(i))expect(columns).toHaveLength(0);
    });
  });
  it.each([[300,260],[358,304],[510,228],[775,520],[1500,820]])('все цели в исходном кадре %i × %i',(w,h)=>{
    stops.forEach((s,i)=>{
      const cam=fit(i,false,w,h);
      for(const key of [...s.options.map(([k])=>k),s.from,...s.frame]){
        const [x,y]=screen(cam,w,h,xy(key));
        expect(x).toBeGreaterThan(20);
        expect(x).toBeLessThan(w-20);
        expect(y).toBeGreaterThan(20);
        expect(y).toBeLessThan(h-20);
      }
    });
  });
});
