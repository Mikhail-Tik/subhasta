/* The army's horse and rider near the eye (field3d/geometry.ts, crowd.ts), and which figures the eye is given (crowd.ts, drill.ts). */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Crowd, seedOf, type Formation, type UnitSpec } from '../src/field3d/crowd';
import { extentOf, oslotOf, slotOf, type Lines } from '../src/field3d/drill';
import { B, Builder, HAIR, HORSE, P, PLAIN, horseAndRider, horseBody, rider } from '../src/field3d/geometry';

const built = (f: (b: Builder) => void): Builder => { const b = new Builder(); f(b); return b; };
const triangles = (b: Builder, part: number): number[][] => { const out: number[][] = []; for (let i = 0; i < b.idx.length; i += 3) { const t = [b.idx[i]!, b.idx[i + 1]!, b.idx[i + 2]!]; if (t.every((v) => b.part[v] === part)) out.push(t); } return out; };

describe('the horse and rider of the fields', () => {
  it('costs no more than the figure it replaced', () => {
    for (const [detail, most] of [['hero', 5666], ['near', 3794], ['far', 620]] as const) {
      const g = horseAndRider(detail, 'helmet');
      for (const q of [g, horseAndRider(detail, 'helmet', { cuirass: true }), horseAndRider(detail, 'kiver', { cuirass: true, cut: { ...PLAIN, dark: true } })]) expect(q.index!.count / 3, detail).toBeLessThanOrEqual(most);
      const p = g.getAttribute('position'), n = g.getAttribute('normal'), t = g.getAttribute('tint');
      for (let i = 0; i < p.count; i++) {
        expect(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))).toBe(true);
        expect(Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1)).toBeLessThan(0.02);
        expect(t.getX(i)).toBeGreaterThanOrEqual(0); expect(t.getX(i)).toBeLessThanOrEqual(1);
      }
    }
  });
  it('one skin runs over the root of the neck and over every joint of the legs', () => {
    for (const detail of ['hero', 'near'] as const) {
      const b = built((x) => horseBody(x, detail)), seen = new Set(triangles(b, P.hide).map((t) => [...new Set(t.map((v) => b.bone[v]!))].sort((x, y) => x - y).join('-')));
      const joint = (x: number, y: number): string => (x < y ? `${x}-${y}` : `${y}-${x}`);
      for (const [x, y] of [[B.body, B.neck], [B.legFL, B.legFLlow], [B.legFR, B.legFRlow], [B.legHL, B.legHLlow], [B.legHR, B.legHRlow], [B.legFLlow, B.hoofFL], [B.legFRlow, B.hoofFR], [B.legHLlow, B.hoofHL], [B.legHRlow, B.hoofHR]] as const) expect(seen.has(joint(x, y)), `${detail}: ${x}-${y}`).toBe(true);
    }
  });
  it('the knees and fetlocks bend where the shader bends them', () => {
    const b = built((x) => horseBody(x, 'hero'));
    for (const [up, low, L] of [[B.legFR, B.legFRlow, HORSE.fore], [B.legHR, B.legHRlow, HORSE.hind]] as const) {
      const y = (bone: number, pick: (...v: number[]) => number): number => pick(...b.bone.flatMap((q, i) => (q === bone && b.part[i] === P.hide ? [b.pos[i * 3 + 1]!] : [])));
      expect(y(up, Math.min)).toBeGreaterThan(L.knee - 0.01); expect(y(low, Math.max)).toBeLessThan(L.knee + 0.1);
      expect(y(low, Math.min)).toBeGreaterThan(L.fetlock - 0.05);
    }
  });
  it('the reins run from the withers to the bridle hand', () => {
    const b = built((x) => rider(x, 'hero', 'helmet', PLAIN));
    const reins = triangles(b, P.belts).filter((t) => { const q = new Set(t.map((v) => b.bone[v])); return q.has(B.neck) && q.has(B.foreArmL); });
    expect(reins.length).toBeGreaterThan(4);
    const hand = b.bone.flatMap((q, i) => (q === B.foreArmL && b.part[i] === P.skin ? [[b.pos[i * 3]!, b.pos[i * 3 + 1]!, b.pos[i * 3 + 2]!]] : []));
    for (const v of new Set(reins.flat().filter((i) => b.bone[i] === B.foreArmL))) expect(Math.min(...hand.map((h) => Math.hypot(h[0]! - b.pos[v * 3]!, h[1]! - b.pos[v * 3 + 1]!, h[2]! - b.pos[v * 3 + 2]!)))).toBeLessThan(0.08);
  });
  it('the rider is one skin over his elbows and knees, and his shoulder runs into the breast', () => {
    for (const detail of ['hero', 'near'] as const) for (const cut of [PLAIN, { ...PLAIN, kaftan: true }]) {
      const b = built((x) => rider(x, detail, 'helmet', cut)), pos = (i: number): THREE.Vector3 => new THREE.Vector3(b.pos[i * 3]!, b.pos[i * 3 + 1]!, b.pos[i * 3 + 2]!);
      const coat = triangles(b, P.coat).map((t) => new Set(t.map((v) => b.bone[v])));
      for (const [up, low] of [[B.upperArmL, B.foreArmL], [B.upperArmR, B.foreArmR]] as const) expect(coat.filter((q) => q.has(up) && q.has(low)).length, detail).toBeGreaterThan(9);
      /* from the hip to the foot no gap: the breeches reach into the boot, or the trousers to the shoe */
      const y = (part: number): number[] => b.part.flatMap((q, i) => (q === part && b.bone[i] === B.body ? [pos(i).y] : []));
      expect(Math.max(...y(P.trousers))).toBeGreaterThan(cut.kaftan ? 1.6 : 1.7); expect(Math.min(...y(P.trousers))).toBeLessThan(Math.max(...y(P.boots)) - 0.03); expect(Math.min(...y(P.boots))).toBeGreaterThan(1.0);
      /* the heads of the sleeves lie on the breast: a point of each inside the coat's outline */
      for (const s of [-1, 1]) { const head = b.part.flatMap((q, i) => (q === P.coat && b.bone[i] === (s < 0 ? B.upperArmL : B.upperArmR) && pos(i).y > 2.15 ? [pos(i).x * s] : [])); expect(Math.min(...head), detail).toBeLessThan(0.14); expect(Math.max(...head), detail).toBeLessThan(0.24); }
    }
  });
  it('a cuirass leaves the neck and the arms free and hangs on two straps of scales, black on the Russian one', () => {
    for (const dark of [false, true]) {
      const b = built((x) => rider(x, 'hero', 'helmet', { ...PLAIN, ...(dark ? { dark } : {}) }, { cuirass: true })), of = (part: number) => b.part.flatMap((q, i) => (q === part && b.bone[i] === B.torso ? [[b.pos[i * 3]!, b.pos[i * 3 + 1]!, b.pos[i * 3 + 2]!]] : []));
      const over = of(dark ? P.armour : P.metal).filter((q) => q[1]! > 2.15); for (const s of [-1, 1]) expect(over.filter((q) => q[0]! * s > 0.05).length).toBeGreaterThan(9);
      const plate = of(P.armour).filter((q) => q[1]! < 2.14); expect(plate.filter((q) => Math.abs(q[0]!) > 0.18 && q[1]! > 2.04).length).toBe(0); expect(plate.length).toBeGreaterThan(90);
    }
  });
  it('the mane and the tail are hair, the hooves are not', () => {
    const b = built((x) => horseBody(x, 'near'));
    for (let i = 0; i < b.bone.length; i++) {
      if (b.bone[i] === B.tail) expect(b.mark[i]).toBe(HAIR);
      if (b.bone[i] === B.hoofFL && b.part[i] === P.boots) expect(b.mark[i]).not.toBe(HAIR);
    }
  });
});

