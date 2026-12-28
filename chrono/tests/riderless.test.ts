/* Horses without riders on the 1:1 fields (BOARD L-96): a part of the fallen riders fall alone, and their horses keep their places in the ranks with the saddle empty, as an
   eyewitness of Borodino says (L. Roth von Schreckenstein, 1855, p. 101, note 71; data/research/v98/roth_1855.json). Every such horse belongs to a man of the losses; the fallen
   horse lies clear of the ranks it fell from; the shader and the page name the same horses. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army, ARMY_NOTES, type ArmyUnit } from '../src/field3d/army';
import { Crowd, type Fallen, parted } from '../src/field3d/crowd';
import { B, horseAndRider, P } from '../src/field3d/geometry';
import type { Ground } from '../src/field3d/ground';
import { countBy } from '../src/field3d/losses';
import { alone, ASTRIDE, CUT, LONE, packFrom, packSaddles, riderless, saddleOf, saddles } from '../src/field3d/shared/riderless';

const ix = loadEra(era1812), far = new THREE.Vector3(1e6, 0, 0);
type Part = ArmyUnit['parts'][number];
const field = (id: string): { army: Army; crowd: Crowd; horse: Part[]; fallen: Fallen[] } => {
  const b = ix.battles.get(id)!, k = 6371008.8 * Math.PI / 180;
  const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  const army = new Army(b, ground, crowd, ix, 1), q = army as unknown as { units: ArmyUnit[]; fallen: Fallen[] };
  return { army, crowd, horse: q.units.flatMap((a) => a.parts.filter((p) => p.kind === 'horse')), fallen: q.fallen };
};
/* the shader's reckoning (RIDERLESS_GLSL), in the numbers of a graphics card */
const glsl = (q: [number, number], m: number, men: number): boolean => {
  const r = Math.fround, n = Math.floor(r(r(men * r(1 - CUT)) + r(0.001)));
  if (q[0] < 0.5 || n < 2 || m > n - 0.5) return false;
  const start = Math.floor(r(q[1] / 4096)), back = r(q[1] - start * 4096), v = r((m + n - start) * back);
  return r(v - r(n * Math.floor(r(r(v + 0.5) / n)))) < q[0] - 0.5;
};

