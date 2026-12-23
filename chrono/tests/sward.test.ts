/* BOARD L-25: the open ground of the 1:1 scenes is a meadow of its season, not a lawn (field3d/room/land.ts, core/season.ts). */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dryness } from '../src/core/season';
import { brimsOf, moundAt, SWARD_GLSL, TRODDEN_GLSL } from '../src/field3d/room/land';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { buildRoads } from '../src/field3d/room/streets';

const day = (m: number, d: number): number => m * 30.4 - 30 + d;

describe('the meadow of a scene', () => {
  it('is green in June, burnt by the autumn of 1812, straw before the snow — and turns without a jump', () => {
    expect(dryness(day(6, 9))).toBeLessThan(0.05);
    expect(dryness(day(9, 14))).toBeGreaterThan(0.5); expect(dryness(day(10, 24))).toBeGreaterThan(dryness(day(9, 14)));
    expect(dryness(day(7, 20))).toBeLessThan(0.35); expect(dryness(day(1, 15))).toBeGreaterThan(0.8);
    let last = dryness(1);
    for (let d = 2; d <= 366; d++) { const k = dryness(d); expect(k).toBeGreaterThanOrEqual(0); expect(k).toBeLessThanOrEqual(1); expect(Math.abs(k - last), String(d)).toBeLessThan(0.05); last = k; }
  });
  it('is one rule for the ground and for the blades that stand on it, and leaves a palace’s lawns alone', () => {
    expect(SWARD_GLSL).toMatch(/vec3 sward\(vec2 p, float near\)/);
    const ground = readFileSync('src/field3d/room/fabric.ts', 'utf8'), blades = readFileSync('src/field3d/room/land.ts', 'utf8');
    expect(ground).toMatch(/wild \? '\\n#define GROUND_SWARD\\n' \+ SWARD_GLSL : ''/); expect(ground).toMatch(/const wild = !built\?\.groups\.length;/);
    expect(blades).toMatch(/vec3 sw = sward\(at, 1\.\);/);
  });
});

describe('BOARD L-26: bare ground', () => {
  it('is one rule for the open earth and for the dirt roads, and never in a laid-out garden or on a floor', () => {
    expect(TRODDEN_GLSL).toMatch(/vec4 trodden\(vec3 c, vec2 p, float eye, float carts\)/);
    const ground = readFileSync('src/field3d/room/fabric.ts', 'utf8'), roads = readFileSync('src/field3d/room/streets.ts', 'utf8');
    expect(ground).toMatch(/wild && name === 'earth' \? '#define GROUND_WILD\\nfloat gDamp = 0\.;\\n' \+ TRODDEN_GLSL : ''/);
    expect(roads).toMatch(/dirt < 0 \? '' : TRODDEN_GLSL/);
    /* the two rules are never in one shader: they share the names of their noise */
    expect(ground.match(/SWARD_GLSL :/g)).toHaveLength(1);
  });
  it('a dirt road knows how far a point is from its edge; a road with kerbs or paving has no ragged edge', () => {
    const rims = (surface: 'dirt' | 'cobble', kerbs = false): number[] => {
      const built = buildRoads([{ line: [[0, 0], [0, 40], [6, 80]], width: 7, surface, ruts: true, kerbs }] as never)!;
      const a = Array.from(built.mesh.geometry.getAttribute('rim').array); built.dispose(); return a;
    };
    const dirt = rims('dirt'); expect(Math.min(...dirt)).toBeCloseTo(0); expect(Math.max(...dirt)).toBeCloseTo(3.5);
    expect(new Set(rims('cobble'))).toEqual(new Set([9])); expect(new Set(rims('dirt', true))).toEqual(new Set([9]));
  });
});

describe('BOARD L-46: the meadow from above', () => {
  it('has tussocks with a lit side and a shade, and leaves out what is finer than a pixel', () => {
    expect(SWARD_GLSL).toMatch(/float tussocks\(vec2 p, float px\)/);
    /* every layer of them fades with the ground a pixel covers */
    const body = SWARD_GLSL.slice(SWARD_GLSL.indexOf('float tussocks'));
    expect(body.match(/\* smoothstep\([\d.]+, [\d.]+, px\)/g)).toHaveLength(3);
    const ground = readFileSync('src/field3d/room/fabric.ts', 'utf8');
    expect(ground).toMatch(/tussocks\(vGroundP\.xz \+ [\d.]+ \* gSun\.xz/); expect(ground).toMatch(/#if NUM_DIR_LIGHTS > 0/);
  });
  it('a level crown on a hill has no wall round it: its rim starts at the edge and ends in the slope', async () => {
    const fabric = (await ROOM_SCENES['poklonnaya-1812']!()).fabric!, rims = brimsOf(fabric.parts), hill = fabric.parts.find((p) => p.kind === 'mound')!;
    expect(rims).toHaveLength(1);
    const p = rims[0]!.geometry.getAttribute('position'), n = rims[0]!.geometry.getAttribute('normal');
    let steep = 1, high = -99, foot = 0;
    for (let i = 0; i < p.count; i++) {
      steep = Math.min(steep, n.getY(i)); high = Math.max(high, p.getY(i));
      const under = moundAt(hill, p.getX(i), p.getZ(i))!;
      if (p.getY(i) < under) { foot++; expect(under - p.getY(i)).toBeLessThan(0.2); }
    }
    expect(high).toBeCloseTo(0); expect(steep).toBeGreaterThan(0.97); expect(foot).toBeGreaterThan(90);
  });
  it('and a scene without a hill under its square has no rim', async () => {
    expect(brimsOf((await ROOM_SCENES['fili-1812']!()).fabric!.parts)).toEqual([]);
  });
});
