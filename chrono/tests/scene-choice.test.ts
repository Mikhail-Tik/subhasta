/* 2.20: the scene's question (RoomScene.choice): when it is asked, how an answer is kept in the address and taken back, and that no
   answer is called the right one. The scene is Nikolskoye on 11 (23) January 1885. */
import { describe, expect, it } from 'vitest';
import { act, checkScene, choiceOpen, choose, emptyState, look, readState, writeState } from '../src/core/sandbox';
import { nikolskoe1885, nikolskoe1885strike as scene } from '../src/data/eras/timemachine/nikolskoe-1885';

const atTheQuestion = () => act(scene, look(look(emptyState(scene), 'listok'), 'obyavlenie'), 'trebovaniya');

describe('the moment of choice', () => {
  it('is asked only when the investigation has come to it', () => {
    expect(choiceOpen(scene, emptyState(scene))).toBe(false);
    expect(choiceOpen(scene, look(emptyState(scene), 'listok'))).toBe(false);
    expect(choiceOpen(scene, atTheQuestion())).toBe(true);
    expect(choiceOpen(nikolskoe1885, emptyState(nikolskoe1885))).toBe(false);
  });
  it('keeps the answer in the address, changes it, and takes it back', () => {
    let s = choose(scene, atTheQuestion(), 'kriknut');
    expect(writeState(scene, s)).toContain('c=kriknut');
    expect(readState(scene, writeState(scene, s))).toEqual(s);
    s = choose(scene, s, 'uyti');
    expect(s.choice).toBe('uyti');
    s = choose(scene, s, 'uyti');
    expect('choice' in s).toBe(false);
    expect(choose(scene, s, 'nothing-such')).toEqual(s);
    expect(readState(scene, '#ground-nikolskoe-1885-01-11~c=nothing').choice).toBeUndefined();
  });
  it('tells of each answer what came of it, from a source, and calls none right or wrong', () => {
    for (const o of scene.choice!.options) {
      expect(o.reveal.provenance.length, o.id).toBeGreaterThan(0);
      expect(o.reveal.text).not.toMatch(/правильн|верный ответ|ошиб|неверн/i);
    }
    const broken = { ...scene, choice: { ...scene.choice!, options: scene.choice!.options.slice(0, 1) } };
    expect(checkScene(broken, 'release').some((i) => i.where === 'choice')).toBe(true);
  });
});

describe('the fifth day of the strike', () => {
  it('finds the mill standing from the first moment, and no way into the boarded shop', () => {
    expect(scene.halt).toEqual({ space: 'tkatskaya' });
    expect(scene.sound.some((s) => s.id === 'looms')).toBe(false);
    expect(scene.spaces.some((s) => s.id === 'lavka' || s.doors.some((d) => d.to === 'lavka'))).toBe(false);
    expect(scene.spaces[0]!.id).toBe('dvor');
  });
  it('is the same place as the first morning', () => {
    for (const p of nikolskoe1885.fabric.parts) expect(scene.fabric.parts).toContain(p);
  });
});
