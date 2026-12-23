/* The town one walks in (field3d/city.ts): built from the plan's file the same way every time, within the frame's budget; one does
   not walk through its houses and walls; a touch finds a house, a building of the plan, a street; every card carries its label. */
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { City } from '../src/field3d/city';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { groundOf, planOf, relief } from './relief';
import { units } from './pace';
/* a town's build in reference works: set at about twice the slowest measured, so a build four times slower fails */
const CITY_UNITS = 60;   // Moscow ≈ 28, Smolensk ≈ 12.5 here (22 Dec 2026)

const read = (f: string): unknown => relief(f);
/* the same town on every load: the builder is a pure function of the plan, so two builds of a part of the plan — its first quarters,
   all its streets, walls and buildings — are the same bytes (every vertex, colour and fire minute). A part, not the whole town: the
   whole is built once above for its budget, and building it twice more made this file the slowest of the run */
const twice = (g: Ground, plan: NonNullable<ReturnType<typeof readPlan>>): boolean => {
  const part = { ...plan.city!, blocks: plan.city!.blocks.slice(0, 120) };
  const hash = (): string => {
    const c = new City(g, part, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
    const geo = (c.group.children[0] as THREE.Mesh).geometry;
    const arrays = [...['position', 'color', 'aBurn'].map((name) => geo.getAttribute(name).array), geo.index!.array] as unknown as Uint8Array[];
    c.dispose();
    return arrays.map((a) => createHash('sha256').update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)).digest('hex')).join();
  };
  return hash() === hash();
};
const lands = new Map(await Promise.all(['moscow', 'smolensk'].map(async (id) => [id, await groundOf(readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === id)!)] as const)));

for (const id of ['moscow', 'smolensk']) {
  describe(`the town of ${id}`, () => {
    const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === id)!;
    const { heights, marks } = lands.get(id)!;
    const g = new Ground(m, heights, marks);
    const plan = readPlan(read(planOf(m.files.ground)), g)!;
    const shared = { uTime: { value: 0 } } as Record<string, THREE.IUniform>;
    const t0 = Date.now();
    const city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), shared);
    const ms = Date.now() - t0;
    const u = units(ms);   // in reference works (tests/pace.ts), the reference timed now, beside the build
    const mesh = city.group.children[0] as THREE.Mesh;
    it('stands on the plan and is built within the budget', () => {
      expect(plan.city).toBeTruthy();
      expect(city.stats.houses).toBeGreaterThan(id === 'moscow' ? 2000 : 150);
      expect(city.stats.tris).toBeLessThan(1_300_000);   /* the houses ≈ 0.94 M in Moscow, their yards ≈ 0.27 M more */
      expect(u).toBeLessThan(CITY_UNITS);
      expect(city.group.children.length).toBeLessThanOrEqual(2);   /* the town and the water: two draw calls */
    });
    it('is the same town on every load', () => expect(twice(g, plan)).toBe(true));
    it('does not let one walk through a house', () => {
      const pos = mesh.geometry.getAttribute('position');
      let tried = 0, held = 0;
      /* the middles of houses: points a few metres into the quarter from a house's front */
      for (const b of plan.city!.blocks.slice(0, 200)) {
        const P = b.p;
        for (let k = 0; k < P.length && tried < 60; k++) {
          if (b.f[k] !== '1') continue;
          const A = P[k]!, B = P[(k + 1) % P.length]!, L = Math.hypot(B.x - A.x, B.z - A.z);
          if (L < 30) continue;
          let area = 0;
          for (let i = 0; i < P.length; i++) { const a = P[i]!, c = P[(i + 1) % P.length]!; area += a.x * c.z - c.x * a.z; }
          const s = area > 0 ? 1 : -1, ux = (B.x - A.x) / L, uz = (B.z - A.z) / L, x = A.x + ux * 8 - uz * s * 4, z = A.z + uz * 8 + ux * s * 4;
          const card = city.pick(new THREE.Vector3(x, g.heightAt(x, z) + 60, z), new THREE.Vector3(0, -1, 0), 80);
          if (!card || card.kick.startsWith('Улица') || card.kick === 'Площадь') continue;
          tried++;
          const q = city.collide(x, z);
          if (Math.hypot(q.x - x, q.z - z) > 0.3) held++;
        }
      }
      expect(pos.count).toBeGreaterThan(1000);
      expect(tried).toBeGreaterThan(10);
      expect(held / tried).toBeGreaterThan(0.9);
    });
    it('answers a touch with a card that carries its label and its source', () => {
      const w = plan.masonry!.walls[0]!.pts, a = w[0]!, b = w[1]!;
      const card = city.pick(new THREE.Vector3((a.x + b.x) / 2, g.heightAt((a.x + b.x) / 2, (a.z + b.z) / 2) + 80, (a.z + b.z) / 2), new THREE.Vector3(0, -1, 0), 120);
      expect(card?.title).toBeTruthy();
      expect(['documented', 'mentioned', 'reconstruction']).toContain(card!.evidence);
      for (const s of plan.city!.streets.slice(0, 3)) {
        const q = s.line[1] ?? s.line[0]!, c = city.place(q.x, q.z);
        if (c?.kick.startsWith('Улица')) expect(c.lines.some((l) => /с\. \d/.test(l.text))).toBe(true);
      }
    });
    it('knows where each of its archive sheets was taken from', () => {
      for (const v of plan.city!.views) {
        expect(g.contains(v.from.x, v.from.z)).toBe(true);
        expect(v.placed).toMatch(/реконструкция/);
      }
    });
  });
}

