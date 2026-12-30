/* A field is not ruled (BOARD L-127). Every field was cut into strips of one breadth with straight balks, and from above it read as a sheet of lined paper. Here the shader's own
   reckoning is run as it stands: each strip has its own breadth, the balks bend and draw together, and the grass, the furrows and the paint still ask one and the same place. */
import { describe, expect, it } from 'vitest';
import { LAND_GLSL, STRIP_GLSL } from '../src/field3d/cover';
import { grassVertexShader } from '../src/field3d/trees';

const h1 = (x: number, y: number): number => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
type Pick = { stripBend(a: number, q: number): number; balkAt(i: number, a: number, w: number, q: number): number; balkSwells(i: number, a: number, q: number): number; fieldSwells(x: number, z: number): number };
const js = [...STRIP_GLSL.matchAll(/^float (stripBend|balkAt|balkSwells|fieldSwells)\(([^)]*)\) \{(.*)\}$/gm)].map((m) => `const ${m[1]} = (${m[2]!.replace(/float /g, '')}) => {${m[3]!.replace(/float /g, 'const ').replace(/h1\(vec2\(/g, 'h1((')}};`);
const { stripBend, balkAt, balkSwells, fieldSwells } = new Function('h1', 'sin', 'fract', `${js.join('\n').replace(/h1\(\((.*?), (q \* 61\.0)\)\)/, 'h1($1, $2)')} return { stripBend, balkAt, balkSwells, fieldSwells };`)(h1, Math.sin, (v: number) => v - Math.floor(v)) as Pick;
const fields = Array.from({ length: 40 }, (_, k) => ({ q: h1(k, 3.3), w: 6.5 + 7 * h1(k, 9.1), from: Math.round((h1(k, 5) - 0.5) * 1200) }));

describe('the strips of a field', () => {
  it('are of many breadths: no two neighbours of one, none a thread, none as broad as two', () => {
    let alike = 0, all = 0; const seen: number[] = [];
    for (const f of fields) for (let i = f.from; i < f.from + 40; i++) {
      const at = [0, 1, 2].map((k) => balkAt(i + k, i * 3.7, f.w, f.q)), a = at[1]! - at[0]!, b = at[2]! - at[1]!;
      seen.push(a); all++; if (Math.abs(a - b) * f.w < 0.15) alike++;
    }
    expect(Math.min(...seen)).toBeGreaterThan(0.25); expect(Math.max(...seen)).toBeLessThan(1.75);
    expect(alike / all).toBeLessThan(0.05);
    const mean = seen.reduce((s, v) => s + v, 0) / seen.length, sd = Math.sqrt(seen.reduce((s, v) => s + (v - mean) ** 2, 0) / seen.length);
    expect(mean).toBeCloseTo(1, 1); expect(sd).toBeGreaterThan(0.12);
  });
  it('have balks that keep their order: the nearest number and the next that way are the strip’s two sides', () => {
    for (const f of fields) for (let i = f.from; i < f.from + 40; i++) for (let a = -400; a <= 400; a += 57) expect(Math.abs(balkAt(i, a, f.w, f.q) - i)).toBeLessThan(0.5);
  });
  it('bend by metres over the length of a field, gently, and no two fields alike', () => {
    const reach: number[] = [];
    for (const f of fields) {
      const line = Array.from({ length: 81 }, (_, k) => stripBend(k * 5, f.q)), chord = (k: number): number => line[0]! + (line[80]! - line[0]!) * k / 80;
      reach.push(Math.max(...line.map((v, k) => Math.abs(v - chord(k)))));
      for (let k = 1; k < 81; k++) expect(Math.abs(line[k]! - line[k - 1]!) / 5).toBeLessThan(0.26);       /* never more than some fourteen degrees */
    }
    expect(Math.min(...reach)).toBeGreaterThan(2); expect(Math.max(...reach)).toBeLessThan(25);
    expect(new Set(reach.map((v) => v.toFixed(1))).size).toBeGreaterThan(25);
  });
  it('have balks now broad, now narrow, never gone', () => {
    const all = fields.flatMap((f) => Array.from({ length: 200 }, (_, k) => 0.35 + balkSwells(f.from + (k % 9), k * 2, f.q)));
    expect(Math.min(...all)).toBeGreaterThan(0.15); expect(Math.max(...all)).toBeLessThan(0.8); expect(Math.max(...all) / Math.min(...all)).toBeGreaterThan(3);
    const broad = Array.from({ length: 900 }, (_, k) => 1.6 + fieldSwells((k % 30) * 41, Math.floor(k / 30) * 37));
    expect(Math.min(...broad)).toBeGreaterThan(1); expect(Math.max(...broad)).toBeLessThan(2.7); expect(Math.max(...broad) - Math.min(...broad)).toBeGreaterThan(1);
  });
  it('are asked of one place by the paint and by the grass, and the furrows run with the bend', () => {
    expect(LAND_GLSL).toContain('st.cut + scatter'); expect(grassVertexShader()).toContain('bool balk = st.cut < 0.45');
    for (const s of [LAND_GLSL, grassVertexShader().replace(STRIP_GLSL, '')]) expect(s).not.toMatch(/fract\(st\.s/);
    expect(STRIP_GLSL).toMatch(/st\.s = dot\(p, ax\) \+ stripBend\(st\.along, q\);/);
  });
});