describe('the figure each man is given', () => {
  const horse: UnitSpec = { id: 'h', kind: 'horse', men: 240, files: 120, ranks: 2, fileSpacing: 1, rankSpacing: 3, columnFiles: 24, stride: 1.7, palette: 0 } as UnitSpec;
  it('no man of a formation stands outside the ground it is said to cover', () => {
    const lines: Lines[] = [{ files: 100, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 50, crewPerGun: 8, men: 300 }, { files: 12, ranks: 1, fileSpacing: 14, rankSpacing: 1, columnFiles: 12, crewPerGun: 11, men: 48 }, { ...horse, crewPerGun: 8 }];
    for (const g of lines) for (const form of ['line', 'column', 'open', 'march', 'crew', 'team', 'escort'] as Formation[]) for (const share of [1, 0.6, 0.05]) {
      if (form === 'team' && g.men !== 48) continue;
      const men = form === 'crew' || form === 'escort' ? g.crewPerGun * g.files : g.men, alive = Math.ceil(men * share), [x0, x1, z0, z1] = extentOf(form, alive, g);
      for (let n = 0; n < alive; n++) { const s = slotOf(form, n, seedOf(3, n), alive, g), at = `${form} ${n}/${alive}`; expect(s.x, at).toBeGreaterThanOrEqual(x0); expect(s.x, at).toBeLessThanOrEqual(x1); expect(s.z, at).toBeGreaterThanOrEqual(z0); expect(s.z, at).toBeLessThanOrEqual(z1); }
    }
    expect(oslotOf('open', 0, 6, 100, lines[0]!)).toBeNull();
  });
  it('a rider at the end of a wide open order stands before the eye as a figure, not as a flat picture', () => {
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
    const row = crowd.add(horse), g: Lines = { ...horse, crewPerGun: 8 };
    crowd.set(row, { x: 0, z: 0, yaw: 0, form: 'open', gait: 'halt', odometer: 0, alive: 1 });
    const last = slotOf('open', 239, seedOf(row, 239), 240, g), eye = new THREE.PerspectiveCamera(); eye.position.set(last.x + 5, 1.7, last.z);
    crowd.update(eye, 0);
    expect(last.x).toBeGreaterThan(150);           /* the unit's own point is far beyond the distance of the near figures, 95 m (L-128: an open order is no wider than 190 m of foot) */
    expect(crowd.drawn.hero).toBeGreaterThan(0);
    crowd.set(row, { x: 0, z: 0, yaw: 0, form: 'line', formTo: 'open', blend: 0.9, toX: 0, toZ: 0, gait: 'halt', odometer: 0, alive: 1 });
    crowd.update(eye, 0);
    expect(crowd.drawn.hero + crowd.drawn.near + crowd.drawn.mid).toBeGreaterThan(0);
  });
});
