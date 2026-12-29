/* BOARD F-44: what a private hears in the ranks (field3d/ranksound.ts) — a reconstruction, synthesised; every sound a function of the scene's seconds. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { clipOf, FIELD_KIT, GUN_HEARD, GUN_SPREAD, hash11, type Kit, loudAt, MASTER, RankSound, ROLL_HEARD, shifting, shotsOf, SOUND_SPEED, stirring, takeOf } from '../src/field3d/ranksound';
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
    expect(life).toMatch(/if \(on && !this\.live && typeof AudioContext !== 'undefined'\) \{\s+this\.live = new AudioContext\(\); this\.rig = rigOf\(this\.live\);/);
    /* the page's own switch governs it */
    expect(view).toMatch(/const on = !!\(this as unknown as \{ audible\?: boolean \}\)\.audible;\s+if \(on !== this\.rankSoundOn\) \{ this\.rankSoundOn = on; this\.rankSound\.setOn\(on\); \}/);
    expect(src('field3d', 'atlasView.ts')).toMatch(/private audible = false;\s+sound\(on: boolean\) \{\s+this\.audible = on;/);
    /* a stretch of the scene can be rendered to a file with the same sounds */
    expect(life).toMatch(/static async render\(events: readonly SoundEvent\[\], from: number, to: number, rate = 44100, raw\?: RawKit, level = 1\): Promise<\[Float32Array, Float32Array\]> \{/);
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

describe('the recorded set (BOARD V-10)', () => {
  const kit = JSON.parse(readFileSync(join(__dirname, '..', '..', 'docs', 'audio', 'foley', 'field', 'foley.json'), 'utf8')) as Kit & { strikes: Record<string, { true: string; recorded: string }> };
  const e = (kind: string, far: number, level?: number) => ({ kind, far, ...(level === undefined ? {} : { level }) }) as Parameters<typeof clipOf>[0];
  it('every sound that has a recording is given it, and the set has that recording; a musket of a volley has none and stays reckoned', () => {
    const given = { step: 'step', rustle: 'rustle', clink: 'gear', snort: 'snort', stamp: 'hoof', roll: 'ball-roll', drum: 'drum-beat' } as const;
    for (const [kind, clip] of Object.entries(given)) { const q = clipOf(e(kind, 3))!; expect(q.clip, kind).toBe(clip); expect(kit.strikes[clip]!.at.length, clip).toBeGreaterThan(1); expect(q.gain).toBeGreaterThan(0); expect(q.gain).toBeLessThan(1.3); }
    expect(clipOf(e('musket', 20))).toBeNull();
    /* a horse's ring is its harness, a soldier's his iron */
    expect(clipOf({ ...e('clink', 6), horse: true })!.clip).toBe('bridle'); expect(clipOf(e('clink', 2))!.clip).toBe('gear'); expect(kit.strikes.bridle!.at.length).toBeGreaterThan(2);
    /* a gun is one of three recordings by its distance, and within each the farther is the fainter */
    expect([clipOf(e('gun', 60))!.clip, clipOf(e('gun', 400))!.clip, clipOf(e('gun', 2200))!.clip]).toEqual(['gun-near', 'gun-mid', 'gun-far']);
    for (const [a, b] of [[20, 140], [160, 690], [710, 3900]] as const) expect(clipOf(e('gun', a))!.gain).toBeGreaterThan(clipOf(e('gun', b))!.gain);
    for (const c of ['gun-near', 'gun-mid', 'gun-far']) expect(kit.strikes[c]!.at.length, c).toBeGreaterThan(2);
    /* a ball is heard fainter as it slows; the wind is the set's own field of wheat */
    expect(clipOf(e('roll', 4, 1))!.gain).toBeGreaterThan(clipOf(e('roll', 4, 0.1))!.gain);
    expect(kit.beds.wheat!.at[1]).toBeGreaterThan(5);
    /* the set says of each recording whether it is the thing itself or stands in for it */
    for (const c of Object.values(kit.strikes)) { expect(['thing', 'like']).toContain(c.true); expect(c.recorded.length).toBeGreaterThan(8); }
  });

  it('the same sound, the same take and pitch; the takes are all used; the pitch stays near the recording\'s own', () => {
    expect(takeOf(41, 8)).toEqual(takeOf(41, 8));
    const used = new Set(Array.from({ length: 200 }, (_, k) => takeOf(k, 6).take));
    expect([...used].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    for (let k = 0; k < 200; k++) { const q = takeOf(k, 5); expect(q.take).toBeLessThan(5); expect(q.rate).toBeGreaterThanOrEqual(0.96); expect(q.rate).toBeLessThanOrEqual(1.04); }
    expect(takeOf(3, 1).take).toBe(0);
  });

  it('nothing of it is read until «Звук» is on; if it does not come the sounds are reckoned; a recording to a file carries the same set', () => {
    const life = src('field3d', 'ranksound.ts');
    expect(FIELD_KIT).toBe('foley/field/');
    /* the one place the set is fetched from is `setOn`, after the context is made */
    expect(life.match(/RankSound\.raw\(\)/g)!.length).toBe(1);
    expect(life).toMatch(/if \(on && !this\.live && typeof AudioContext !== 'undefined'\) \{\s+this\.live = new AudioContext\(\); this\.rig = rigOf\(this\.live\);[\s\S]{0,260}void RankSound\.raw\(\)\.then\(/);
    expect(life).toContain(".catch((e) => { rig.rec = null; console.warn('ranksound: the recorded set did not come', e); });");
    expect(life).toContain('const q = r.rec ? clipOf(e) : null;');
    expect(life).toContain('static async render(events: readonly SoundEvent[], from: number, to: number, rate = 44100, raw?: RawKit, level = 1): Promise<[Float32Array, Float32Array]> {');
    /* the whole is set louder than it was reckoned at first: the scenes are to stand near −16 LUFS (chrono/SOUND.md) */
    expect(MASTER).toBeGreaterThan(1); expect(readFileSync(join(__dirname, '..', 'SOUND.md'), 'utf8')).toMatch(/Громкость сцены:\*\* около −16 LUFS/);
    expect(life).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance/);
  });
});
