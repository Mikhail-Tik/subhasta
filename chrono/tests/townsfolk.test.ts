/* The people of the streets of 1812 (field3d/shared/townsfolk.ts, field3d/life.ts): each type wears and carries what its own sheet names,
   the faces, the clothes and the things differ from neighbour to neighbour, those who stand are about something, a cart carries what
   its card says, and the whole of it costs no more than the one doll did. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { City } from '../src/field3d/city';
import { P } from '../src/field3d/geometry';
import { Ground, readGrounds } from '../src/field3d/ground';
import { Life, type LifeFile } from '../src/field3d/life';
import { readPlan } from '../src/field3d/plan1812';
import { booth, DIGIT_MARK, farTownsman, farTownswoman, KIT, KIT_MARK, LOAD, type Look, lookOf, POSE, shaftHorse, townsman, townswoman, WARE } from '../src/field3d/shared/townsfolk';
import { groundOf, planOf, relief } from './relief';

const has = (l: { kit: number }, bit: number): boolean => ((l.kit >> bit) & 1) === 1;
const seeds = Array.from({ length: 200 }, (_, i) => (i * 0.61803) % 1);
const MEN = ['peasant', 'merchant', 'dvornik', 'budochnik', 'kalachnik', 'monk', 'izvozchik', 'sbitenshchik', 'telega', 'cart-carrier'];

describe('the dress of the streets', () => {
  it('is what the sheet of each type names', () => {
    for (const s of seeds) for (const cold of [false, true]) {
      const of = (type: string, does?: 'walks' | 'drives' | 'sweeps' | 'talks'): Look => lookOf(type, s, [], { cold, ...(does ? { does } : {}) });
      expect(has(of('izvozchik'), KIT.plate)).toBe(true);
      expect(has(of('budochnik'), KIT.halberd)).toBe(true);
      expect(of('budochnik').pose).toBe(POSE.halberd);
      expect(has(of('kalachnik'), KIT.tray)).toBe(true);
      expect(has(of('sbitenshchik'), KIT.urn)).toBe(true);
      expect(has(of('dvornik', 'sweeps'), KIT.broom)).toBe(true);
      expect(has(of('monk'), KIT.klobuk)).toBe(true);
      expect(has(of('merchant-wife'), WARE.veil) && has(of('merchant-wife'), WARE.galloon)).toBe(true);
      /* a married woman's hair is covered; a man of the people has his beard, the watchman alone is shaven */
      for (const type of ['baba', 'merchant-wife']) expect([WARE.cap, WARE.kokoshnik, WARE.kerchief].filter((w) => has(of(type), w)).length).toBe(1);
      for (const type of MEN) {
        expect(has(of(type), KIT.shaven)).toBe(type === 'budochnik');
        expect([KIT.felt, KIT.round, KIT.coach, KIT.fur, KIT.klobuk].filter((w) => has(of(type), w)).length, type).toBe(1);
        /* the tray, the broom, the halberd, the pails, the sack: one pair of hands holds one thing */
        for (const does of ['walks', 'talks'] as const) expect([KIT.tray, KIT.broom, KIT.halberd, KIT.pails, KIT.sack].filter((w) => has(of(type, does), w)).length, type).toBeLessThanOrEqual(1);
        expect(has(of(type), KIT.gloved)).toBe(cold);
      }
    }
    /* the kaftan to the calves of a peasant, a merchant's longer, a monk's to the ground */
    const long = (type: string): number => seeds.reduce((a, s) => a + lookOf(type, s, [], { cold: true }).hem, 0) / seeds.length;
    expect(long('merchant')).toBeGreaterThan(long('peasant') + 0.1);
    expect(long('monk')).toBeGreaterThan(long('merchant'));
  });
  it('is never the same on two', () => {
    for (const type of ['peasant', 'baba']) {
      const all = seeds.map((s) => lookOf(type, s, [[[0.4, 0.3, 0.2], [0.8, 0.8, 0.7], [0.2, 0.2, 0.2]], [[0.3, 0.3, 0.4], [0.7, 0.7, 0.6], [0.3, 0.2, 0.2]]]));
      expect(new Set(all.map((l) => l.kit)).size).toBeGreaterThan(20);
      expect(new Set(all.map((l) => l.coat.map((c) => c.toFixed(3)).join())).size).toBeGreaterThan(seeds.length - 12);
      const t = all.map((l) => l.tall); expect(Math.max(...t) - Math.min(...t)).toBeGreaterThan(0.07);
    }
    expect(JSON.stringify(lookOf('peasant', 0.37, []))).toBe(JSON.stringify(lookOf('peasant', 0.37, [])));
  });
});

