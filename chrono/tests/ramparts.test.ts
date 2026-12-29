/* Who holds an earthwork stands in it (BOARD L-124). The flèches of Borodino and Raevsky's battery had their guns in one ruled line, some in the bank and in the ditch,
   and nobody at the parapet. The measures of the bank are Gassendi's (Aide-mémoire à l'usage des officiers d'artillerie, t. 2, 1798, p. 658–659); the guns, by the
   records of the plan; where each man stands is ours. */
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { GROUNDS } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { Army, ARMY_NOTES } from '../src/field3d/army';
import { Crowd, type Fallen, type UnitPose } from '../src/field3d/crowd';
import { Footing } from '../src/field3d/footing';
import { Ground, readGrounds } from '../src/field3d/ground';
import { AXLE, garrisonOf, gunsOf, gunsTold, type Outline, outlinesOf, RANK, Rise, RISE_GLSL, sectionAt, type Station, STEP } from '../src/field3d/shared/banquette';
import { GUN } from '../src/field3d/geometry';
import { partyOf } from '../src/field3d/shared/colours';
import { POST_KIND, postAt } from '../src/field3d/shared/posts';
import { within } from '../src/field3d/shared/rampart';
import { buildWorks, type Work } from '../src/field3d/works';
import { groundOf } from './relief';

const FOOT = 0.3248;
let g: Ground, crowd: Crowd, army: Army, rise: Rise, forts: { id: string; o: Outline; guns: Station[] }[];
interface Part { row: number; kind: string; men: number; seat?: { open?: boolean }; spec: { files: number; fileSpacing: number; officers?: number; colours?: Parameters<typeof partyOf>[0] } }
const partsOf = (id: string): Part[] => army.units.find((a) => a.u.id === id)!.parts as unknown as Part[];
const of = (id: string): (typeof forts)[number] => forts.find((f) => f.id === id)!;
const at = (min: number): void => { army.update(min * 60, new THREE.Vector3(1e6, 0, 0)); };
/* a gun of a battery in line */
const gunsAt = (p: Part): { x: number; z: number; yaw: number }[] => { const q = crowd.pose(p.row); return Array.from({ length: p.men }, (_, n) => { const u = (n - (p.spec.files - 1) / 2) * p.spec.fileSpacing; return { x: q.x + Math.cos(q.yaw) * u, z: q.z + Math.sin(q.yaw) * u, yaw: q.yaw }; }); };
const world = (q: UnitPose, n: number): { x: number; z: number; yaw: number; kind: number } => { const p = postAt(q.post!, n), c = Math.cos(q.yaw), s = Math.sin(q.yaw); return { x: q.x + c * p.x - s * p.z, z: q.z + s * p.x + c * p.z, yaw: q.yaw + p.turn, kind: p.kind }; };
const garrisons = (): { id: string; part: Part; pose: UnitPose }[] => army.units.flatMap((a) => (a.parts as unknown as Part[]).filter((p) => p.kind === 'foot' && crowd.pose(p.row)?.form === 'posts').map((part) => ({ id: a.u.id, part, pose: crowd.pose(part.row) })));

beforeAll(async () => {
  const ix = loadEra(era1812), m = readGrounds(GROUNDS['war-1812']).find((b) => b.battleId === 'borodino')!, b = ix.battles.get('borodino')!, { heights, marks } = await groundOf(m);
  g = new Ground(m, heights, marks); g.fitRiver();
  const placed = b.features.filter((f) => f.point && ['fleche', 'battery', 'redoubt'].includes(f.kind));
  const works: Work[] = placed.map((f) => ({ kind: f.kind === 'fleche' ? 'fleche' : f.kind === 'battery' ? 'lunette' : 'redoubt', ...g.toLocal(f.point!.lat, f.point!.lng), yaw: -Math.PI / 2, ...(f.line ? { trace: f.line.map((p) => g.toLocal(p.lat, p.lng)) } : {}), palisade: /палисад/i.test(f.placed), ...gunsTold(f.placed) }));
  crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  army = new Army(b, g, crowd, ix, 1, works);
  const floor = new Footing(); buildWorks(g, works, [], null, [], floor);
  rise = new Rise(floor.banks, (x, z) => g.heightAt(x, z)); crowd.banks(rise);
  forts = works.map((w, k) => { const lines = outlinesOf(w); return { id: placed[k]!.id, o: lines[0]!, guns: gunsOf(w, lines)[0]! }; });
}, 90000);