/* Paris on the ground of 14 July 1789: the plan of 1705 read off the scan, Paris houses, the Bastille in its moat; the slices by date */
describe('the town of Paris', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'bastille')!;
  const { heights, marks } = await groundOf(m);
  const g = new Ground(m, heights, marks);
  const raw = read(planOf(m.files.ground));
  const plan = readPlan(raw, g, '1789-07-14')!, later = readPlan(raw, g, '1814-03-30')!;
  const shared = { uTime: { value: 0 } } as Record<string, THREE.IUniform>;
  const city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), shared);
  it('is Paris: stone houses wall to wall, within the budget', () => {
    expect(plan.city!.style).toBe('paris');
    expect(city.stats.houses).toBeGreaterThan(10000);
    expect(city.stats.wooden + city.stats.manors).toBe(0);
    expect(city.stats.tris).toBeLessThan(1_300_000);
    expect(city.group.children.length).toBeLessThanOrEqual(2);
  });
  it('has the Bastille on 14 July 1789 and not in March 1814, the column on the Place Vendôme only in 1814', () => {
    expect(plan.masonry!.castles!.map((c) => c.id)).toEqual(['bastille']);
    expect(later.masonry!.castles!.length).toBe(0);
    expect(plan.masonry!.buildings.some((b) => b.kind === 'column')).toBe(false);
    expect(later.masonry!.buildings.some((b) => b.kind === 'column')).toBe(true);
  });
  it('lets no one into the moat and builds no house on it', () => {
    const c = plan.masonry!.castles![0]!;
    const mid = c.moat.reduce((s, q) => ({ x: s.x + q.x / c.moat.length, z: s.z + q.z / c.moat.length }), { x: 0, z: 0 });
    const q = city.collide(mid.x, mid.z);
    expect(Math.hypot(q.x - mid.x, q.z - mid.z)).toBeGreaterThan(1);
    expect(city.pick(new THREE.Vector3(mid.x, g.heightAt(mid.x, mid.z) + 80, mid.z), new THREE.Vector3(0, -1, 0), 120)?.title).toBe('Бастилия');
  });
  it('is the same town on every load', () => expect(twice(g, plan)).toBe(true));
});

/* Paris near the frame of its plan: the houses thin into gardens instead of ending in the frame's ruled line (reconstruction) */
describe('the edge of Paris', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'paris')!;
  const { heights, marks } = await groundOf(m);
  const g = new Ground(m, heights, marks);
  const plan = readPlan(read(planOf(m.files.ground)), g, '1814-03-30')!;
  it('leaves gardens near the frame, says so, and keeps the middle built', () => {
    const r = plan.city!.paving!.rect;
    /* the quarters that touch the band along the frame, built twice: the open lots are the same both times */
    const edge = plan.city!.blocks.filter((b) => b.p.some((q) => Math.min(q.x - r[0], r[2] - q.x, q.z - r[1], r[3] - q.z) < 200)).slice(0, 60);
    const part = { ...plan.city!, blocks: edge };
    const a = new City(g, part, null, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } }), b = new City(g, part, null, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
    expect(a.stats.gardens).toBeGreaterThan(10);
    expect(b.stats.gardens).toBe(a.stats.gardens);
    expect(a.note).toMatch(/реконструкция: какие участки стояли открытыми/);
    a.dispose(); b.dispose();
  });
});

