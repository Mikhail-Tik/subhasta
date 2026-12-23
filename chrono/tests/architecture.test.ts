import { describe, expect, it } from 'vitest';
import { LIT_GLOW, PANE_GLOW, PRIMITIVES, expandArchitecture, type Piece } from '../src/field3d/room/architecture';
import { MATERIALS, partGeometry } from '../src/field3d/room/fabric';
import { paintSurface } from '../src/field3d/room/textures';
import { ratio } from './pace';
import type { FabricPart } from '../src/types/sandbox';

const house: FabricPart = {
  kind: 'box', at: [10, 0, -4], size: [24, 12, 14], turn: 30, material: 'plaster', tint: 0xd8b25a,
  dress: { style: 'classical', floors: 3, bays: 7, porch: true },
};
const izba: FabricPart = { kind: 'box', at: [0, 0, 0], size: [8, 4, 6], material: 'log', dress: { style: 'rus-wood', floors: 1, bays: 3, porch: true } };
const fort: FabricPart = { kind: 'box', at: [0, 0, 0], size: [40, 8, 3], material: 'mudbrick', dress: { style: 'urartian', crenels: true, roof: 'none' } };
const all: FabricPart[] = [
  house, izba, fort,
  { kind: 'box', at: [0, 0, 30], size: [16, 14, 12], material: 'brick', dress: { style: 'rus-stone', crenels: true } },
  { kind: 'box', at: [0, 0, 60], size: [20, 18, 14], material: 'plaster', dress: { style: 'tenement', roof: 'flat' } },
  { kind: 'box', at: [0, 0, 90], size: [8, 14, 16], material: 'brick', dress: { style: 'hanseatic', floors: 4 } },
  { kind: 'box', at: [0, 0, 120], size: [30, 12, 16], material: 'plaster', dress: { style: 'baroque', porch: true } },
  { kind: 'box', at: [0, 0, 150], size: [26, 9, 14], material: 'plaster', dress: { style: 'manor', porch: true, roof: 'hip' } },
  { kind: 'box', at: [0, 0, 180], size: [10, 6, 8], material: 'plaster', dress: { style: 'plain', roof: 'tent' } },
  { kind: 'box', at: [0, 0, 210], size: [6, 12, 6], material: 'log', dress: { style: 'rus-wood', crenels: true } },
  { kind: 'colonnade', at: [0, 0, 240], size: [30, 9, 1.1], material: 'marble', order: 'corinthian', count: 8 },
  { kind: 'arcade', at: [0, 0, 270], size: [40, 12, 3], material: 'travertine', count: 6, order: 'doric' },
  { kind: 'stair', at: [0, 0, 300], size: [6, 1.2, 3], material: 'stone', count: 7 },
  { kind: 'palisade', at: [0, 0, 330], size: [30, 4, 0.3], material: 'log', turn: 15 },
  { kind: 'mound', at: [0, 0, 360], size: [40, 6, 30], material: 'grass' },
  ...(['tuscan', 'doric', 'ionic', 'corinthian', 'urartian', 'post'] as const).map((order, i): FabricPart =>
    ({ kind: 'column', at: [i * 3, 0, 400], size: [0.8, 7, 0.8], material: order === 'post' || order === 'urartian' ? 'timber' : 'marble', order })),
];
const tris = (parts: Piece[]) => parts.reduce((n, p) => n + partGeometry(p).getAttribute('position').count / 3, 0);