describe('the bank', () => {
  it('has the step of the book, broader behind a gun, and a parapet a man of 1812 fires over', () => {
    const { o, guns } = of('fleche-south'), plain = sectionAt(o, guns, o.faces[2]!.from + guns.filter((q) => q.face === 2).map((q) => q.s - o.faces[2]!.from).reduce((q, s, i, all) => (i === 1 ? (all[0]! + s) / 2 : q), 0)), gun = sectionAt(o, guns, guns[1]!.s);
    expect(plain[2]![0] - plain[1]![0]).toBeGreaterThan(4.5 * FOOT); expect(plain[1]![1]).toBeCloseTo(STEP, 5);
    expect(gun[2]![0] - gun[1]![0]).toBeGreaterThan(10 * FOOT); expect(gun[2]![0] - gun[1]![0]).toBeLessThan(14 * FOOT);
    const over = plain[3]![1] - STEP; expect(over).toBeGreaterThan(1.2); expect(over).toBeLessThan(4.17 * FOOT);
    /* the step's slope is twice its height; the top falls outwards */
    expect((plain[1]![0] - plain[0]![0]) / STEP).toBeGreaterThan(1.9); expect(plain[4]![1]).toBeLessThan(plain[3]![1]);
  });
  it('the shader and the page know the same height of it', () => {
    /* the GLSL run as JavaScript: only whole numbers and four texels */
    const data = rise.texture.image.data as Float32Array, W = rise.texture.image.width as number;
    const n = (re: RegExp): number[] => [...RISE_GLSL.matchAll(re)].map((q) => Number(q[1])), tile = n(/uRiseAt\.xy\) \/ ([\d.]+)/g)[0]!, side = n(/t % \d+\) \* (\d+)/g)[0]!, across = n(/\(t % (\d+)\)/g)[0]!, wide = n(/k % (\d+)/g)[0]!, fine = n(/vec2\(c\)\) \* ([\d.]+)/g)[0]!;
    expect(wide).toBe(W);
    const texel = (x: number, y: number): number => data[y * W + x]!;
    const glsl = (x: number, z: number): number => {
      const gx = (x - rise.at.x) / tile, gz = (z - rise.at.y) / tile; if (gx < 0 || gz < 0 || gx >= rise.at.z || gz >= rise.at.w) return 0;
      const cx = Math.trunc(gx), cz = Math.trunc(gz), k = cz * Math.trunc(rise.at.z + 0.5) + cx, t = Math.trunc(texel(k % wide, Math.trunc(rise.row + 0.5) + Math.trunc(k / wide)) + 0.5) - 1; if (t < 0) return 0;
      const qx = (gx - cx) * fine, qz = (gz - cz) * fine, ix = Math.floor(qx), iz = Math.floor(qz), fx = qx - ix, fz = qz - iz, ox = (t % across) * side + ix, oz = Math.trunc(t / across) * side + iz;
      return (texel(ox, oz) * (1 - fx) + texel(ox + 1, oz) * fx) * (1 - fz) + (texel(ox, oz + 1) * (1 - fx) + texel(ox + 1, oz + 1) * fx) * fz;
    };
    let up = 0;
    for (const { o } of forts) for (let i = 0; i < 400; i++) { const x = o.c.x + Math.sin(i * 12.9898) * 80, z = o.c.z + Math.sin(i * 78.233) * 80, h = rise.over(x, z); expect(glsl(x, z)).toBeCloseTo(h, 5); if (h > 0.3) up++; }
    expect(up).toBeGreaterThan(30); expect(rise.over(0, 0)).toBe(0); expect(rise.over(1e5, 1e5)).toBe(0);
  });
  it('no seam between two tiles of the map', () => {
    for (const { o } of forts) for (const f of o.faces) for (let u = 1; u < f.len - 1; u += 0.37) { const x = f.a.x + f.ux * u - f.nx * 1.6, z = f.a.z + f.uz * u - f.nz * 1.6; if (u > 4 && u < f.len - 4) expect(rise.over(x, z)).toBeGreaterThan(STEP - 0.15); }
  });
});