/* B-11: Paris of 1812–1814 between stone quays (Marchant de Beaumont, «Le conducteur de l'étranger à Paris», 1814, pp. 113–115) */
describe('the quays of the Seine', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'paris')!;
  const { heights, marks } = await groundOf(m);
  const g = new Ground(m, heights, marks);
  g.fitRiver();
  const raw = read(planOf(m.files.ground));
  const at = (day: string): City => {
    const plan = readPlan(raw, g, day)!;
    /* the quarters by the river only: the quays do not depend on the houses, and the whole town is slow to build */
    const part = { ...plan.city!, blocks: plan.city!.blocks.filter((b) => b.p.some((q) => g.waterAt(q.x, q.z) > 0.05)).slice(0, 80) };
    return new City(g, part, null, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
  };
  it('lines the river with quays in 1814, at the water\'s edge, and draws none in 1789', () => {
    const c = at('1814-03-30');
    expect(c.stats.quays).toBeGreaterThan(150);
    /* every quay's wall stands at the water's edge, and its card names the guide */
    const solids = (c as unknown as { solids: { poly: number[] | null; card: number; top: number }[] }).solids;
    const cards = (c as unknown as { cards: { title: string; evidence?: string; lines: { text: string }[] }[] }).cards;
    const quay = cards.findIndex((k) => k.title === 'Набережная Сены');
    expect(quay).toBeGreaterThanOrEqual(0);
    expect(cards[quay]!.evidence).toBe('mentioned');
    expect(cards[quay]!.lines.map((l) => l.text).join(' ')).toMatch(/Marchant de Beaumont.*1814, с\. 113–115/);
    const walls = solids.filter((s) => s.card === quay);
    expect(walls.length).toBe(c.stats.quays);
    for (const s of walls.slice(0, 400)) {
      const P = s.poly!, wx = (P[0]! + P[2]!) / 2, wz = (P[1]! + P[3]!) / 2;
      expect(Math.abs(g.waterAt(wx, wz) - 0.45)).toBeLessThan(0.08);
      /* the quay stands over the water, lower than a house's roof */
      expect(s.top - g.heightAt(wx, wz)).toBeGreaterThan(2);
      expect(s.top - g.heightAt(wx, wz)).toBeLessThan(12);
    }
    c.dispose();
    const old = at('1789-07-14');
    expect(old.stats.quays).toBe(0);
    old.dispose();
  });
});

