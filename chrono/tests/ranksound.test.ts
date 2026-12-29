/* BOARD F-44: what a private hears in the ranks (field3d/ranksound.ts) — a reconstruction, synthesised; every sound a function of the scene's seconds. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { GUN_HEARD, GUN_SPREAD, hash11, loudAt, RankSound, ROLL_HEARD, shifting, shotsOf, SOUND_SPEED, stirring } from '../src/field3d/ranksound';
import { seedOf } from '../src/field3d/crowd';

const src = (...p: string[]): string => readFileSync(join(__dirname, '..', 'src', ...p), 'utf8');

describe('the guns sound when they are seen to fire', () => {
  it('each gun of a battery at its own moment within the battery\'s shot — the shader\'s own number', () => {
    /* crowd.ts flashes a gun at the volley's second plus hash11(seed · 2.3) · 3.0 */
    const crowd = src('field3d', 'crowd.ts');
    expect(crowd).toMatch(/float hash11\(float p\) \{ p = fract\(p \* 0\.1031\); p \*= p \+ 33\.33; p \*= p \+ p; return fract\(p\); \}/);
    expect(crowd).toMatch(/float tau = uTime - u3\.w - hash11\(aSlot\.z \* 2\.3\) \* 3\.0;/);
    expect(GUN_SPREAD).toBe(3);
    const shots = shotsOf({ row: 553, guns: 7, x: 0, z: 0, volley: 1000, firing: true }, seedOf);
    expect(shots.length).toBe(7);
    for (const [m, t] of shots.entries()) { expect(t).toBeCloseTo(1000 + hash11(seedOf(553, m) * 2.3) * 3, 9); expect(t).toBeGreaterThanOrEqual(1000); expect(t).toBeLessThan(1003); }
    expect(new Set(shots.map((t) => t.toFixed(3))).size).toBe(7);
    /* a battery that does not fire, or has not yet, gives no shot */
    expect(shotsOf({ row: 553, guns: 7, x: 0, z: 0, volley: 1000, firing: false }, seedOf)).toEqual([]);
    expect(shotsOf({ row: 553, guns: 7, x: 0, z: 0, volley: undefined, firing: true }, seedOf)).toEqual([]);
    for (const p of [0.1, 0.77, 3.3, 41.9]) { const h = hash11(p); expect(h).toBeGreaterThanOrEqual(0); expect(h).toBeLessThan(1); }
  });

  it('a shot is heard later by the distance, and fainter; beyond a mile it is not heard', () => {
    expect(SOUND_SPEED).toBe(340); expect(GUN_HEARD).toBe(1400);
    expect(loudAt(12, 12)).toBe(1); expect(loudAt(6, 12)).toBe(1); expect(loudAt(120, 12)).toBeCloseTo(0.1, 9); expect(loudAt(600, 12)).toBeCloseTo(0.02, 9);
    const life = src('field3d', 'ranksound.ts');
    expect(life).toMatch(/late: far \/ SOUND_SPEED,/);
    /* from the ranks: a mile; from a small scene that sounds: as far as the scene says */
    expect(life).toMatch(/const reach = h\.scene\?\.guns \?\? GUN_HEARD;/);
    expect(life).toMatch(/if \(far > reach \|\| b\.volley === undefined \|\| !b\.firing\) continue;/);
  });
});

