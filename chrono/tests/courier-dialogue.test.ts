import {describe,expect,it} from 'vitest';
import {Guide} from '../src/field3d/courier/guide';
import {Journey} from '../src/field3d/courier/journey';
import {course} from '../src/field3d/courier/course';
import {conversations} from '../src/field3d/courier/dialogue';
import {newspaper,reception} from '../src/field3d/courier/card';
import {textAt} from '../src/field3d/courier/message';
import {centre,town} from '../src/field3d/courier/way';
import {meetings} from '../src/field3d/courier/crossings';
import {gatePoint,railPosts,yardGate} from '../src/field3d/courier/scenery';

const ride=()=>new Guide(new Journey(course()));
const advance=(g:Guide,until:()=>boolean,max=100)=>{
  for(let i=0;i<max*20&&!until()&&!g.ended;i++)g.advance(.05);
  expect(until(),JSON.stringify([g.elapsed,g.journey.ride.x,g.dialogue.current?.speaker,g.dialogue.age])).toBe(true);
};
const press=(g:Guide,key='KeyT')=>{g.down(key);g.up(key)};

describe('Гонец · разговоры на пути к Можайску',()=>{
  it('lets each voice finish, preserves the officer’s question and hands over the sealed letter',()=>{
    const g=ride(),j=g.journey,r=j.ride,d=g.dialogue;
    expect(textAt(g,'').where).toContain('Под Бородином');
    press(g,'KeyE');
    for(const stop of Object.values(conversations)){
      if(stop===conversations.yard) {
        advance(g,()=>r.encounters.asking);
        press(g,'KeyE');
        expect(r.encounters.answered).toBe(true);
      }
      advance(g,()=>g.speaker===stop,180);
      press(g);press(g);
      expect(g.speaking).toBe(true);
      expect(d.current).toBe(stop);
      for(const [q,a] of stop.lines){
        advance(g,()=>d.words===q,16);
        expect(textAt(g,j.watch.line(r)).sign).toBe('');
        advance(g,()=>d.words===a,4);
        expect(r.speed).toBeLessThan(.1);
        expect(Math.abs(r.x-stop.x)).toBeLessThan(4);
        if(stop!==conversations.yard){
          const dx=stop.x-r.x,dz=centre(stop.x)+stop.side-r.z;
          expect(Math.cos(r.yaw+j.look-Math.atan2(-dx,-dz))).toBeGreaterThan(.97);
        }
        if(q===stop.lines[0][0]){
          advance(g,()=>!!d.question,4);
          expect(d.question).toBe(stop.lines[1][0]);
          press(g);
        }
      }
      advance(g,()=>!g.speaking,7);
      expect(g.speaker).toBeUndefined();
      expect(d.heard.get(stop)).toBe(2);
    }
    expect(r.water.served).toBe(true);
    advance(g,()=>g.offering);
    press(g,'KeyE');
    advance(g,()=>g.ended);
    expect(r.x).toBeGreaterThan(town-.05);
    expect(g.progress).toBe(100);
    expect(reception).toContain('30 августа (11 сентября)');
    expect(reception).toContain('с. 231');
    expect(newspaper).toContain('без строк об отступлении');
    j.reset();
    expect(g.dialogue.heard.size).toBe(0);
  },20000);
  it('keeps the first speaker well off both lines of travel without dropping the encounter',()=>{
    const soldier=meetings[0];
    expect(soldier.id).toBe('aside');
    for(const hill of [false,true]){
      const g=ride(),r=g.journey.ride;
      press(g,'KeyE');press(g,'Digit3');
      let nearest=Infinity,turn=0;
      while(g.elapsed<85&&r.x<95){
        if(hill&&r.x>42)g.rein(-1);
        g.advance(.05);
        nearest=Math.min(nearest,Math.hypot(soldier.x-r.x,centre(soldier.x)+soldier.d-r.z));
        if(r.x>51&&r.x<67)turn=Math.max(turn,Math.abs(g.journey.look));
      }
      expect(r.x).toBeGreaterThan(94);
      expect(nearest).toBeGreaterThan(8);
      expect(turn).toBeLessThan(.23);
      expect(g.ahead).toBe(hill);
      expect(r.encounters.visits.aside.count).toBe(1);
    }
  },20000);
  it('keeps the opening of the farm gate clear and both open leaves solid',()=>{
    const free=(u:number,v:number)=>{
      const [x,z]=gatePoint(u,v);
      return Math.min(...railPosts.map(([a,b,r])=>Math.hypot(x-a,z-b)-r));
    };
    expect(free(0,0)).toBeGreaterThan(1);
    for(const {hinge,open} of yardGate.leaves){
      expect(free(hinge*yardGate.half,0)).toBeLessThan(0);
      expect(free(hinge*(yardGate.half-1.5*Math.cos(open)),1.5*Math.sin(open))).toBeLessThan(0);
    }
  });
  it('never makes a conversation compulsory and lets a rider cut one short without adding a memory',()=>{
    const g=ride();
    press(g);
    expect(g.speaking).toBe(false);
    g.touched(false);g.urge(1);
    advance(g,()=>!!g.speaker);
    g.talk();
    advance(g,()=>!!g.dialogue.words);
    g.touched(false);
    expect(g.speaking).toBe(false);
    expect(g.dialogue.heard.size).toBe(0);
    advance(g,()=>g.atWater,120);
    g.urge(1);
    advance(g,()=>!!g.speaker,120);
    expect(g.speaker).toBe(conversations.descent);
    advance(g,()=>g.ended);
    expect(g.dialogue.heard.size).toBe(0);
    expect(g.journey.ride.water.served).toBe(false);
    expect(g.journey.ride.encounters.silent).toBe(true);
  },20000);
});
