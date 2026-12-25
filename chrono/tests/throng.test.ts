/* BOARD L-52: the crowd of the 1:1 scenes (field3d/room/throng.ts) — real people near the eye, plain forms far off, and all of them different. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { STUFF } from '../src/field3d/room/cloth';
import { buildOutdoors } from '../src/field3d/room/nature';
import { DRESSES, inScene, SEAT, WOMEN, overDress } from '../src/field3d/room/people';
import { buildThrong, made, mouthOf, plainForm, throngOf } from '../src/field3d/room/throng';

const scenes = (await Promise.all(Object.values(ROOM_SCENES).map((load) => load()))).filter((s) => s.clutter?.some((c) => c.kind === 'stander' || c.kind === 'sitter'));
const of = (id: string) => scenes.find((s) => s.id === id)!;
const crowds = scenes.map((s) => ({ s, ...throngOf(s) }));

describe('who stands in a crowd', () => {
  it('nobody is left out: a soul for every place of every scatter', () => {
    expect(scenes.length).toBeGreaterThanOrEqual(16);
    for (const { s, souls } of crowds) {
      const places = s.clutter!.filter((c) => c.kind === 'stander' || c.kind === 'sitter').flatMap((c) => c.at.map((a) => [a[0], a[3] ?? 0, a[1], c.kind === 'sitter'] as const));
      expect(souls.map((p) => [p.x, p.y, p.z, p.sit]), s.id).toEqual(places);
    }
  });
  it('is dressed as the living about it: no dress the scene does not have, no priest, no child, nobody under arms', () => {
    for (const { s, makes } of crowds) {
      const worn = new Set((s.people ?? []).map((f) => f.dress));
      for (const m of makes) {
        if (worn.size) expect(worn.has(m.figure.dress), `${s.id} ${m.figure.dress}`).toBe(true);
        expect(m.figure.dress.endsWith('clergy')).toBe(false);
        /* H-42: one who has laid his arms by (`kit: 'off'`) is not under them */
        expect(overDress(DRESSES[m.figure.dress], m.figure.wears, false).extras.some((e) => e === 'musket' || e === 'spear')).toBe(false);
        expect(m.figure.holds).toBeUndefined();
        /* the red armband belongs to 1917 */
        if (+s.date.slice(0, 4) < 1917) expect((m.over?.extras ?? DRESSES[m.figure.dress].extras).includes('armband'), s.id).toBe(false);
      }
    }
  });
  it('goes bareheaded where the procession went bareheaded: only a headscarf or a cap far aside at the Narva Gate', () => {
    const { souls, makes } = throngOf(of('bloody-sunday-1905'));
    for (const p of souls.filter((q) => q.z > 28 && Math.abs(q.x) < 12)) { const m = makes[p.make]!; expect(['none', 'kerchief', 'bigshawl']).toContain(overDress({ ...DRESSES[m.figure.dress], ...m.over }, m.figure.wears, WOMEN.has(m.figure.dress)).hat); }
  });
  it('never sets two of one make side by side', () => {
    let near = 0, all = 0;
    for (const { souls } of crowds) souls.forEach((a, i) => { all++; if (souls.some((b, j) => j !== i && b.make === a.make && b.coat === a.coat && Math.hypot(a.x - b.x, a.z - b.z) < 1.3)) near++; });
    expect(near / all).toBeLessThan(0.01);
  });
  it('is the same crowd every time', () => {
    const s = of('khodynka-1896'), again = throngOf({ ...s, clutter: [...s.clutter!] });
    expect(again.souls).toEqual(throngOf(s).souls);
    expect(again.makes).toEqual(throngOf(s).makes);
  });
});

/* B-35, B-42: «почему причёски и цвет волос у всех одинаковые?» — what a crowd had as painted heads it has as made ones */
describe('no crowd of one face', () => {
  const persons = crowds.map(({ s, makes }) => ({ s, makes, all: makes.map((m) => made(m, +s.date.slice(0, 4))) }));
  it('has hair of many colours, beards, moustaches and shaven chins, caps, papakhas, scarfs and bare heads', () => {
    const hats = new Set<string>(); let beard = 0, tash = 0, shaven = 0;
    for (const { s, makes, all } of persons) {
      expect(new Set(all.map((p) => p.hair.getHexString())).size, s.id).toBeGreaterThanOrEqual(Math.min(6, makes.length - 1));
      makes.forEach((m, i) => {
        const d = { ...DRESSES[m.figure.dress], ...m.over };
        hats.add(d.hat);
        if (WOMEN.has(m.figure.dress)) return;
        if (d.beard) { beard++; expect(all[i]!.beard, `${s.id} ${m.figure.id}`).toBe(true); } else if (d.extras.includes('moustache')) tash++; else shaven++;
      });
    }
    for (const h of ['none', 'cap', 'peakcap', 'papakha', 'kerchief', 'bescozyrka']) expect(hats.has(h), h).toBe(true);
    for (const n of [beard, tash, shaven]) expect(n).toBeGreaterThan(20);
  });
  it('has no two heads alike among the persons of a scene', () => {
    for (const { s, all } of persons) {
      const heads = all.map(({ full }) => { const k = full.getAttribute('aKind'), p = full.getAttribute('position'); let x = 0; for (let i = 0; i < k.count; i++) if (k.getX(i) === 1) x += p.getX(i) ** 2 * 3 + p.getY(i) * 7 + p.getZ(i) * 11; return x.toFixed(4); });
      expect(new Set(heads).size, s.id).toBe(heads.length);
    }
  });
  it('wears coats and scarfs of many cloths out of doors', () => {
    const { souls } = throngOf(of('winter-palace-1914'));
    expect(new Set(souls.map((p) => p.coat).filter((c) => c !== undefined)).size).toBeGreaterThan(30);
    expect(new Set(souls.map((p) => p.scarf).filter(Boolean)).size).toBeGreaterThanOrEqual(6);
  });
  it('keeps every face and both eyes at half the sides', () => {
    for (const p of persons[0]!.all) for (const g of [p.full, p.half]) {
      const k = g.getAttribute('aKind'); let eye = 0, skin = 0;
      for (let i = 0; i < k.count; i++) { if (k.getX(i) !== 1) continue; if (k.getY(i) === STUFF.eye) eye++; if (k.getY(i) === STUFF.skin) skin++; }
      expect(eye).toBeGreaterThan(20); expect(skin).toBeGreaterThan(200);
      expect(Array.from(g.getAttribute('position').array).every(Number.isFinite)).toBe(true);
    }
  });
});