describe('the small sounds of the men at the elbow', () => {
  it('the same seconds give the same sounds; a stretch cut in two gives the same as the whole', () => {
    const whole = shifting(0, 120), again = shifting(0, 120), halves = [...shifting(0, 47.3), ...shifting(47.3, 120)];
    expect(again).toEqual(whole); expect(halves).toEqual(whole);
    expect(whole.length).toBeGreaterThan(30); expect(whole.length).toBeLessThan(90);
    for (const e of whole) { expect(e.at).toBeGreaterThanOrEqual(0); expect(e.at).toBeLessThan(120); expect(Math.abs(e.pan)).toBeLessThanOrEqual(1); expect(['rustle', 'clink', 'snort']).toContain(e.kind); }
    /* cloth oftener than iron, a horse seldom */
    const n = (k: string): number => whole.filter((e) => e.kind === k).length;
    expect(n('rustle')).toBeGreaterThan(n('clink')); expect(n('clink')).toBeGreaterThan(n('snort'));
    expect(shifting(-5, 0)).toEqual([]);
  });

  it('no voice is made by a machine, and nothing sounds until «Звук» is on', () => {
    const life = src('field3d', 'ranksound.ts'), view = src('field3d', 'view.ts');
    expect(life).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|cough:/);
    expect(life).toMatch(/if \(this\.on && r && ctx && ctx\.state === 'running'\) \{/);
    expect(life).toMatch(/if \(on && !this\.live && typeof AudioContext !== 'undefined'\) \{ this\.live = new AudioContext\(\); this\.rig = rigOf\(this\.live\); \}/);
    /* the page's own switch governs it */
    expect(view).toMatch(/const on = !!\(this as unknown as \{ audible\?: boolean \}\)\.audible;\s+if \(on !== this\.rankSoundOn\) \{ this\.rankSoundOn = on; this\.rankSound\.setOn\(on\); \}/);
    expect(src('field3d', 'atlasView.ts')).toMatch(/private audible = false;\s+sound\(on: boolean\) \{\s+this\.audible = on;/);
    /* a stretch of the scene can be rendered to a file with the same sounds */
    expect(life).toMatch(/static async render\(events: readonly SoundEvent\[\], from: number, to: number, rate = 44100\): Promise<\[Float32Array, Float32Array\]> \{/);
  });
});

describe('a small scene one stands by', () => {
  const spots = [{ x: 10, z: 0, kind: 'horse' as const }, { x: 12, z: 1, kind: 'horse' as const }, { x: -2, z: 3, kind: 'man' as const }, { x: 300, z: 0, kind: 'horse' as const }];
  const side = (x: number, z: number): { far: number; pan: number } => { const far = Math.hypot(x, z) || 1; return { far, pan: x / far }; };
  it('its men and horses sound from where they stand; the same seconds give the same sounds', () => {
    const whole = stirring(0, 240, spots, side), again = stirring(0, 240, spots, side), halves = [...stirring(0, 101.7, spots, side), ...stirring(101.7, 240, spots, side)];
    expect(again).toEqual(whole); expect(halves).toEqual(whole);
    expect(whole.length).toBeGreaterThan(60); expect(whole.length).toBeLessThan(260);
    /* a horse blows, stamps, rings its chain; a man rustles and clinks; what is too far off is not heard */
    const places = spots.slice(0, 3).map((s) => side(s.x, s.z).far.toFixed(3));
    for (const e of whole) { expect(places).toContain(e.far.toFixed(3)); expect(['snort', 'stamp', 'clink', 'rustle']).toContain(e.kind); expect(e.late).toBeCloseTo(e.far / SOUND_SPEED, 6); }
    expect(whole.some((e) => e.kind === 'stamp')).toBe(true); expect(whole.some((e) => e.kind === 'snort')).toBe(true); expect(whole.some((e) => e.kind === 'rustle')).toBe(true);
    expect(stirring(0, 60, [], side)).toEqual([]);
  });

  it('whoever walks is heard step by step, a ball is heard while it rolls and not when it lies, and the guns from as far as the scene says', () => {
    const s = new RankSound(); s.log = [];
    const eye = new THREE.Vector3(0, 1.6, 0), seed = (): number => 0.3;
    const far = { row: 7, guns: 4, x: 2600, z: 0, volley: 1, firing: true };
    for (let k = 0; k <= 200; k++) {
      const t = k * 0.05, speed = t < 6 ? 3 * (1 - t / 6) : 0;
      s.update(t, { eye, bearing: 0, batteries: [far], seedOf: seed, sec: t, walker: null, scene: { spots: [], walkers: [{ n: 0, x: 3, z: Math.min(t, 4) * 1.2 }, { n: 1, x: -5, z: 2 }], rolls: speed > 0 ? [{ x: -8 + t, z: 4, speed }] : [], guns: 4200 } });
    }
    const of = (k: string) => s.log!.filter((e) => e.kind === k);
    /* 4.8 m walked at 0.74 m a step */
    expect(of('step').length).toBe(6); expect(Math.max(...of('step').map((e) => e.at))).toBeLessThan(4.2);
    /* four brushes a second while it goes faster than a crawl; fainter as it slows; none once it lies */
    const rolls = of('roll');
    expect(rolls.length).toBeGreaterThan(18); expect(rolls.length).toBeLessThan(25);
    expect(Math.max(...rolls.map((e) => e.at))).toBeLessThan(6); expect(rolls[0]!.level!).toBeGreaterThan(rolls[rolls.length - 1]!.level!);
    expect(3 * (1 - Math.max(...rolls.map((e) => e.at)) / 6)).toBeGreaterThan(ROLL_HEARD * 0.5);
    /* a battery a mile and a half off: not heard from the ranks, heard from here, each gun later by the distance */
    expect(of('gun').length).toBe(4); for (const e of of('gun')) expect(e.late).toBeCloseTo(2600 / SOUND_SPEED, 3);
    const ranks = new RankSound(); ranks.log = [];
    ranks.update(0, { eye, bearing: 0, batteries: [far], seedOf: seed, sec: 0, walker: null }); ranks.update(0.05, { eye, bearing: 0, batteries: [far], seedOf: seed, sec: 0.05, walker: null });
    expect(ranks.log.filter((e) => e.kind === 'gun')).toEqual([]);
    expect(GUN_HEARD).toBe(1400);
  });
});
