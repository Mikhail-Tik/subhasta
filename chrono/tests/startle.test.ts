/* Men under fire on the 1:1 fields (BOARD L-98): a ball goes low over the ranks and they bend, each a moment after it has passed him; a man falls and those beside
   him look round; and which balls these are is told by their flight at that second. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army, ARMY_NOTES, type ArmyUnit } from '../src/field3d/army';
import { Crowd, type Fallen } from '../src/field3d/crowd';
import { Fire, type Shot } from '../src/field3d/fire';
import type { Ground } from '../src/field3d/ground';
import { CLOSE, type Down, DUCK, ducks, LOOKS, looksRound, NEIGHBOUR, type Pass, PASSES, STARTLE_GLSL } from '../src/field3d/shared/startle';

const seeds = Array.from({ length: 200 }, (_, i) => (i * 0.6180339 + 0.013) % 1), T0 = 40_000;
const ball: Pass = { x: 0, z: 0, t: T0, dx: 1, dz: 0, v: 200, l: 300 };

describe('a ball low over the ranks', () => {
  it('bends most men a moment after it has passed, never before; they straighten; a few do not stir; nothing jerks', () => {
    let bent = 0, early = 0, late = 0, jerk = 0; const depth: number[] = [], when: number[] = [];
    for (const seed of seeds) {
      const x = 100, passed = T0 + x / ball.v; let was = 0, most = 0, at = 0;
      for (let t = T0; t < passed + PASSES.after; t += 1 / 60) {
        const d = ducks(x, 1, seed, t, [ball]);
        if (t < passed + DUCK.after) early = Math.max(early, d);
        jerk = Math.max(jerk, Math.abs(d - was)); if (d > most) { most = d; at = t - passed; } was = d;
      }
      late = Math.max(late, was); if (most > 0.2) { bent++; depth.push(most); when.push(at); }
    }
    expect(early).toBe(0); expect(late).toBeLessThan(0.002); expect(jerk).toBeLessThan(0.16);
    expect(bent / seeds.length).toBeGreaterThan(0.75); expect(bent).toBeLessThan(seeds.length);
    expect(Math.max(...depth) - Math.min(...depth)).toBeGreaterThan(0.4); expect(Math.max(...when) - Math.min(...when)).toBeGreaterThan(0.15);
  });
  it('goes along the ranks as the ball goes, and leaves those aside of its way and beyond it as they were', () => {
    const one = seeds.find((s) => Array.from({ length: 200 }, (_, i) => ducks(50, 0, s, T0 + i / 60, [ball])).some((d) => d > 0.5))!;
    const first = (x: number): number => { for (let t = T0; t < T0 + 6; t += 1 / 120) if (ducks(x, 0, one, t, [ball]) > 0.05) return t - T0; return -1; };
    expect(first(250) - first(50)).toBeCloseTo(200 / ball.v, 1);
    for (const seed of seeds) for (let t = T0; t < T0 + 4; t += 0.1) {
      if (ducks(100, CLOSE.side[1], seed, t, [ball]) + ducks(ball.l + CLOSE.ends, 0, seed, t, [ball]) + ducks(-CLOSE.ends, 0, seed, t, [ball]) + ducks(100, 0, seed, t, []) > 0) throw new Error('bends for nothing');
    }
  });
});

describe('a man falls beside them', () => {
  const north = 0, look = (x: number, z: number, t: number, seed = 0.37): { turn: number; k: number } => looksRound(0, 0, north, seed, T0 + t, [{ x, z, t: T0 }] as Down[]);
  it('they turn the head to his side, no farther than a head turns, and back in a few seconds; not to one behind them, nor far off', () => {
    let jerk = 0;
    for (const seed of seeds) {
      let was = 0;
      for (let t = 0; t < LOOKS + 0.1; t += 1 / 60) { const l = look(1.5, -1, t, seed); if (l.turn < 0 || l.turn > NEIGHBOUR.turn) throw new Error('turned wrong'); jerk = Math.max(jerk, Math.abs(l.turn - was)); was = l.turn; }
      expect(was).toBe(0);
    }
    expect(jerk).toBeLessThan(0.09);
    expect(look(1.5, -1, 2).turn).toBeGreaterThan(0.7); expect(look(-1.5, -1, 2).turn).toBeLessThan(-0.7);
    expect(look(0, 2, 2).k).toBe(0); expect(look(NEIGHBOUR.near[1], 0, 2).k).toBe(0); expect(look(1.5, -1, 0.2).k).toBe(0);
  });
});

describe('on the field of Borodino', () => {
  const ix = loadEra(era1812), b = ix.battles.get('borodino')!, k = 6371008.8 * Math.PI / 180;
  const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  /* the shots first: made before the army has told its night, they carry no camp fires */
  const fire = new Fire(ground, crowd.uniforms), army = new Army(b, ground, crowd, ix, 1), q = army as unknown as { units: ArmyUnit[]; fallen: Fallen[]; shots: Shot[] };
  const eye = crowd.uniforms.uEye!.value as THREE.Vector3, camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
  const frame = (sec: number, x: number, z: number): void => { camera.position.set(x, 2, z); camera.updateMatrixWorld(); eye.copy(camera.position); army.update(sec, camera.position); fire.update(sec, q.shots, 600); crowd.update(camera, sec); };
  it('the low stretches are where the ball is low, and not at the muzzle', () => {
    const shots: Shot[] = []; let n = 0;
    for (let t = 34_200; t < 34_260; t += 5) { army.update(t, new THREE.Vector3()); shots.push(...q.shots.filter((s) => s.range >= 350)); }
    expect(shots.length).toBeGreaterThan(20);
    for (const s of shots) { const p = fire.path(s); for (const l of p.lows) {
      n++; if (l.s < CLOSE.off || l.to < l.s || l.end < l.t) throw new Error('a stretch out of order');
      for (const t of [l.t + 1e-6, (l.t + l.end) / 2]) { const a = p.arcs.find((c) => t >= c.t && t <= c.end)!, tau = t - a.t; if (a.y + a.vy * tau - 4.905 * tau * tau > CLOSE.low + 0.01) throw new Error('high over them'); }
    } }
    expect(n).toBeGreaterThan(shots.length * 0.8);
  });
  it('tells the figures the nearest of them, the same at a second however it was reached; and nobody where no ball flies', () => {
    army.update(34_200, new THREE.Vector3());
    const s = q.shots.filter((h) => h.range >= 350).find((h) => fire.path(h).lows.length)!, p = fire.path(s), l = p.lows[0]!, x = s.x + p.dx * l.s, z = s.z + p.dz * l.s, sec = l.t + 0.3;
    frame(sec, x, z);
    const told = (): string => JSON.stringify([crowd.uniforms.uPass!.value, crowd.uniforms.uPassWay!.value, crowd.uniforms.uDown!.value]), one = told();
    expect(fire.passes.length).toBeGreaterThan(0); expect(fire.passes.length).toBeLessThanOrEqual(PASSES.count);
    expect(fire.passes.some((g) => Math.abs(g.t - l.t) < 1e-6)).toBe(true);
    for (const g of fire.passes) expect(g.v).toBeGreaterThan(50);
    frame(sec + 900, x + 400, z); frame(sec, x, z); expect(told()).toBe(one);
    frame(sec, x + 60_000, z); expect(fire.passes.length).toBe(0); expect((crowd.uniforms.uPass!.value as THREE.Vector4[]).every((v) => v.w === 0)).toBe(true);
  });
  it('tells them who has just fallen near the eye, and forgets him when they have looked', () => {
    const f = q.fallen.find((g) => g.t > 34_000 && g.t % 30 > 5 && g.t % 30 < 20)!, down = crowd.uniforms.uDown!.value as THREE.Vector3[], has = (): boolean => down.some((d) => d.z >= 0 && Math.abs(d.z - f.t) < 1e-6);
    frame(f.t - 0.5, f.x, f.z); expect(has()).toBe(false);
    frame(f.t + 0.5, f.x, f.z); expect(has()).toBe(true);
    frame(f.t + LOOKS + 0.1, f.x, f.z); expect(has()).toBe(false);
  });
  it('the shader has a point in every number, and the card names the source', () => {
    expect(STARTLE_GLSL).not.toMatch(/smoothstep\((?:-?\d+(?![.\d])|[^()]*, -?\d+(?![.\d]))\s*,/);
    const note = ARMY_NOTES.find((n) => n.startsWith('Под огнём'))!;
    expect(note).toMatch(/реконструкция/); expect(note).toMatch(/1855 г\., с\. 42/); expect(note).toMatch(/наше допущение/);
  });
});
