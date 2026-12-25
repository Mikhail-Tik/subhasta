/* BOARD L-63: a man of the ranks from a few steps — buttons and straps only where the plate's source names them, belts that lie on the coat, and no
   triangle or draw call for the folds. */
import { describe, expect, it } from 'vitest';
import uniforms from '../src/data/eras/1812/uniforms.generated.json';
import { B, Builder, cutKey, cutOf, HAIR, horseAndRider, horseBody, infantryman, officer, P, PLAIN } from '../src/field3d/geometry';
import { field, reach, along } from '../src/field3d/shared/form';
import { BIT, BODY, CREST, EYE, SPINE } from '../src/field3d/shared/horseform';
import { CROSS, COAT, CUIRASS, lapped, napGlsl, napMain, plateEdge, ROWS, strapOf } from '../src/field3d/shared/nap';
import type { UniformPlate } from '../src/types/chronoglobe';

const plates = uniforms as unknown as UniformPlate[], plate = (id: string): UniformPlate => plates.find((p) => p.id === id)!;
type G = ReturnType<typeof infantryman>;
const at = (g: G, pick: (part: number, bone: number, mark: number) => boolean): [number, number, number][] => {
  const [pos, part, bone, tint] = ['position', 'part', 'bone', 'tint'].map((n) => g.getAttribute(n)), out: [number, number, number][] = [];
  for (let i = 0; i < pos!.count; i++) if (pick(part!.getX(i), bone!.getX(i), tint!.getY(i))) out.push([pos!.getX(i), pos!.getY(i), pos!.getZ(i)]);
  return out;
};

describe('the coat by its source', () => {
  it('is buttoned in two rows only where the plate says double-breasted or of the infantry\'s cut', () => {
    for (const p of plates) expect(lapped(p), p.id).toBe(p.drawing.body === 'coatee' && /двубортн|пехотного покроя/i.test(p.parts.filter((x) => x.part === 'coat').map((x) => x.text).join(' ')));
    expect(lapped(plate('ru-grenadier-1807'))).toBe(true);
    expect(lapped(plate('ru-foot-artillery-1812'))).toBe(true);
    expect(lapped(plate('fr-fusilier'))).toBe(false);
    expect(lapped(null)).toBe(false);
  });
  it('takes the shoulder straps\' colour from the plate\'s words, and none where it has none', () => {
    expect(strapOf(plate('ru-grenadier-1807'))).toBe('#b22b2b');
    expect(strapOf(plate('ru-foot-artillery-1812'))).toBe('#b22b2b');
    expect(strapOf(plate('fr-fusilier'))).toBeNull();
    expect(strapOf(undefined)).toBeNull();
  });
  it('keeps the old key of a coat of which nothing more is said', () => {
    expect(cutKey(PLAIN)).toBe('00010');
    expect(cutKey({ ...PLAIN, lapped: false, straps: false })).toBe('00010');
    expect(cutKey({ ...PLAIN, lapped: true })).not.toBe(cutKey({ ...PLAIN, straps: true }));
  });
});