describe('the models of the streets', () => {
  const all = { man: townsman('hero'), manNear: townsman('near'), manFar: farTownsman(), woman: townswoman('hero'), womanNear: townswoman('near'), womanFar: farTownswoman(), booth: booth(), horse: shaftHorse('hero') };
  it('are whole: no number missing, a bit for every thing', () => {
    for (const [k, b] of Object.entries(all)) {
      expect(b.pos.every(Number.isFinite) && b.nrm.every(Number.isFinite), k).toBe(true);
      expect(Math.max(...b.idx), k).toBeLessThan(b.pos.length / 3);
      expect(Math.max(...b.part), k).toBeLessThan(P.flash + 40);
    }
    for (const [b, kit] of [[all.man, [KIT.felt, KIT.round, KIT.coach, KIT.fur, KIT.klobuk, KIT.sash, KIT.mittens, KIT.whip, KIT.axe, KIT.plate, KIT.tray, KIT.apron, KIT.broom, KIT.halberd, KIT.pails, KIT.sack, KIT.urn, KIT.collar, KIT.bundle]], [all.woman, [WARE.kokoshnik, WARE.cap, WARE.kerchief, WARE.veil, WARE.jacket, WARE.apron, WARE.basket, WARE.pails, WARE.bundle, WARE.shawl, WARE.beads, WARE.galloon]]] as const) {
      const marks = new Set(b.mark);
      for (const bit of kit) expect(marks.has(KIT_MARK + bit), String(bit)).toBe(true);
    }
    expect(all.man.mark.some((m) => m >= DIGIT_MARK)).toBe(true);
    expect(all.manNear.mark.some((m) => m >= DIGIT_MARK)).toBe(false);
  });
  it('cost less the farther they stand', () => {
    const n = (k: keyof typeof all): number => all[k].idx.length / 3;
    expect(n('man')).toBeLessThan(9500); expect(n('manNear')).toBeLessThan(3800); expect(n('manFar')).toBeLessThan(720);
    expect(n('woman')).toBeLessThan(6800); expect(n('womanNear')).toBeLessThan(3000); expect(n('womanFar')).toBeLessThan(720);
  });
  it('shade each thing by its wearer, not by what another carries', () => {
    /* the seller's tray lies over the breast of the common model: the coat of one without a tray is as light as before */
    const layer = (i: number): number => { const m = all.man.mark[i]!; return m >= DIGIT_MARK ? KIT.plate + 1 : m >= KIT_MARK ? m - KIT_MARK + 1 : 0; };
    const own = all.man.geometry(layer).getAttribute('tint'), crowded = all.man.geometry().getAttribute('tint');
    let a = 0, b = 0, n = 0;
    all.man.part.forEach((p, i) => { if (p === P.coat && !layer(i)) { a += own.getX(i); b += crowded.getX(i); n++; } });
    expect(a / n).toBeGreaterThan(b / n + 0.05);
  });
});

