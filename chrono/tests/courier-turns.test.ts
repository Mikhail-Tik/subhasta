import { describe, expect, it } from 'vitest';
import { course } from '../src/field3d/courier/course';
import { Guide } from '../src/field3d/courier/guide';
import { Journey } from '../src/field3d/courier/journey';
import { textAt } from '../src/field3d/courier/message';
import { mountTime } from '../src/field3d/courier/ride';
import { visit } from '../src/field3d/courier/visits';

const route=()=>{
  const j=new Journey(course()),g=new Guide(j),r=j.ride;
  const press=(key='KeyE')=>{g.down(key);g.up(key)};
  const sign=()=>textAt(g,j.watch.line(r)).sign;
  const until=(reached:()=>boolean,seconds:number)=>{
    for(let i=0;i<seconds*30&&!reached();i++)g.advance(1/30);
    expect(reached()).toBe(true);
  };
  return {g,j,r,press,sign,until};
};

describe('G-13 · getting back on the road',()=>{
  it('accepts the remount action after braking across the yard boundary',()=>{
    const {g,j,r,press,sign,until}=route();
    until(()=>r.x>=633.45,160);
    expect(r.water.here).toBe(false);
    press();
    until(()=>j.standing,5);
    expect(r.water.here).toBe(true);
    expect(g.atWater).toBe(false);
    expect(sign()).toBe('В седло');
    press();
    until(()=>j.inSaddle,3);
    until(()=>g.atWater,4);
  });

  it('resumes a voluntary halt on either side of the automatic watering stop',()=>{
    const {g,j,r,press,sign,until}=route();
    for(const leaving of [false,true]){
      until(()=>r.water.here && !g.atWater && j.inSaddle && r.water.served===leaving && r.speed>1,leaving?60:160);
      press('Space');
      until(()=>r.speed===0,2);
      expect(g.stopped).toBe(true);
      expect(sign()).toBe('В дорогу');
      g.act();
      expect(g.stopped).toBe(false);
      until(()=>r.speed>1,2);
    }
    until(()=>!r.water.here,6);
    expect(j.inSaddle).toBe(true);
  });

  it.each(['halt','look','return'])('releases the reins after the hill · %s',mode=>{
    const {g,j,r,press,sign,until}=route();
    g.down('KeyD');
    until(()=>g.ahead,40);
    g.up('KeyD');
    until(()=>sign()==='Придержать',30);
    g.advance(.39);
    press();
    until(()=>sign()==='Взять',5);
    if(mode!=='halt'){
      press();
      g.advance(.8);
      expect(sign()).toBe('Смотреть');
      press();
      g.advance(1);
      expect(j.watch.observing).toBe(true);
      expect(sign()).toBe('Вернуть');
      if(mode==='return'){
        g.act();
        expect(j.watch.holding).toBe(false);
      }
    }
    until(()=>r.speed>1,mode==='return'?2:23);
    expect(g.stopped).toBe(false);
    expect(j.watch.holding).toBe(false);
    expect(sign()).not.toBe('Придержать');
    until(()=>r.x>160,15);
  });

  it('keeps manual dismount and remount in the free ride',()=>{
    const j=new Journey(course());
    visit(j,'road',1.5);
    j.changeSeat();
    j.advance(4);
    expect(j.standing).toBe(true);
    const {x,z}=j.ride;
    j.changeSeat();
    j.advance(mountTime+.03);
    expect(j.inSaddle).toBe(true);
    expect([j.ride.x,j.ride.z]).toEqual([x,z]);
  });
});
