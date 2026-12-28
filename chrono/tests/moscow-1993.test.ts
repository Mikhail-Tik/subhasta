import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { identity, people } from '../src/field3d/moscow-1993/witnesses';
import { armour, line } from '../src/field3d/moscow-1993/armour';
import { moment, length, fire } from '../src/field3d/moscow-1993/moment';
import { bridgeSound } from '../src/field3d/moscow-1993/sound';

describe('M-1 · Новоарбатский мост', () => {
  it('assigns different anonymous features to every passer-by', () => {
    const crowd=people();
    expect(crowd).toEqual(people());
    expect(crowd.length).toBeGreaterThan(30);
    expect(new Set(crowd.map(p=>JSON.stringify(identity(p)))).size).toBe(crowd.length);
    expect(crowd.some(p=>p.pose==='duck')).toBe(true);
    expect(crowd.some(p=>p.pose==='hurry')).toBe(true);
  });
  it('has four vehicles at the crossing and one reversible recoil', () => {
    expect(line).toHaveLength(4);
    const scene=new T.Scene(), tanks=armour(scene);
    const barrels=scene.getObjectsByProperty("name","barrel");
    expect(barrels).toHaveLength(4);
    tanks.update(.062);
    expect(barrels.filter(obj=>obj.position.z>0)).toHaveLength(1);
    tanks.update(-.1);
    expect(barrels.every(obj=>obj.position.z===0)).toBe(true);
  });
  it('delays the sound until after the flash, with a bounded, reproducible waveform', () => {
    expect(moment(fire/length).sound).toBeCloseTo(-.07);
    expect(moment(2).seconds).toBe(length);
    const rate=24000, sound=bridgeSound(rate);
    expect(sound).toHaveLength(length*rate);
    expect(sound.every(Number.isFinite)).toBe(true);
    expect(sound.every(s=>Math.abs(s)<.59)).toBe(true);
    const peak=(start:number)=>sound.slice(start*rate,(start+.3)*rate).reduce((m,v)=>Math.max(m,Math.abs(v)),0);
    expect(peak(fire)).toBeGreaterThan(peak(1)*5);
    expect(sound.slice(fire*rate,fire*rate+2500)).toEqual(bridgeSound(rate).slice(fire*rate,fire*rate+2500));
  });
});