describe('the guns', () => {
  it('as many as the plan shows, where there is room for them', () => {
    expect(of('fleches').guns.length).toBe(7); expect(of('fleche-south').guns.length).toBe(11); expect(of('kurgan-battery').guns.length).toBe(18);
    expect(of('fleche-redan').guns.length).toBeGreaterThanOrEqual(4);   // «4 орудия по размеру (на плане — 5)»
  });
  it('stand on their faces, square to them, none in another, their barrels over the cut', () => {
    for (const { o, guns } of forts) for (const p of guns) {
      const f = o.faces[p.face]!, c = Math.cos(p.yaw), s = Math.sin(p.yaw);
      expect((f.a.x - p.x) * f.nx + (f.a.z - p.z) * f.nz).toBeCloseTo(AXLE, 5); expect(within(o.pts, p.x, p.z)).toBe(true);
      for (const e of [-GUN.track, GUN.track]) expect(Math.abs(rise.over(p.x + c * e, p.z + s * e) - STEP)).toBeLessThan(0.14);
      for (let d = 1.2; d < 9; d += 0.2) expect(rise.over(p.x + s * d, p.z - c * d)).toBeLessThan(STEP + GUN.axis - 0.15);
      for (const q of guns) if (q !== p) expect(Math.hypot(q.x - p.x, q.z - p.z)).toBeGreaterThan(4);
    }
  });
  it('the batteries of the records stand on those places, and nobody\'s guns are fewer', () => {
    at(450);
    for (const [id, work, all] of [['ru-art-fleche-north', 'fleches', 7], ['ru-art-fleche-south', 'fleche-south', 11], ['ru-7-corps', 'kurgan-battery', 24], ['ru-2-comb-gren', 'fleche-redan', 12]] as const) {
      const parts = partsOf(id).filter((p) => p.kind === 'gun'), places = of(work).guns, seated = parts.filter((p) => p.seat && !p.seat.open).flatMap(gunsAt);
      expect(parts.reduce((n, p) => n + p.men, 0)).toBe(all); expect(seated.length).toBe(Math.min(all, places.length));
      for (const q of seated) expect(Math.min(...places.map((p) => Math.hypot(p.x - q.x, p.z - q.z)))).toBeLessThan(0.02);
      /* the others stand in the open, before no work's guns */
      for (const q of parts.filter((p) => p.seat?.open).flatMap(gunsAt)) { expect(rise.over(q.x, q.z)).toBe(0); for (const f of forts) for (const p of f.guns) { const dx = q.x - p.x, dz = q.z - p.z, on = Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz; if (on > 0 && on < 200) expect(Math.abs(Math.cos(p.yaw) * dx + Math.sin(p.yaw) * dz)).toBeGreaterThan(3); } }
    }
  });
  it('when the 7th corps has gone, the 6th has the battery', () => {
    at(840); const guns = partsOf('ru-6-corps').filter((p) => p.kind === 'gun' && p.seat && !p.seat.open).flatMap(gunsAt), places = of('kurgan-battery').guns;
    expect(guns.length).toBe(18); for (const q of guns) expect(Math.min(...places.map((p) => Math.hypot(p.x - q.x, p.z - q.z)))).toBeLessThan(0.02);
    expect(garrisons().filter((q) => q.id === 'ru-6-corps').length).toBe(1);
  });
});

