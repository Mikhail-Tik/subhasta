import { expect, test } from 'vitest';
import { Coil, Experiment, Magnet, Needle, inner, limit } from '../src/faraday/induction';

function move(dx: number, turns = 87, pole: 1|-1 = 1, strength = 1) {
  const e = new Experiment(new Coil(0, turns), new Magnet(70, pole, strength));
  e.magnet.tip += dx;
  e.step(1/60);
  return e;
}

test('the first frame, the stop inside, withdrawal and a reversed pole', () => {
  const e = move(2);
  expect(e.needle.angle).toBeGreaterThan(0);
  expect(move(-2).needle.angle).toBeLessThan(0);
  expect(move(2,87,-1).current).toBeCloseTo(-e.current);
  for (let i=0; i<60; ++i) e.step(1/60);
  expect(e.current).toBe(0);
  expect(e.needle.angle).toBe(0);
});

test('the cart does not induce a current, even at changing speed', () => {
  const e = new Experiment(new Coil(),new Magnet(25));
  for (const dx of [-10, 4, 5, 12, 7, 0]) {
    e.magnet.tip += dx;
    e.coil.mouth += dx;
    e.step(1/30);
    expect(e.current).toBe(0);
  }
});

test('same position, same resistance, double speed, turns or field', () => {
  const i = move(1).current;
  expect(move(2).current/i).toBeCloseTo(2,3);
  expect(move(1,174).current/i).toBeCloseTo(2,8);
  expect(move(1,87,1,2).current/i).toBeCloseTo(2,8);
  const a = new Needle(), b = new Needle();
  for (let n=0;n<15;n++) { a.advance(i,1/60); b.advance(2*i,1/60); }
  expect(b.angle/a.angle).toBeCloseTo(2,7);
});

test('fingers stop short of the far end, a free passage reverses current (§ 40)', () => {
  const e = new Experiment();
  expect(limit(999)).toBe(inner);
  expect(inner - 17).toBeLessThan(e.coil.length);
  for (const x of [40,80,120,140,180,210,250,300]) {
    e.magnet.tip = x; e.step(1/30);
    if (x < 160) expect(e.current).toBeLessThan(0);
    if (x > 210) expect(e.current).toBeGreaterThan(0);
  }
});

import { katushka } from '../src/faraday/katushka';
import { strelka } from '../src/faraday/strelka';
import { magnit } from '../src/faraday/magnit';
import { cited } from '../src/znat/thing';
import { nodes } from '../briefs/fizika-faradej/setka.json';

test('three instruments, nine exact sourced links and no invented lesson addresses',()=>{
  const parts=[katushka,magnit,strelka];
  expect(parts.flatMap(t=>t.near)).toHaveLength(9);
  for (const part of parts) {
    const node=nodes.find(n=>n.id===part.id)!;
    expect(part.near).toEqual(part.more.map(c=>c.to));
    expect(part.must.lines.length).toBeLessThanOrEqual(3);
    expect(part.must.figures.length).toBeLessThanOrEqual(4);
    for (const k of cited(part)) expect(part.sources[k]?.url).toMatch(/^https:\/\//);
    for (const [i,c] of part.more.entries()) {
      expect(c.to?.hash).toBeUndefined();
      expect(c.to?.why).toBeTruthy();
      expect(c.text.length).toBeLessThanOrEqual(300);
      expect(node.more[i].src.length).toBeGreaterThan(0);
      for (const k of node.more[i].src) expect(c.src).toContain(k);
    }
  }
});