describe('the streets of Moscow, peopled', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'moscow')!, r = await groundOf(m), g = new Ground(m, r.heights, r.marks), plan = readPlan(relief(planOf(m.files.ground)), g)!;
  const shared = { uTime: { value: 0 } } as Record<string, THREE.IUniform>, city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), shared);
  const life = new Life(g, plan.city!, relief('field/moscow-life.json') as LifeFile, shared, '1812-09-14', city.chimneys, (x, z) => city.solidAt(x, z));
  type A = { model: string; type: string; x: number; z: number; yaw: number; walk: number; sit: number; carry: string; look?: Look; load?: number };
  const at = (mm: number, x = 157, z = -278): A[] => { life.update(mm, 400, (t) => mm + (t - 400) / 60, new THREE.Vector3(x, 0, z), 0, 800, [0, 0]); return (life as unknown as { agents: A[] }).agents; };
  const CITY = -39600, meshes = life.group;
  it('stand and are about something: talk face to face, buy a kalach, sweep', () => {
    const all = at(CITY).slice(), stands = all.filter((a) => a.look && !a.walk && !a.sit);
    const pairs = stands.filter((a) => a.look!.pose === POSE.talk).map((a) => ({ a, b: stands.filter((q) => q !== a).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]! }));
    expect(pairs.length).toBeGreaterThan(6);
    for (const { a, b } of pairs) {
      const d = Math.hypot(b.x - a.x, b.z - a.z); expect(d).toBeGreaterThan(0.7); expect(d).toBeLessThan(1.6);
      expect((Math.sin(a.yaw) * (b.x - a.x) - Math.cos(a.yaw) * (b.z - a.z)) / d).toBeGreaterThan(0.9);   // they look at each other
    }
    expect(stands.some((a) => a.look!.pose === POSE.takes)).toBe(true);
    expect(stands.some((a) => a.look!.pose === POSE.broom && a.type === 'dvornik')).toBe(true);
    for (const a of stands) expect(city.solidAt(a.x, a.z), `${a.type} at ${a.x.toFixed(1)}, ${a.z.toFixed(1)}`).toBe(false);
  });
  it('have the watchman by his round box, and the box in nobody\'s way', () => {
    const all = at(CITY).slice(), boxes = all.filter((a) => a.model === 'booth'), men = all.filter((a) => a.type === 'budochnik' && a.model === 'man');
    expect(boxes.length).toBeGreaterThan(3);
    for (const b of boxes) {
      expect(men.some((a) => Math.hypot(a.x - b.x, a.z - b.z) < 7)).toBe(true);
      expect(city.solidAt(b.x, b.z)).toBe(false);
      for (const a of all) if (a !== b && a.walk) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.95);
    }
  });
  it('carry on a cart what its card says, and no neighbours are the same', () => {
    const all = at(CITY).slice(), carts = all.filter((a) => a.model === 'telega');
    expect(carts.length).toBeGreaterThan(5);
    const word: Record<string, number> = { 'мешки': LOAD.sacks, 'мешки с мукой': LOAD.sacks, 'сено': LOAD.hay, 'бочонки': LOAD.barrels, 'дрова': LOAD.logs, 'тюки товара': LOAD.bales };
    for (const c of carts) if (word[c.carry] !== undefined) expect(c.load).toBe(2 ** word[c.carry]!);
    for (const c of at(-7920)) if (c.model === 'telega') expect(c.load).toBe(2 ** LOAD.beds);
    const people = at(CITY).filter((a) => a.look), same = people.filter((a) => people.some((b) => b !== a && Math.hypot(a.x - b.x, a.z - b.z) < 12 && a.look!.kit === b.look!.kit && Math.abs(a.look!.coat[0] - b.look!.coat[0]) < 0.01 && Math.abs(a.look!.tall - b.look!.tall) < 0.002));
    expect(same.length / people.length).toBeLessThan(0.03);
  });
  it('keep within the budget of the one doll they replace', () => {
    /* what the old figures cost at this place: 270 thousand triangles on a working day, 723 thousand at the entry of the French; the frame there is 3.7 million */
    for (const [mm, most] of [[CITY, 390000], [-7920, 390000], [960, 480000]] as const) {
      at(mm, 110, -431); let tris = 0, calls = 0;
      meshes.traverse((o) => { const q = o as THREE.Mesh, G = q.geometry as THREE.InstancedBufferGeometry | undefined; if (G?.instanceCount && q.visible) { calls++; tris += (G.instanceCount * (G.index?.count ?? G.getAttribute('position').count)) / 3; } });
      expect(calls).toBeLessThanOrEqual(18); expect(tris).toBeLessThan(most);
    }
  });
});