describe('the men', () => {
  it('a battalion to each flèche and one to Raevsky\'s battery', () => {
    at(450); expect(garrisons().filter((q) => q.id === 'ru-2-comb-gren').length).toBe(3); expect(garrisons().filter((q) => q.id === 'ru-7-corps').length).toBe(1);
  });
  it('its front rank stands on the step and looks over the parapet; nobody stands in the bank, on its crest or in another man', () => {
    at(450);
    for (const { part, pose } of garrisons().filter((q) => q.id !== 'ru-gorchakov-shevardino')) {
      const extras = (part.spec.officers ?? 0) + partyOf(part.spec.colours), men = [...Array.from({ length: part.men }, (_, n) => n), ...Array.from({ length: extras }, (_, k) => -1 - k)].map((n) => world(pose, n)), fires = men.filter((q) => q.kind === POST_KIND.low);
      expect(fires.length).toBeGreaterThan(12); expect(fires.length).toBe(pose.post!.fire);
      for (const q of fires) {
        const s = Math.sin(q.yaw), c = Math.cos(q.yaw); expect(Math.abs(rise.over(q.x, q.z) - STEP)).toBeLessThan(0.16);
        let top = 0; for (let d = 0.3; d < 2.4; d += 0.1) top = Math.max(top, rise.over(q.x + s * d, q.z - c * d));
        expect(top - STEP).toBeGreaterThan(0.9); expect(top - STEP).toBeLessThan(1.52);
      }
      for (const q of men) expect(rise.over(q.x, q.z)).toBeLessThan(STEP + 0.2);
      const bad: string[] = []; for (let i = 0; i < men.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(men[i]!.x - men[j]!.x, men[i]!.z - men[j]!.z) < 0.4) bad.push(`${part.row} ${i} ${j} kinds ${men[i]!.kind} ${men[j]!.kind} at ${men[i]!.x.toFixed(2)},${men[i]!.z.toFixed(2)} ${men[j]!.x.toFixed(2)},${men[j]!.z.toFixed(2)}`);
      expect(bad).toEqual([]);
      /* nor among the guns: not before a barrel, not on the way to the limber */
      for (const p of forts.flatMap((f) => f.guns)) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw); expect(men.filter((q) => { const dx = q.x - p.x, dz = q.z - p.z, a = c * dx + s * dz, b = -(s * dx - c * dz); return Math.abs(a) < 2.2 && b > -2.4 && b < 9; }).length).toBe(0); }
    }
  });
  it('they are at their posts from the first minute, each turned to the enemy, and the same at every asking', () => {
    const { o, guns } = of('fleches'), where = { x: o.gorge.x - o.fx * 45, z: o.gorge.z - o.fz * 45, yaw: Math.atan2(o.fx, -o.fz) }, a = garrisonOf(o, guns, where, 417, 10, 4, 0.3)!, b = garrisonOf(o, guns, where, 417, 10, 4, 0.3)!;
    expect(a.row).toEqual(b.row); expect(a.fire + a.wait).toBe(417); expect(RANK[1] - RANK[0]).toBeGreaterThan(0.55);
    at(330); expect(garrisons().filter((q) => q.id === 'ru-2-comb-gren').length).toBe(3);
  });
  it('who falls there lies behind the parapet, not across it, and not under the feet of the others', () => {
    at(660); const men = garrisons().filter((q) => q.id === 'ru-7-corps').flatMap(({ part, pose }) => Array.from({ length: part.men }, (_, n) => world(pose, n)));
    const lost = (army as unknown as { fallen: Fallen[] }).fallen; let near = 0, under = 0;
    for (const e of lost) for (const { o } of forts) {
      if (Math.hypot(e.x - o.c.x, e.z - o.c.z) > 90) continue;
      const dir = e.variant ? 1 : -1, bodies = [0.1, 0.85, 1.55].map((d) => ({ x: e.x + Math.sin(e.yaw) * dir * d, z: e.z - Math.cos(e.yaw) * dir * d }));
      if (!e.alone && rise.over(e.x, e.z) > 0.2) near++;
      for (const q of bodies) for (const f of o.faces) { const u = (q.x - f.a.x) * f.ux + (q.z - f.a.z) * f.uz, off = (q.x - f.a.x) * f.nx + (q.z - f.a.z) * f.nz; if (u > 0 && u < f.len && off > -0.5 && off < 3.9) under++; }
    }
    expect(near).toBeGreaterThan(8); expect(under).toBeLessThan(5);
    const hit = lost.filter((e) => e.t > 420 * 60 && e.t < 700 * 60 && Math.hypot(e.x - 1070, e.z + 1180) < 90), on = hit.filter((e) => men.some((m) => Math.hypot(m.x - e.x - Math.sin(e.yaw) * (e.variant ? 0.85 : -0.85), m.z - e.z + Math.cos(e.yaw) * (e.variant ? 0.85 : -0.85)) < 0.3));
    expect(hit.length).toBeGreaterThan(10); expect(on.length).toBeLessThan(hit.length * 0.05 + 1);
  });
  it('no other body takes its place on the banks', () => {
    for (const min of [450, 540, 640, 700, 840, 930]) {
      at(min);
      for (const a of army.units) for (const p of a.parts as unknown as Part[]) {
        const q = crowd.pose(p.row); if (!q || q.formTo || q.form === 'posts' || p.kind === 'skirm' || p.kind === 'crew' || p.seat || !['halt', 'order', 'fire'].includes(q.gait)) continue;
        for (const f of forts) if (Math.hypot(q.x - f.o.c.x, q.z - f.o.c.z) < 15) expect.fail(`${a.u.id} ${p.kind} stands in ${f.id} at ${min}`);
      }
    }
  });
  it('«Источник» names the book and says what is ours', () => {
    const note = ARMY_NOTES.find((n) => n.includes('Гассенди'))!; expect(note).toContain('с. 658–659'); expect(note).toContain('реконструкция'); expect(note).toContain('допущение');
  });
});