describe('the architecture of a 1:1 scene', () => {
  it('expands the same parts into the same pieces on every run, and leaves the parts as they were', () => {
    const before = JSON.stringify(all);
    expect(JSON.stringify(expandArchitecture(all))).toBe(JSON.stringify(expandArchitecture(all)));
    expect(JSON.stringify(all)).toBe(before);
  });

  it('draws only primitives the fabric knows, in materials it knows, with finite sizes', () => {
    const out = expandArchitecture(all);
    expect(out.length).toBeGreaterThan(all.length * 5);
    for (const p of out) {
      expect(PRIMITIVES.has(p.kind)).toBe(true);
      expect(MATERIALS[p.material]).toBeDefined();
      expect(p.dress).toBeUndefined();
      for (const v of [...p.at, ...p.size]) expect(Number.isFinite(v)).toBe(true);
      expect(Math.min(...p.size)).toBeGreaterThan(0);
    }
  });

  it('dresses a box: its mass, a plinth, a cornice, windows with surrounds, a roof, a portico', () => {
    const out = expandArchitecture([house]);
    const mass = out.find((p) => p.kind === 'box' && p.size[0] === 24 && p.size[1] === 12);
    expect(mass?.material).toBe('plaster');
    const panes = out.filter((p) => p.material === 'glass');
    /* 7 bays on each long side, 4 on each short, 3 storeys, less the windows beside the door */
    expect(panes.length).toBeGreaterThanOrEqual(3 * 22 - 3);
    expect(panes.every((p) => p.glow === PANE_GLOW || p.glow === LIT_GLOW)).toBe(true);
    expect(panes.some((p) => p.glow === LIT_GLOW)).toBe(true);
    expect(out.some((p) => p.kind === 'box' && p.size[0] > 24.4 && p.at[1] > 11)).toBe(true);           // the cornice
    expect(out.some((p) => p.kind === 'box' && p.material === 'stone' && p.at[1] === 0)).toBe(true);   // the plinth
    expect(out.filter((p) => p.kind === 'gable' && p.material === 'tile').length).toBeGreaterThanOrEqual(2); // the roof, the portico's
    expect(out.filter((p) => p.kind === 'gable' && p.material === 'plaster').length).toBeGreaterThan(10);    // window pediments
    expect(out.some((p) => p.material === 'oak')).toBe(true);                                             // the door
    const shafts = out.filter((p) => p.kind === 'cylinder' && p.taper !== undefined && p.taper < 1);
    expect(shafts.length).toBeGreaterThanOrEqual(4 * 3);                                                   // a tetrastyle portico
  });

  it('turns the dressing with the box and washes the wall, not the white trims nor the glass', () => {
    const a = expandArchitecture([{ ...house, turn: 0, at: [0, 0, 0] }]);
    const b = expandArchitecture([{ ...house, turn: 90, at: [0, 0, 0] }]);
    expect(a.length).toBe(b.length);
    for (let i = 0; i < a.length; i++) {
      /* a turn of 90° about y takes (x, z) to (z, −x) */
      expect(b[i]!.at[0]).toBeCloseTo(a[i]!.at[2], 3);
      expect(b[i]!.at[2]).toBeCloseTo(-a[i]!.at[0], 3);
      expect(b[i]!.at[1]).toBeCloseTo(a[i]!.at[1], 6);
      expect(((b[i]!.turn ?? 0) - (a[i]!.turn ?? 0) + 360) % 360).toBeCloseTo(90, 6);
    }
    const out = expandArchitecture([house]);
    expect(out.filter((p) => p.material === 'glass').every((p) => p.tint === undefined)).toBe(true);
    expect(out.some((p) => p.material === 'plaster' && p.tint === house.tint)).toBe(true);
    expect(out.some((p) => p.material === 'plaster' && p.tint === undefined)).toBe(true);
    const brick = expandArchitecture([{ ...fort, tint: 0xa05a40 }]);
    expect(brick.filter((p) => p.material === 'mudbrick').every((p) => p.tint === 0xa05a40)).toBe(true);
  });

  it('builds a colonnade of `count` columns, an arcade of `count` arches, a stair of `count` steps', () => {
    const col = expandArchitecture([all[10]!]);
    const bases = col.filter((p) => p.kind === 'box' && Math.abs(p.size[0] - 1.35 * 1.1) < 1e-3);
    expect(bases.length).toBe(8);
    const arc = expandArchitecture([{ kind: 'arcade', at: [0, 0, 0], size: [40, 12, 3], material: 'travertine', count: 6 }]);
    expect(arc.filter((p) => p.roll !== undefined).length).toBe(6 * 9);                                   // nine voussoirs an arch
    const st = expandArchitecture([all[12]!]);
    expect(st.length).toBe(7);
    expect(Math.max(...st.map((p) => p.size[1]))).toBeCloseTo(1.2, 6);
    const pal = expandArchitecture([all[13]!]);
    expect(pal.filter((p) => p.kind === 'cone').length).toBe(100);
  });

  it('lays a log house in courses with the ends past the corners, and covers a log tower with a gallery and a tent', () => {
    const out = expandArchitecture([izba]);
    const logs = out.filter((p) => p.kind === 'cylinder' && p.roll === 90 && p.material === 'log');
    expect(logs.length).toBeGreaterThan(4 * 10);
    expect(Math.max(...logs.map((p) => p.size[1]))).toBeGreaterThan(8);
    expect(out.some((p) => p.material === 'shingle' && p.kind === 'gable')).toBe(true);
    const tower = expandArchitecture([all[9]!]);
    expect(tower.some((p) => p.kind === 'pyramid')).toBe(true);
    expect(tower.filter((p) => p.material === 'timber' && p.kind === 'cylinder').length).toBeGreaterThan(8);
  });

  it('stands an Urartian wall on a stepped plinth with stepped merlons and a rhythm of towers', () => {
    const out = expandArchitecture([fort]);
    expect(out.filter((p) => p.material === 'stone').length).toBe(3);
    expect(out.filter((p) => p.material === 'mudbrick' && p.size[1] > 8).length).toBeGreaterThanOrEqual(4);
    expect(out.filter((p) => p.material === 'mudbrick' && p.at[1] >= 8).length).toBeGreaterThan(60);
  });

  it('keeps a dressed scene light: a town house in a few thousand triangles, the whole sample well under the budget', () => {
    const one = tris(expandArchitecture([house]));
    expect(one).toBeLessThan(12000);
    expect(tris(expandArchitecture(all))).toBeLessThan(150000);
  });

  it('draws a mound as a smooth hill and washes a tinted part', () => {
    const g = partGeometry({ kind: 'mound', at: [0, 0, 0], size: [20, 4, 10], material: 'grass' });
    g.computeBoundingBox();
    expect(g.boundingBox!.max.y).toBeGreaterThan(3.8);
    expect(g.boundingBox!.max.x).toBeCloseTo(10, 3);
    expect(g.boundingBox!.max.z).toBeCloseTo(5, 3);
    const plain = partGeometry({ kind: 'box', at: [0, 2, 0], size: [2, 2, 2], material: 'plaster' }).getAttribute('color');
    const red = partGeometry({ kind: 'box', at: [0, 2, 0], size: [2, 2, 2], material: 'plaster', tint: 0xa03020 }).getAttribute('color');
    expect(red.getX(0) / plain.getX(0)).toBeGreaterThan(red.getZ(0) / plain.getZ(0) * 3);
    /* a wall on the ground is darker at its foot */
    const wall = partGeometry({ kind: 'box', at: [0, 0, 0], size: [4, 3, 0.5], material: 'plaster' });
    const pos = wall.getAttribute('position'), c = wall.getAttribute('color');
    let foot = 0, head = 0;
    for (let i = 0; i < pos.count; i++) (pos.getY(i) < 0.01 ? (foot = Math.max(foot, c.getX(i))) : (head = Math.max(head, c.getX(i))));
    expect(foot).toBeLessThan(head * 0.8);
  });

  it('closes a roof and turns its faces out', () => {
    for (const hip of [false, true]) {
      const g = partGeometry({ kind: 'gable', at: [0, 0, 0], size: [6, 2, 10], material: 'tile', hip } as Piece);
      const p = g.getAttribute('position'), n = g.getAttribute('normal');
      for (let i = 0; i < p.count; i += 3) {
        const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 - 2 / 3;
        const cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
        expect(n.getX(i) * cx + n.getY(i) * cy + n.getZ(i) * cz).toBeGreaterThan(0);
      }
    }
  });
});