describe('the figure', () => {
  const cut = { ...cutOf(plate('ru-grenadier-1807').drawing), lapped: true, straps: true };
  it('says of its coat what lies on it: two belts, two rows; an officer has no belts', () => {
    const marks = (g: G): Set<number> => new Set(at(g, (part, bone, mark) => part === P.coat && bone === B.torso && mark > 4).map(() => 1));
    expect(marks(infantryman('hero', 'kiver', { cut })).size).toBe(1);
    expect(at(infantryman('hero', 'kiver', { cut }), (part, bone, mark) => part === P.coat && bone === B.torso && mark !== COAT.lapped)).toHaveLength(0);
    expect(at(infantryman('hero', 'shako', {}), (part, bone, mark) => part === P.coat && bone === B.torso && mark !== COAT.belted)).toHaveLength(0);
    expect(at(officer('hero', 'kiver', { cut }), (part, bone, mark) => part === P.coat && bone === B.torso && mark !== COAT.plain)).toHaveLength(0);
  });
  it('wears the straps on the shoulders, over the belts, on both sides', () => {
    for (const d of ['hero', 'near'] as const) {
      const s = at(infantryman(d, 'kiver', { cut }), (part, _b, mark) => part === P.epaulettes && mark === COAT.strap);
      expect(s.length, d).toBeGreaterThan(15);
      expect(s.filter(([x]) => x > 0)).toHaveLength(s.length / 2);
      for (const [x, y] of s) { expect(Math.abs(x)).toBeGreaterThan(0.07); expect(y).toBeGreaterThan(1.43); expect(y).toBeLessThan(1.485); }
    }
    expect(at(infantryman('hero', 'kiver', {}), (part) => part === P.epaulettes)).toHaveLength(0);
  });
  it('has its cross belts outside the coat all along the breast: between two of their points too', () => {
    const g = infantryman('hero', 'kiver', { cut }), idx = g.getIndex()!, [pos, part, bone] = ['position', 'part', 'bone'].map((n) => g.getAttribute(n));
    const tri = (which: number): number[][] => { const out: number[][] = []; for (let t = 0; t < idx.count; t += 3) { const v = [0, 1, 2].map((k) => idx.getX(t + k)); if (v.every((i) => part!.getX(i) === which && bone!.getX(i) === B.torso)) out.push(v); } return out; };
    /* the most forward point of the triangles at (x, y) */
    const front = (list: number[][], x: number, y: number): number => {
      let best = Infinity;
      for (const v of list) {
        const [a, b, c] = v.map((i) => [pos!.getX(i), pos!.getY(i), pos!.getZ(i)] as const), D = (b![1] - c![1]) * (a![0] - c![0]) + (c![0] - b![0]) * (a![1] - c![1]); if (Math.abs(D) < 1e-12) continue;
        const u = ((b![1] - c![1]) * (x - c![0]) + (c![0] - b![0]) * (y - c![1])) / D, w = ((c![1] - a![1]) * (x - c![0]) + (a![0] - c![0]) * (y - c![1])) / D;
        if (u >= 0 && w >= 0 && u + w <= 1) best = Math.min(best, a![2] * u + b![2] * w + c![2] * (1 - u - w));
      }
      return best;
    };
    const coat = tri(P.coat), belt = tri(P.belts); let seen = 0;
    for (const s of [-1, 1]) for (let i = 1; i < 40; i++) for (const off of [-0.7, 0, 0.7]) {
      const t = 0.08 + (i / 40) * 0.8, x = s * (-CROSS.shoulder[0] + (CROSS.hip[0] + CROSS.shoulder[0]) * t) + off * CROSS.half * 0.89, y = CROSS.shoulder[1] + (CROSS.hip[1] - CROSS.shoulder[1]) * t + s * off * CROSS.half * 0.44;
      const c = front(coat, x, y), b = front(belt, x, y); if (!Number.isFinite(c) || !Number.isFinite(b) || c > -0.02) continue;
      seen++; expect(b, `${x.toFixed(3)}, ${y.toFixed(3)}`).toBeLessThan(c);
    }
    expect(seen).toBeGreaterThan(150);
  });
});