/* The Royal bastion of Smolensk, closed all round: which way it looks no outline says. Its guns stood with their muzzles to the town, for the page took the way from the
   nearest record. A work whose record names no guns has a whole crest. */
describe('a work closed all round', () => {
  it('its guns look where those look who hold it, and its garrison stands all along it', async () => {
    const ix = loadEra(era1812), m = readGrounds(GROUNDS['war-1812']).find((b) => b.battleId === 'smolensk')!, b = ix.battles.get('smolensk')!, { heights, marks } = await groundOf(m), s = new Ground(m, heights, marks); s.fitRiver();
    const f = b.features.find((q) => q.id === 'royal-bastion')!, work: Work = { kind: 'redoubt', ...s.toLocal(f.point!.lat, f.point!.lng), yaw: Math.PI / 5, trace: f.line!.map((p) => s.toLocal(p.lat, p.lng)), ...gunsTold(f.placed) };
    const c = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), a = new Army(b, s, c, ix, 1, [work]), o = outlinesOf(work)[0]!, guns = gunsOf(work)[0]!;
    /* Ney's corps came at it, by the plan of 16 August */
    const ney = b.units.find((u) => u.id === 'smol-fr-ney')!.positions.find((p) => p.state === 'attacking')!.coord, e = s.toLocal(ney.lat, ney.lng);
    expect(guns.length).toBe(12); expect(o.closed).toBe(true);
    for (const q of guns) expect(Math.sin(q.yaw) * (e.x - q.x) - Math.cos(q.yaw) * (e.z - q.z)).toBeGreaterThan(500);
    a.update(1080 * 60, new THREE.Vector3(1e6, 0, 0));
    const held = a.units.find((q) => q.u.id === 'smol-ru-26-bastion')!.parts.map((p) => c.pose(p.row)).find((q) => q?.form === 'posts')!, n = held.post!.fire;
    expect(n).toBeGreaterThan(200);
    const at = Array.from({ length: n + held.post!.wait }, (_, k) => world(held, k)).filter((q) => q.kind === POST_KIND.low);
    for (const face of o.faces) if (face.len > 60) expect(at.filter((q) => { const u = (q.x - face.a.x) * face.ux + (q.z - face.a.z) * face.uz, d = (face.a.x - q.x) * face.nx + (face.a.z - q.z) * face.nz; return u > 0 && u < face.len && Math.abs(d - RANK[0]) < 0.2; }).length).toBeGreaterThan(face.len / 6);
    expect(gunsOf({ x: 0, z: 0, yaw: 0, kind: 'lunette' })).toEqual([[]]);
  });
});