describe('horses without riders', () => {
  it('the order of the saddles: each number once, strewn, the same for the shader', () => {
    for (const men of [40, 97, 100, 119, 125, 130, 160, 260]) for (const row of [3, 41, 207]) {
      const q = saddles(row, men), all = Array.from({ length: q.n }, (_, k) => saddleOf(q, k));
      expect(new Set(all).size).toBe(q.n); expect(q.n).toBe(Math.floor(men * (1 - CUT) + 1e-6));
      for (const count of [0, 1, 7, Math.floor(q.n / 2)]) for (let m = 0; m < men; m++) {
        const is = all.slice(0, count).includes(m);
        expect(riderless(q, m, count)).toBe(is); expect(glsl([count, Math.fround(packSaddles(q))], m, men)).toBe(is);
      }
      /* two saddles that empty one after the other are not neighbours */
      for (let k = 1; k < Math.min(q.n, 12); k++) expect(Math.abs(all[k]! - all[k - 1]!)).toBeGreaterThan(2);
    }
  });
  it('the rider is a figure of his own: his legs, boots and scabbard leave the horse with him, the saddle and the stirrups stay', () => {
    for (const d of ['hero', 'near', 'far'] as const) {
      const g = parted(horseAndRider(d, 'helmet'), d), bone = g.getAttribute('bone'), part = g.getAttribute('part'), pos = g.getAttribute('position'), his = new Set<number>(), its = new Set<number>();
      let low = 9;
      for (let i = 0; i < bone.count; i++) { if (bone.getX(i) === ASTRIDE) { his.add(part.getX(i)); low = Math.min(low, pos.getY(i)); } else if (bone.getX(i) === B.body) its.add(part.getX(i)); }
      for (const p of [P.trousers, P.boots]) expect(his.has(p), `${d} ${p}`).toBe(true);
      expect(low).toBeGreaterThan(0.9); expect(low).toBeLessThan(1.15);
      expect(its.has(P.trousers)).toBe(false); expect(its.has(P.cloth)).toBe(true); expect(his.has(P.cloth)).toBe(false); expect(his.has(P.hide)).toBe(false);
    }
  });
  it('Borodino: they grow with the losses, none without a fallen rider, and nobody lies under the ranks', { timeout: 120000 }, () => {
    const { army, crowd, horse, fallen } = field('borodino'), byRow = new Map(horse.map((p) => [p.row, p]));
    const riders = fallen.filter((f) => byRow.has(f.row)), lone = riders.filter((f) => f.alone);
    expect(riders.length).toBe(horse.reduce((n, p) => n + p.falls.length, 0));
    expect(lone.length / riders.length).toBeGreaterThan(LONE - 0.05); expect(lone.length / riders.length).toBeLessThan(LONE + 0.05);
    expect(fallen.filter((f) => f.alone && !byRow.has(f.row)).length).toBe(0);
    let was = 0;
    for (const h of [6, 9, 12, 15, 18]) {
      army.update(h * 3600, far);
      let now = 0;
      for (const p of horse) {
        const pose = crowd.pose(p.row), gone = countBy(p.falls, h * 3600), left = Array.from({ length: gone }, (_, j) => alone(p.row, j)).filter(Boolean).length;
        if (!(pose.alive > 0)) continue;
        expect(pose.riderless ?? 0).toBe(left);
        const shown = Math.round(pose.alive * p.men);
        if (Math.abs(pose.alive * p.men - shown) < 1e-6) expect(shown).toBe(p.men - gone + left);
        let empty = 0; for (let m = 0; m < shown; m++) if (crowd.emptySaddle(p.row, m)) empty++;
        expect(empty).toBe(left); now += left;
      }
      expect(now).toBeGreaterThanOrEqual(was); was = now;
    }
    expect(was).toBeGreaterThan(600);
    /* clear of the ranks of his own squadron at the second he falls, where it stands in line: a horse's length from the nose of the front rank and the tail of the last */
    let seen = 0;
    for (const f of riders.filter((_, i) => i % 9 === 0)) {
      army.update(f.t, far);
      const p = byRow.get(f.row)!, q = crowd.pose(f.row); if (q.form !== 'line' || q.formTo || q.way !== undefined || q.bout) continue;
      const c = Math.cos(q.yaw), s = Math.sin(q.yaw), dx = f.x - q.x, dz = f.z - q.z, z = c * dz - s * dx, tail = (p.spec.ranks - 1) * p.spec.rankSpacing;
      if (Math.abs(c * dx + s * dz) > p.front || q.gait !== 'halt') continue;
      seen++; expect(z < -1.44 - 0.8 || z > tail + 1.05 + 0.8, `${f.row} ${z.toFixed(2)} ${tail}`).toBe(true);
    }
    expect(seen).toBeGreaterThan(80);
  });
  it('who lies near the eye has the ground dark under him, all in one call', { timeout: 60000 }, () => {
    const { army, crowd, horse, fallen } = field('borodino'), row = new Set(horse.map((p) => p.row)), f = fallen.filter((q) => row.has(q.row) && !q.alone && q.t < 59000).at(-1)!, eye = new THREE.PerspectiveCamera();
    eye.position.set(f.x + 3, 2, f.z); army.update(60000, eye.position); crowd.update(eye, 60000);
    const g = (crowd as unknown as { lain: THREE.Mesh<THREE.InstancedBufferGeometry> }).lain.geometry, body = g.getAttribute('aBody').array as Float32Array, near = fallen.filter((q) => q.t <= 60000 && Math.hypot(q.x - eye.position.x, q.z - eye.position.z) < 105);
    expect(near.length).toBeGreaterThan(0); expect(g.instanceCount).toBeGreaterThanOrEqual(near.length); expect(g.instanceCount).toBeLessThanOrEqual(crowd.drawn.fallen);
    const lie = new Set(Array.from({ length: g.instanceCount }, (_, i) => `${body[i * 4]!.toFixed(1)},${body[i * 4 + 1]!.toFixed(1)}`));
    for (const q of near) expect(lie.has(`${Math.fround(q.x).toFixed(1)},${Math.fround(q.z).toFixed(1)}`)).toBe(true);
  });
  it('a way in one number', () => {
    for (const [x, z] of [[2.6, 0], [-3.1, 4.2], [0.4, -5.9], [0, 0]] as const) { const o = packFrom(x, z), a = Math.floor(o / 100) * 0.09817477, r = (o % 100) * 0.1; expect(Math.hypot(r * Math.cos(a) - x, r * Math.sin(a) - z)).toBeLessThan(0.36); }
  });
  it('the notes name the eyewitness and say what is ours', () => {
    const n = ARMY_NOTES.find((t) => t.startsWith('Лошади без всадников'))!;
    expect(n).toMatch(/реконструкция/); expect(n).toMatch(/1855 г\., с\. 101/); expect(n).toMatch(/наше допущение/);
  });
});