/* B-38: the bridges of Paris (the plan of 1705 and the guide of 1814, pp. 115–119) */
describe('the bridges of Paris', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'paris')!;
  const { heights, marks } = await groundOf(m);
  const g = new Ground(m, heights, marks);
  g.fitRiver();
  const raw = read(planOf(m.files.ground));
  const bridgesOn = (day: string) => readPlan(raw, g, day)!.masonry!.buildings.filter((b) => b.kind === 'bridge');
  it('stands the bridges of the day over the Seine, each across the river with its card', () => {
    const b14 = bridgesOn('1814-03-30'), names = b14.map((b) => b.name);
    expect(b14.length).toBe(9);
    for (const n of ['Новый мост', 'Королевский мост', 'Мост Менял', 'Мост Нотр-Дам', 'Мост Сен-Мишель', 'Малый мост', 'Мост Мари', 'Мост Турнель', 'Мост Искусств']) expect(names).toContain(n);
    /* across the water: its middle in the river, and the bank within sixty metres of each end along it (works.ts carries the deck on) */
    for (const b of b14) {
      const L = Math.hypot(b.to!.x - b.x, b.to!.z - b.z), ux = (b.to!.x - b.x) / L, uz = (b.to!.z - b.z) / L;
      const bank = (x: number, z: number, s: number): number => { let d = 0; while (d < 120 && g.waterAt(x + ux * s * d, z + uz * s * d) > 0.36) d += 3; return d; };
      expect(g.waterAt((b.x + b.to!.x) / 2, (b.z + b.to!.z) / 2), b.name).toBeGreaterThan(0.45);
      expect(bank(b.x, b.z, -1), b.name).toBeLessThan(60);
      expect(bank(b.to!.x, b.to!.z, 1), b.name).toBeLessThan(60);
    }
    /* the Pont des Arts stands from 1805, so not on the day of the Bastille */
    const old = bridgesOn('1789-07-14').map((b) => b.name);
    expect(old).toContain('Новый мост');
    expect(old).not.toContain('Мост Искусств');
  });
  it('gives each bridge a card that names the guide, and the quays give way at their heads', () => {
    const plan = readPlan(raw, g, '1814-03-30')!;
    const part = { ...plan.city!, blocks: plan.city!.blocks.filter((b) => b.p.some((q) => g.waterAt(q.x, q.z) > 0.05)).slice(0, 40) };
    const c = new City(g, part, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
    const cards = (c as unknown as { cards: { title: string; lines: { text: string }[] }[] }).cards;
    const pont = cards.find((k) => k.title === 'Королевский мост')!;
    expect(pont.lines.map((l) => l.text).join(' ')).toMatch(/Marchant de Beaumont.*с\. 118/);
    const solids = (c as unknown as { solids: { poly: number[] | null; card: number }[] }).solids;
    const quay = cards.findIndex((k) => k.title === 'Набережная Сены');
    const royal = plan.masonry!.buildings.find((b) => b.name === 'Королевский мост')!;
    for (const s of solids.filter((q) => q.card === quay)) {
      const P = s.poly!, x = (P[0]! + P[2]!) / 2, z = (P[1]! + P[3]!) / 2;
      const d = Math.hypot(x - royal.x, z - royal.z), e = Math.hypot(x - royal.to!.x, z - royal.to!.z);
      expect(Math.min(d, e)).toBeGreaterThan(royal.w / 2 + 5);
    }
    c.dispose();
  });
});

/* B-39: the Kazan cathedral of 1811 on the Nevsky (Granville's plan of 1828, Pushkarev's sizes of 1839) */
describe('the Kazan cathedral in Petersburg', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'petersburg')!;
  const { heights, marks } = await groundOf(m);
  const g = new Ground(m, heights, marks);
  const raw = read(planOf(m.files.ground));
  it('stands in 1812 and in 1825 with its card, and no house of the plan stands on it or on its colonnade', async () => {
    const { landmarkFoot } = await import('../src/field3d/landmarks');
    for (const day of ['1810-12-31', '1812-08-01', '1825-12-26']) expect(readPlan(raw, g, day)!.masonry!.buildings.map((b) => b.name), day).toContain('Казанский собор');
    const plan = readPlan(raw, g, '1812-08-01')!;
    const k = plan.masonry!.buildings.find((b) => b.name === 'Казанский собор')!;
    const foot = landmarkFoot(k)!;
    expect(foot.length).toBeGreaterThanOrEqual(10);
    const near = { ...plan.city!, blocks: plan.city!.blocks.filter((b) => b.p.some((q) => Math.hypot(q.x - k.x, q.z - k.z) < 400)) };
    expect(near.blocks.length).toBeGreaterThan(3);
    const c = new City(g, near, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
    const cards = (c as unknown as { cards: { title: string; lines: { head: string; text: string }[] }[] }).cards;
    const card = cards.findIndex((q) => q.title === 'Казанский собор');
    const text = cards[card]!.lines.map((l) => `${l.head}: ${l.text}`).join(' ');
    expect(text).toMatch(/История: .*Кутузов/);
    expect(text).toMatch(/Пушкарёв.*с\. 170–174/);
    expect(text).toMatch(/Granville.*с\. 184–188/);
    const solids = (c as unknown as { solids: { poly: number[] | null; cx: number; cz: number; card: number }[] }).solids;
    expect(solids.filter((s) => s.card === card).length).toBe(foot.length);
    const inside = (x: number, z: number, P: { x: number; z: number }[]): boolean => {
      let on = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i]!.z > z) !== (P[j]!.z > z) && x < ((P[j]!.x - P[i]!.x) * (z - P[i]!.z)) / (P[j]!.z - P[i]!.z) + P[i]!.x) on = !on;
      return on;
    };
    let others = 0;
    for (const s of solids) {
      if (s.card === card || !s.poly) continue;
      others++;
      let x = 0, z = 0;
      for (let i = 0; i < s.poly.length; i += 2) { x += s.poly[i]!; z += s.poly[i + 1]!; }
      x /= s.poly.length / 2; z /= s.poly.length / 2;
      for (const P of foot) expect(inside(x, z, P), cards[s.card]?.title).toBe(false);
    }
    expect(others).toBeGreaterThan(20);
    c.dispose();
  });
});

