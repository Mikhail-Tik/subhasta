/* The wounded who go through Smolensk on 5 (17) August 1812 (BOARD L-122): from the Molokhov gate over the bridge to the yards of the suburb behind it. Nobody goes
   through another, through the houses or through the column that comes towards them; how many they are is held between two counts of the day's loss. */
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { GROUNDS } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { Army } from '../src/field3d/army';
import { City } from '../src/field3d/city';
import { Crowd, type UnitSpec } from '../src/field3d/crowd';
import { bodiesOf } from '../src/field3d/cut';
import { RoadNet } from '../src/field3d/crossing';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { type Goes, KIND, ROLE, Wounded } from '../src/field3d/shared/wounded';
import { builtOn, layOut, shelterOf, villagesOf } from '../src/field3d/village';
import { groundOf, planOf, relief } from './relief';

const ix = loadEra(era1812), battle = ix.battles.get('smolensk')!, H = 60;
let army: Army, crowd: Crowd, w: Wounded, solid: (x: number, z: number) => boolean, parties: number;
const eye = new THREE.PerspectiveCamera(), far = new THREE.Vector3(1e6, 0, 0); eye.position.copy(far);
const inside = (): { manAt(r: number, n: number, out: Float64Array): boolean; units: UnitSpec[] } => crowd as unknown as { manAt(r: number, n: number, out: Float64Array): boolean; units: UnitSpec[] };
type Man = Goes & { r: number; m: number };
const all = (sec: number): Man[] => { const out: Man[] = []; for (let r = 0; r < w.rows; r++) for (let m = 0; m < w.men; m++) { const g = w.goes(r, m, sec); if (g) out.push({ ...g, r, m }); } return out; };

/** the party a man is of at a second */
const partyOf = (q: Man, sec: number): number => (w as unknown as { of: { trip: number }[][][] }).of[q.r]![q.m]!.find((o) => { const t = w.trips[o.trip]!; return sec >= t.t[0]! - (t.rises ? 3 : 0) && sec < t.last; })!.trip;

beforeAll(async () => {
  const m = readGrounds(GROUNDS['war-1812']!).find((b) => b.battleId === 'smolensk')!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks); g.fitRiver();
  const plan = readPlan(relief(planOf(m.files.ground)), g, battle.date.start)!; g.roads = RoadNet.of(g, plan.masonry, plan.city?.march);
  const vill = layOut(villagesOf(plan), (x, z) => g.heightAt(x, z), plan.roads, (x, z) => !!g.river && g.waterAt(x, z) > 0.05);
  crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  army = new Army(battle, g, crowd, ix, 1, [], [], undefined, plan.masonry, vill.flatMap((v) => v.laid.lots.map((q) => shelterOf(q, q.garden ?? v.houses <= 20))));
  const city = new City(g, plan.city!, plan.masonry!, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } }), izba = builtOn(vill.map((v) => v.laid));
  solid = (x, z) => city.solidAt(x, z) || izba(x, z);
  crowd.among(solid); army.housed(solid);
  w = army.wounded!.of; parties = plan.masonry!.exodus!.parties;
}, 120_000);

