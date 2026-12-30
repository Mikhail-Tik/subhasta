import { describe, it, expect } from 'vitest';
import { sources } from '../src/field3d/courier/card';
import { textAt } from '../src/field3d/courier/message';
import { Guide } from '../src/field3d/courier/guide';
import { Journey } from '../src/field3d/courier/journey';
import { course } from '../src/field3d/courier/course';
import { town } from '../src/field3d/courier/way';

const guide=()=>new Guide(new Journey(course()));

describe('G-13 · the reins',()=>{
  it('can open the historical notes after delivery without getting the old prompt',()=>{
    const notes=sources.join(' ');
    expect(notes).toContain('Русские войска всё утро отходили назад');
    expect(notes).toContain('с. 269');
    expect(notes).toContain('донесение государю');
    expect(notes).not.toMatch(/Пакет у вас|У предмета X|Shift и колесо/);
  });
  it('rides the whole way unattended, on the same ticks at 30 and 60 Hz',()=>{
    const run=(hz:number)=>{
      const g=guide(),j=g.journey,r=j.ride;
      const water=new Set<string>();
      let last=0,stuck=false,reverse=false;
      for(let i=0;i<280*hz&&!g.ended;i++){
        g.advance(1/hz);
        water.add(r.water.state);
        if(r.blocked) stuck=true;
        if(g.progress<last)reverse=true;
        last=g.progress;
      }
      expect(stuck||reverse).toBe(false);
      expect([...water]).toEqual(['rest','dip','full','offer','return']);
      expect(r.water.served).toBe(true);
      expect(r.x).toBeGreaterThan(town-.05);
      expect(g.progress).toBe(100);
      expect(g.ending).toBeGreaterThanOrEqual(18);
      for(const id of ['prayer','bridge','push'] as const)expect(r.encounters.visits[id].count).toBe(1);
      const t=g.elapsed;
      g.advance(60);
      expect(g.elapsed).toBe(t);
      return [t,r.cycle,r.x,r.z,r.water.returned];
    };
    expect(run(30)).toEqual(run(60));
  },20000);
  it('allows a reader time to act on each picture, including the second mounting',()=>{
    const g=guide(),j=g.journey,r=j.ride;
    const seen:string[]=[];
    let last='',delay=0;
    for(let i=0;i<8400&&!g.ended;i++){
      g.advance(1/30);
      const {sign}=textAt(g,j.watch.line(r));
      if(sign!==last) {
        expect(delay).toBe(0);
        if(sign){seen.push(sign);delay=23}
        last=sign;
      }
      if(delay&&!--delay){g.down('KeyE');g.up('KeyE')}
    }
    expect(seen).toEqual(['В седло','От Бородина.','Спешиться','Зачерпнуть','Напоить','Вернуть','В седло','Передать пакет']);
    expect(r.water.served).toBe(true);
    expect(r.delivery).toBeGreaterThanOrEqual(18);
  });
  it('leaves three seconds to read each action even with no input and finishes the selected reply',()=>{
    const g=guide(),j=g.journey,w=j.ride.water;
    const prompts:string[]=[],woman=new Set<string>();
    let prompt='',since=0;
    for(let n=1;n<=8400&&!g.ended;n++){
      g.advance(1/30);
      const {sign,words}=textAt(g,j.watch.line(j.ride));
      if(w.returned>=0 && g.atWater && words)woman.add(words);
      if(sign===prompt)continue;
      if(prompt){
        expect(n-since,prompt).toBeGreaterThanOrEqual(90);
        prompts.push(prompt);
      }
      prompt=sign; since=n;
    }
    expect(g.ended).toBe(true);
    expect(prompts).toEqual(['В седло','От Бородина.','Спешиться','Зачерпнуть','Напоить','Вернуть','В седло','Передать пакет']);
    expect([...woman]).toEqual(['«К вечеру уйду. В лес, к своим.»']);
    // If the rider returned the bucket just before the waiting threshold,
    // the first line must not turn into a different one in mid-sentence.
    w.here=true;w.arrived=10;w.returned=35;
    j.ride.elapsed=36.5;
    const first=w.line(j.ride,true);
    expect(first).toContain('Ведро');
    j.ride.elapsed=39;
    expect(w.line(j.ride,true)).toBe(first);
  });
  it('releases once on E, ignores a second press and confirms after contact',()=>{
    const run=(presses:number)=>{
      const g=guide(),j=g.journey;
      while(!g.offering&&!g.ended&&g.elapsed<260)g.advance(.1);
      const prompt=()=>textAt(g,j.watch.line(j.ride));
      expect(prompt().sign).toBe('Передать пакет');
      const at=g.ending;
      for(let i=0;i<presses;i++){
        g.down('KeyE');g.up('KeyE');
        expect(g.ending).toBe(at);
        expect(prompt().sign).toBe('');
      }
      let waited=0;
      while(g.ending<4.92&&waited<240){
        expect(prompt().words).not.toContain('Пакет передан');
        waited++;g.advance(1/30);
      }
      expect(prompt().words).toContain('Пакет передан');
      expect(g.ending).toBeGreaterThanOrEqual(4.92);
      g.advance(20);
      expect(g.ended).toBe(true);
      expect(prompt().words).toBe('«…я взял намерение отступить…» · Богданович, т. 2, 1859, с. 230');
      expect(sources.join(' ')).toContain('О победе в донесении нет ни слова');
      return waited;
    };
    const one=run(1);
    expect(run(2)).toBe(one);
    expect(run(0)).toBeGreaterThan(one+30);
  },20000);
  it('treats arrows and WASD alike, lets go of the gaze and honours Shift',()=>{
    const race=(a:string,b:string,hurry=false)=>{
      const g=guide();
      g.down('KeyE');g.advance(14);
      g.down(a);g.advance(.3);g.up(a);
      g.down(b);g.advance(.4);g.up(b);
      if(hurry)g.down('ShiftLeft');
      g.wheel(-180,53);g.advance(.6);
      expect(g.journey.look).toBeGreaterThan(.7);
      g.advance(6);
      const r=g.journey.ride;
      return [r.x,r.z,r.yaw,g.journey.look];
    };
    const arrows=race('ArrowDown','ArrowRight');
    expect(arrows).toEqual(race('KeyS','KeyD'));
    expect(race('KeyS','KeyD',true)[0]).toBeGreaterThan(arrows[0]);
  });
  it('a mistaken turn onto the hill does not trap the rider at the telescope',()=>{
    const g=guide(),r=g.journey.ride;
    let seen=false;
    g.down('KeyD');
    for(let i=0;i<1800&&r.x<211;i++) {
      if(r.x>108)g.up('KeyD');
      g.advance(.08);
      if(g.journey.watch.source&&r.x<140&&!r.speed)seen=true;
    }
    expect(seen).toBe(true);
    expect(r.x).toBeGreaterThan(200);
  });
});