describe('the new painted surfaces', () => {
  it('paint logs, shingles, thatch, white limestone and sand with a real pattern and relief, in good time', () => {
    for (const kind of ['log', 'shingle', 'thatch', 'limestone', 'sand', 'books'] as const) {
      const s = paintSurface(kind, 64)!;
      expect(s).not.toBeNull();
      let sum = 0, sq = 0, tilt = 0;
      for (let i = 0; i < 64 * 64; i++) {
        const l = (s.albedo[i * 4]! + s.albedo[i * 4 + 1]! + s.albedo[i * 4 + 2]!) / 3;
        sum += l; sq += l * l;
        tilt += Math.abs(s.normal[i * 4]! - 128) + Math.abs(s.normal[i * 4 + 1]! - 128);
      }
      const mean = sum / 4096, sd = Math.sqrt(sq / 4096 - mean * mean);
      expect(mean).toBeGreaterThan(40);
      expect(sd).toBeGreaterThan(4);               // not one flat colour
      expect(tilt / 4096).toBeGreaterThan(2);       // the normal map has relief
      /* 4.4–5.8 reference works here (tests/pace.ts); 15 holds on a loaded machine and fails a code four times slower */
      const u = ratio(() => paintSurface(kind, 1024));
      expect(u, `${kind}: ${u.toFixed(1)} reference works`).toBeLessThan(15);
    }
  });
});