describe('the wounded in the streets of Smolensk', () => {
  const hours = [2320, 2350, 2380, 2410, 2440, 2455, 2470, 2500, 2530, 2560, 2600, 2640].map((q) => q * H + 7.3);

  it('go from the assault till dusk, a throng at the hour the prince came over the bridge, and by night all are under a roof', () => {
    expect(all(2275 * H)).toHaveLength(0);
    expect(all(2460 * H).length).toBeGreaterThan(800);
    expect(all(2310 * H).length).toBeLessThan(150);
    expect(w.until).toBeLessThan(2760 * H); expect(all(w.until + 1)).toHaveLength(0);
  });

  it('are no more than the two counts of the loss leave between them', () => {
    const hurt = w.trips.filter((t) => !t.rises).length, l = army.ledger.find((q) => q.side === 'russia')!, figures = battle.losses.filter((q) => q.side === 'russia').map((q) => q.men!);
    expect(hurt).toBeGreaterThan(1500); expect(hurt).toBeLessThanOrEqual(parties);
    expect(hurt + l.fallen).toBeLessThanOrEqual(Math.max(...figures)); expect(l.fallen).toBeLessThanOrEqual(l.ceiling); expect(l.ceiling).toBe(Math.min(...figures));
  });

  it('some by themselves, some under a comrade’s arm, some carried; each party of one regiment and together', () => {
    const kinds = [0, 1, 2].map((k) => w.trips.filter((t) => t.kind === k).length / w.trips.length);
    expect(kinds[0]).toBeGreaterThan(0.5); expect(kinds[1]).toBeGreaterThan(0.18); expect(kinds[2]).toBeGreaterThan(0.05); expect(kinds[2]).toBeLessThan(KIND.litters * 1.4);
    let poles = 0, bent = 0;   // (they come nearer to one another only where the way turns sharply, at a gate)
    for (const sec of hours) {
      const by = new Map<number, Man[]>(); for (const q of all(sec)) { const k = partyOf(q, sec); (by.get(k) ?? by.set(k, []).get(k)!).push(q); }
      for (const p of by.values()) for (const a of p) for (const b of p) {
        const d = Math.hypot(a.x - b.x, a.z - b.z); expect(a.r).toBe(b.r);
        if (a.role === ROLE.held && b.role === ROLE.holds) { expect(d).toBeGreaterThan(0.3); expect(d).toBeLessThan(0.6); }
        if (a.role === ROLE.carried && b.role > ROLE.carried) { expect(d).toBeGreaterThan(0.65); expect(d).toBeLessThan(1.75); poles++; if (d < 1 || d > 1.25) bent++; }
      }
    }
    expect(poles).toBeGreaterThan(500); expect(bent / poles).toBeLessThan(0.05);
  });

  it('nobody goes through another, nor through a house', () => {
    let men = 0, through = 0, built = 0;
    for (const sec of hours) {
      const P = all(sec); men += P.length;
      for (const q of P) if (q.y < -9000 && solid(q.x, q.z)) built++;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i]!, b = P[j]!; if (Math.abs(a.x - b.x) > 0.3 || Math.abs(a.z - b.z) > 0.3) continue;
        if (a.r === b.r && a.role < 3 && b.role < 3) continue;   // he has his arm round him
        if (Math.hypot(a.x - b.x, a.z - b.z) < 0.3) through++;
      }
    }
    expect(men).toBeGreaterThan(6000); expect(through / men).toBeLessThan(0.002); expect(built / men).toBeLessThan(0.002);
  });

  it('let the column of the 4th division pass: nobody is in its ranks, and nobody of any other', () => {
    const at = new Float64Array(2); let met = 0, near = 0;
    for (const min of [2440, 2450, 2460, 2470]) {
      const sec = min * H, cell = new Map<string, Man[]>(); army.update(sec, far); crowd.update(eye, sec);
      for (const q of all(sec)) { const k = `${Math.floor(q.x / 4)},${Math.floor(q.z / 4)}`; (cell.get(k) ?? cell.set(k, []).get(k)!).push(q); }
      for (const a of army.units) if (a.u.side === 'russia') a.parts.forEach((part) => {
        const alive = Math.min(part.men, crowd.pose(part.row).alive * part.men);
        for (let n = 0; n < alive; n++) {
          if (!inside().manAt(part.row, n, at)) continue;
          for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of cell.get(`${Math.floor(at[0]! / 4) + i},${Math.floor(at[1]! / 4) + j}`) ?? []) { const d = Math.hypot(q.x - at[0]!, q.z - at[1]!); if (d < 4) near++; if (d < 0.4) met++; }
        }
      });
    }
    expect(near).toBeGreaterThan(200);   // they do meet it
    expect(met).toBeLessThan(6);
  }, 60_000);

  it('walk without a leap, and the same second is the same place', () => {
    let leap = 0;
    for (const t0 of [2400 * H, 2455 * H, 2500 * H]) {
      const was = new Map(all(t0).map((q) => [`${q.r}:${q.m}`, q]));
      for (let k = 1; k <= 90; k++) for (const q of all(t0 + k / 30)) { const p = was.get(`${q.r}:${q.m}`); if (p && Math.abs(p.own - q.own) < 3) leap = Math.max(leap, Math.hypot(p.x - q.x, p.z - q.z)); was.set(`${q.r}:${q.m}`, q); }
    }
    expect(leap).toBeLessThan(0.16);
    const once = JSON.stringify(all(2461 * H)); all(2300 * H); all(2600 * H); expect(JSON.stringify(all(2461 * H))).toBe(once);
  }, 60_000);

  it('who is hit once more lies by the wall, not under the feet of those who go on, and is one of the day’s losses', () => {
    expect(w.hits.length).toBeGreaterThan(8); expect(w.hits.length).toBeLessThan(60);
    for (const h of w.hits) { expect(w.goes(h.row, h.man, h.t - 0.2)).not.toBeNull(); expect(solid(h.x, h.z)).toBe(false); }
  });

  it('the page tells the shader the same places, and a body of troops they are not', () => {
    const sec = 2460 * H, out = new Float64Array(2); army.update(sec, far); crowd.update(eye, sec);
    for (const q of all(sec).slice(0, 300)) { expect(w.man(q.r, q.m, out)).not.toBeNull(); expect(out[0]).toBeCloseTo(q.x, 2); expect(out[1]).toBeCloseTo(q.z, 2); expect(inside().manAt(army.wounded!.rows[q.r]!, q.m, out)).toBe(true); expect(out[0]).toBeCloseTo(q.x, 2); }
    const rows = army.wounded!.rows; expect(bodiesOf(rows.map((r) => inside().units[r]!), (k) => crowd.pose(rows[k]!))).toHaveLength(0);
  });

  it('a touch on one of them says who he is', () => {
    const sec = 2460 * H; army.update(sec, far); const g = (army as unknown as { g: Ground }).g, seen = new Set<string>();
    for (const q of all(sec).filter((_, i) => i % 5 === 0)) {
      const y = Math.max(g.heightAt(q.x, q.z), q.y) + (q.role === ROLE.carried ? 0.9 : q.sat > 0.5 ? 0.6 : 1.2), from = new THREE.Vector3(q.x + Math.cos(q.yaw) * 0.9, y + 0.02, q.z + Math.sin(q.yaw) * 0.9), card = army.inspect(from, new THREE.Vector3(q.x, y, q.z).sub(from).normalize(), sec);
      if (card?.title === 'Раненые Смоленска') { seen.add(card.lines[0]!.text); expect(card.note).toContain('реконструкция'); }
    }
    for (const t of ['раненый, идёт сам', 'раненый, его ведёт товарищ', 'раненый, его несут на двух ружьях', 'несёт раненого']) expect(seen).toContain(t);
  });

  it('says on the page whose word it is, and what is ours', () => {
    const say = army.ledgerNotes().find((q) => q.startsWith('Раненые на улицах Смоленска'))!;
    for (const q of ['Евгений Вюртембергский', 'с. 4', 'реконструкция', 'наше допущение', 'с. 269']) expect(say).toContain(q);
  });
});