describe('what the fragment draws', () => {
  it('has its buttons on the breast, between the collar and the waist, and no backtick or reserved word in it', () => {
    expect(ROWS.y[0]).toBeLessThan(1.44); expect(ROWS.y[1]).toBeGreaterThan(0.99); expect(ROWS.x[0]).toBeGreaterThan(ROWS.x[1]);
    for (const src of [napGlsl(B, P), napMain(B, P)]) {
      expect(src).not.toMatch(/`|undefined|NaN|\bcast\b/);
      for (const [all, a, b] of src.matchAll(/(?:smoothstep|npDown)\((-?[\d.]+), (-?[\d.]+),/g)) expect(Number(a), all).toBeLessThan(Number(b));   // (else undefined)
      expect([...src].filter((c) => c === '(')).toHaveLength([...src].filter((c) => c === ')').length);
      expect([...src].filter((c) => c === '{')).toHaveLength([...src].filter((c) => c === '}').length);
    }
  });
});

/* BOARD L-64: the horse of the field from a few steps — its skin lies on its own form, and what the fragment paints is where the figure has it */
describe('the horse close by', () => {
  const built = (d: 'hero' | 'near'): Builder => { const b = new Builder(); horseBody(b, d); return b; };
  const spots = (b: Builder, pick: (i: number) => boolean): [number, number, number][] => b.part.flatMap((_, i) => (pick(i) ? [[b.pos[i * 3]!, b.pos[i * 3 + 1]!, b.pos[i * 3 + 2]!] as [number, number, number]] : []));
  it('a ray from inside the form stops on its skin and neither short of it nor beyond', () => {
    for (let t = 0; t <= 1; t += 0.05) for (let a = 0; a < 6.28; a += 0.3) {
      const { p, y, z } = along(SPINE, t), dx = Math.sin(a), up = Math.cos(a), d = reach(BODY, p, dx, up * -z, up * y, 0.6);
      if (d < 0.6) expect(Math.abs(field(BODY, p[0] + dx * d, p[1] + up * -z * d, p[2] + up * y * d)), `${t.toFixed(2)} ${a.toFixed(1)}`).toBeLessThan(0.002);
    }
  });
  it('the eyes, the rings of the bit and the edges of the cuirass are where they are painted', () => {
    for (const d of ['hero', 'near'] as const) {
      const b = built(d), eyes = spots(b, (i) => b.part[i] === P.boots && b.bone[i] === B.hhead).filter((q) => Math.hypot(Math.abs(q[0]) - EYE[0], q[1] - EYE[1], q[2] - EYE[2]) < 0.03);
      for (const s of [-1, 1]) expect(eyes.filter((q) => q[0] * s > 0).length, d).toBeGreaterThan(10);
    }
    const b = built('hero'), ring = spots(b, (i) => b.part[i] === P.steel && b.bone[i] === B.hhead); expect(ring.length).toBeGreaterThan(20);
    for (const q of ring) expect(Math.hypot(q[1] - BIT[1], q[2] - BIT[2])).toBeLessThan(0.0245);
    /* the rider's trunk is shaded as a man's on foot: 0.76 m lower */
    for (const d of ['hero', 'near'] as const) {
      const plate = at(horseAndRider(d, 'helmet', { cuirass: true }), (part) => part === P.armour).map((q) => ({ y: q[1] - 0.76, ...plateEdge(q[0], q[2] - 0.05) }));
      for (const q of plate) { expect(q.y).toBeGreaterThan(q.low - 0.003); expect(q.y).toBeLessThan(q.top + 0.003); }
      for (const edge of ['top', 'low'] as const) expect(plate.filter((q) => Math.abs(q.y - q[edge]) < 0.003).length, `${d} ${edge}`).toBeGreaterThan(11);
    }
    /* the edge above: hollowed at the neck, highest where the straps begin, lowest under the arm; below — to a point before */
    const edge = (a: number) => plateEdge(Math.sin(a), -Math.cos(a)); expect(edge(0.45).top).toBeGreaterThan(edge(0).top + 0.004); expect(edge(0).top).toBeGreaterThan(edge(1.57).top + 0.07); expect(edge(0).low).toBeLessThan(edge(1).low - 0.02);
    expect(CUIRASS.low).toBeGreaterThan(0.97);
  });
  it('the mane stands on the crest and is seen from both sides', () => {
    for (const d of ['hero', 'near'] as const) {
      const b = built(d), hair = spots(b, (i) => b.bone[i] === B.neck && b.mark[i] === HAIR);
      expect(hair.filter((q) => q[0] < -0.01).length, d).toBeGreaterThan(9); expect(hair.filter((q) => q[0] > 0.05).length, d).toBeGreaterThan(9);
      for (const q of hair) expect(field(BODY, ...q), `${d} ${q.map((v) => v.toFixed(2)).join(' ')}`).toBeGreaterThan(0);
    }
    expect(CREST.length).toBeGreaterThan(3);
  });
  it('lays no triangle without size', () => {
    for (const d of ['hero', 'near'] as const) {
      const g = horseAndRider(d, 'helmet'), pos = g.getAttribute('position'), idx = g.index!; let flat = 0;
      for (let i = 0; i < idx.count; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => { const j = idx.getX(i + k); return `${pos.getX(j).toFixed(5)} ${pos.getY(j).toFixed(5)} ${pos.getZ(j).toFixed(5)}`; }); if (a === b || b === c || a === c) flat++; }
      expect(flat, d).toBe(0);
    }
  });
});