describe('a scatter dressed after a person of the scene (2.36, H-49)', () => {
  it('stands in the clothes of that person among soldiers, and names someone who is there', () => {
    let seen = 0;
    for (const s of scenes) {
      const given = (s.clutter ?? []).filter((c) => c.as !== undefined); if (!given.length) continue;
      const { souls, makes } = throngOf(s);
      for (const c of given) for (const [x, z] of c.at) {
        const who = s.people!.find((f) => f.id === c.as); expect(who, `${s.id}: ${c.as}`).toBeTruthy();
        const soul = souls.find((q) => q.x === x && q.z === z)!; expect(makes[soul.make]!.figure.dress, `${s.id} ${x} ${z}`).toBe(who!.dress); seen++;
      }
    }
    expect(seen).toBeGreaterThan(2);
  });
});

describe('the crowd as it is drawn', () => {
  it('takes four draws, and in the greatest crowd a fifth of the triangles it took', () => {
    for (const { s, souls } of crowds) {
      const t = buildThrong(s)!, eyes = Array.from({ length: 40 }, (_, i) => souls[Math.floor((i * souls.length) / 40)]!);
      let drawn = 0; t.group.traverse((o) => { if ((o as THREE.Mesh).isMesh) drawn++; });
      expect(drawn).toBe(4); expect(t.draws).toBe(4);
      for (const e of eyes) { t.update(3, { x: e.x, y: e.y + 1.6, z: e.z }); expect(t.triangles(), s.id).toBeLessThan(1.2e6); }
      t.dispose();
    }
  }, 120_000);
  it('draws everyone once, wherever the eye is, and throws the shade of all', () => {
    const s = of('petrograd-1917'), t = buildThrong(s)!, n = throngOf(s).souls.length;
    const [near, mid, far] = ['Толпа вблизи', 'Толпа поодаль', 'Толпа вдали'].map((name) => t.group.getObjectByName(name)!) as [THREE.BatchedMesh, THREE.InstancedMesh, THREE.InstancedMesh];
    const count = (): number => { let k = 0; for (let i = 0; i < near.instanceCount; i++) if (near.getVisibleAt(i)) k++; return k + mid.count + far.count; };
    for (const e of [{ x: 0, y: 1.7, z: 0 }, { x: -6, y: 1.7, z: 0 }, { x: 60, y: 30, z: 80 }]) {
      t.update(0, e); expect(count()).toBe(n);
      const shown = far.count, call = (f: 'onBeforeShadow' | 'onAfterShadow'): void => (far[f] as () => void)();
      call('onBeforeShadow'); expect(far.count).toBe(n); call('onAfterShadow'); expect(far.count).toBe(shown);
    }
    t.dispose();
  });
  it('is a function of the second and of the eye: back at a place, the same frame', () => {
    const s = of('khodynka-1896'), t = buildThrong(s)!, mid = t.group.getObjectByName('Толпа поодаль') as THREE.InstancedMesh, shot = (): string => `${mid.count} ${t.triangles()} ${Array.from(mid.instanceMatrix.array.slice(0, 480)).join()}`;
    t.update(5, { x: 2, y: 1.7, z: -9 }); const a = shot();
    t.update(9, { x: -40, y: 9, z: 20 }); expect(shot()).not.toBe(a);
    t.update(5, { x: 2, y: 1.7, z: -9 }); expect(shot()).toBe(a);
    t.dispose();
  });
  it('has a plain form for those far off, and a plainer one', () => {
    const [a, b] = [plainForm(), plainForm(true)].map((g) => { g.computeBoundingBox(); return { n: g.index!.count / 3, h: g.boundingBox!.max.y, ok: Array.from(g.getAttribute('position').array).every(Number.isFinite) }; }) as [{ n: number; h: number; ok: boolean }, { n: number; h: number; ok: boolean }];
    expect(a.ok && b.ok).toBe(true); expect(a.n).toBeLessThan(520); expect(b.n).toBeLessThan(200); expect(a.h).toBeGreaterThan(1.65);
  });
  it('breathes from the mouth, seated or standing', () => {
    expect(mouthOf({ tall: 1, sit: false })).toBeGreaterThan(1.5); expect(mouthOf({ tall: 1, sit: false }) - mouthOf({ tall: 1, sit: true })).toBeCloseTo(SEAT, 6);
  });
  it('is part of the outdoors of its scene, and a scene without a crowd has none', () => {
    const o = buildOutdoors(of('petrograd-1917'))!; expect(o.group.getObjectByName('Толпа')).toBeTruthy(); expect(o.update(1, { x: 0, y: 1.7, z: 0 })).toBe(true); o.dispose();
    expect(buildThrong({ ...of('petrograd-1917'), clutter: [] })).toBeNull();
    expect(inScene('x', []).length).toBe(0);
  });
});