/* B-40: the works of St Isaac's in December 1825 (Presnyakov 1926, с. 117–118; Korff 1857, с. 208; Pushkarev 1839, с. 177) */
describe('the works of St Isaac\'s on the Senate square in 1825', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'petersburg')!;
  const { heights, marks } = await groundOf(m);
  const g = new Ground(m, heights, marks);
  const raw = read(planOf(m.files.ground));
  it('stands Rinaldi\'s church until 1819, then the hoarded works and the heap of stone by the Neva, each with its card', () => {
    const names = (day: string): string[] => readPlan(raw, g, day)!.masonry!.buildings.map((b) => b.name);
    expect(names('1812-08-01')).toContain('Исаакиевская церковь');
    expect(names('1812-08-01')).not.toContain('Стройка Исаакиевского собора');
    expect(names('1825-12-26')).not.toContain('Исаакиевская церковь');
    expect(names('1825-12-26')).toEqual(expect.arrayContaining(['Стройка Исаакиевского собора', 'Склад камня для стройки собора']));
    const plan = readPlan(raw, g, '1825-12-26')!;
    const works = plan.masonry!.buildings.find((b) => b.name === 'Стройка Исаакиевского собора')!;
    const stone = plan.masonry!.buildings.find((b) => b.name === 'Склад камня для стройки собора')!;
    /* «шагов пятьдесят» from the heap to the monument (the field's monument: capitals/streets.ts) */
    const M = g.toLocal(59.936959, 30.303042);
    const near = Math.min(...stone.poly!.map((p) => Math.hypot(p.x - M.x, p.z - M.z)));
    expect(near).toBeGreaterThan(30);
    expect(near).toBeLessThan(60);
    const part = { ...plan.city!, blocks: plan.city!.blocks.filter((b) => b.p.some((q) => Math.hypot(q.x - works.x, q.z - works.z) < 350)) };
    const c = new City(g, part, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
    const cards = (c as unknown as { cards: { title: string; lines: { head: string; text: string }[] }[] }).cards;
    const w = cards.findIndex((q) => q.title === 'Стройка Исаакиевского собора'), text = cards[w]!.lines.map((l) => `${l.head}: ${l.text}`).join(' ');
    expect(text).toMatch(/^Что это: Место работ/);
    expect(text).toMatch(/История: .*Воинова/);
    expect(text).toMatch(/Пресняков.*с\. 117–118/);
    const solids = (c as unknown as { solids: { poly: number[] | null; card: number }[] }).solids;
    const inside = (x: number, z: number, P: { x: number; z: number }[]): boolean => {
      let on = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i]!.z > z) !== (P[j]!.z > z) && x < ((P[j]!.x - P[i]!.x) * (z - P[i]!.z)) / (P[j]!.z - P[i]!.z) + P[i]!.x) on = !on;
      return on;
    };
    const k = cards.findIndex((q) => q.title === 'Склад камня для стройки собора');
    expect(cards[k]!.lines.map((l) => l.text).join(' ')).toMatch(/шагов пятьдесят/);
    for (const s of solids) for (const [own, foot] of [[w, works.poly!], [k, stone.poly!]] as const) {
      if (!s.poly || s.card === own) continue;
      let x = 0, z = 0;
      for (let i = 0; i < s.poly.length; i += 2) { x += s.poly[i]!; z += s.poly[i + 1]!; }
      x /= s.poly.length / 2; z /= s.poly.length / 2;
      expect(inside(x, z, foot), `${cards[s.card]?.title} in ${cards[own]!.title}`).toBe(false);
    }
    c.dispose();
  });
});
